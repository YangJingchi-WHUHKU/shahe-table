(() => {
  'use strict';

  const root = typeof window !== 'undefined' ? window : globalThis;
  const PAIR_STORAGE_KEY = 'shahe-order-sync:pair:v1';
  const OUTBOX_STORAGE_KEY = 'shahe-order-sync:outbox:v1';
  const DEFAULT_WORKER_URL = 'https://fsepliodoukwjxqpolll.supabase.co/functions/v1/shahe-orders';
  const PLACEHOLDER_URL = '__ORDERS_WORKER_URL__';
  const SYNC_ENDPOINT_PATH = '../shared/sync-endpoint.json';
  const SYNC_ENDPOINT_INTERVAL = 30000;
  const POLL_INTERVAL = 25000;
  const MAX_POLL_ERRORS = 3;
  const GROUP_LABELS = {
    vegetable: '蔬菜、水果与菌菇',
    protein: '肉禽、水产与蛋豆',
    staple: '米面主食与乳品',
    pantry: '粮油与调味'
  };
  const STATUS_LABELS = { new: '待接单', accepted: '正在做', done: '已完成' };
  let memoryPair = null;
  let memoryOutbox = {};

  class CloudError extends Error {
    constructor(message, code = 'REQUEST_FAILED', status = 0, clientId = '', authEvidence = null) {
      super(message);
      this.name = 'ShaheOrderError';
      this.code = code;
      this.status = status;
      this.clientId = clientId;
      this.authEvidence = authEvidence;
    }
  }

  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);

  function copyJSON(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  function deepFreeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  function validRole(value) {
    return value === 'chef' || value === 'guest' ? value : 'guest';
  }

  function validFamily(value) {
    const text = String(value || '').trim();
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/.test(text) ? text : '';
  }

  function validSecret(value) {
    const text = String(value || '').trim();
    return text && text.length <= 256 && !/[\u0000-\u001f\u007f]/.test(text) ? text : '';
  }

  function randomId(prefix) {
    let value = '';
    try {
      if (root.crypto && typeof root.crypto.randomUUID === 'function') value = root.crypto.randomUUID();
    } catch (error) {
      value = '';
    }
    if (!value) value = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 8)}`;
    return `${prefix}-${value}`;
  }

  function storage() {
    try {
      return root.localStorage || null;
    } catch (error) {
      return null;
    }
  }

  function normalizePair(value) {
    if (!value || typeof value !== 'object') return null;
    const familyId = validFamily(value.familyId ?? value.family);
    const key = validSecret(value.key);
    if (!familyId || !key) return null;
    return {
      familyId,
      key,
      role: validRole(value.role),
      deviceId: typeof value.deviceId === 'string' && /^[A-Za-z0-9._:-]{3,160}$/.test(value.deviceId)
        ? value.deviceId
        : randomId('device')
    };
  }

  function savePair(pair) {
    memoryPair = pair;
    try {
      storage()?.setItem(PAIR_STORAGE_KEY, JSON.stringify(pair));
    } catch (error) {
      // In-memory pairing still works when browser storage is unavailable.
    }
    return pair;
  }

  function readPair() {
    try {
      const saved = JSON.parse(storage()?.getItem(PAIR_STORAGE_KEY) || 'null');
      const pair = normalizePair(saved);
      if (pair) {
        if (!saved.deviceId) savePair(pair);
        memoryPair = pair;
        return pair;
      }
    } catch (error) {
      // Fall back to this page's in-memory pair rather than another family.
    }
    return normalizePair(memoryPair);
  }

  function cleanPairHash() {
    if (!root.location || !root.history || typeof root.history.replaceState !== 'function') return;
    const raw = String(root.location.hash || '').replace(/^#/, '');
    if (!raw) return;
    const kept = raw.split('&').filter(part => {
      const name = part.split('=')[0];
      let decoded = name;
      try {
        decoded = decodeURIComponent(name.replace(/\+/g, ' '));
      } catch (error) {
        decoded = name;
      }
      return !['family', 'key', 'role'].includes(decoded);
    });
    const suffix = kept.length ? `#${kept.join('&')}` : '';
    const url = `${root.location.pathname || ''}${root.location.search || ''}${suffix}`;
    root.history.replaceState(root.history.state, '', url);
  }

  function capturePairHash() {
    if (!root.location) return null;
    const raw = String(root.location.hash || '').replace(/^#/, '');
    if (!raw || !/(?:^|&)(?:family|key)=/.test(raw)) return null;
    let params;
    try {
      params = new URLSearchParams(raw);
    } catch (error) {
      cleanPairHash();
      return null;
    }
    const familyId = validFamily(params.get('family'));
    const key = validSecret(params.get('key'));
    const role = validRole(params.get('role'));
    if (!familyId || !key) {
      cleanPairHash();
      return null;
    }
    const previous = readPair();
    const pair = savePair({
      familyId,
      key,
      role,
      deviceId: previous && previous.familyId === familyId ? previous.deviceId : randomId('device')
    });
    cleanPairHash();
    return { ...pair };
  }

  function configuredWorkerUrl(override) {
    const candidates = [override, root.SHAHE_ORDERS_WORKER_URL, root.ORDERS_WORKER_URL, DEFAULT_WORKER_URL];
    if (root.document && typeof root.document.querySelector === 'function') {
      candidates.push(root.document.querySelector('meta[name="shahe-orders-worker-url"]')?.content);
      candidates.push(root.document.querySelector('script[data-orders-worker-url]')?.dataset.ordersWorkerUrl);
    }
    const value = candidates.find(candidate => typeof candidate === 'string' && candidate.trim());
    if (!value) return '';
    const text = value.trim();
    if (!text || text === PLACEHOLDER_URL || text.includes(PLACEHOLDER_URL)) return '';
    try {
      const base = root.location && root.location.href ? root.location.href : 'http://localhost/';
      const parsed = new URL(text, base);
      if (!['https:', 'http:'].includes(parsed.protocol)) return '';
      return parsed.href.replace(/\/+$/, '');
    } catch (error) {
      return '';
    }
  }

  function noteValue(value) {
    const text = String(value ?? '').trim();
    if (text.length > 160) throw new CloudError('口味备注不能超过 160 个字。', 'INVALID_ORDER');
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/.test(text)) {
      throw new CloudError('口味备注不能包含 HTML 尖括号或控制字符。', 'INVALID_ORDER');
    }
    return text;
  }

  function peopleValue(value) {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1 || number > 8) {
      throw new CloudError('用餐人数需要是 1 到 8 人。', 'INVALID_ORDER');
    }
    return number;
  }

  function shortText(value, maximum, label, required = true) {
    const text = String(value ?? '').trim();
    if ((required && !text) || text.length > maximum) {
      throw new CloudError(`${label}不能为空或超过 ${maximum} 个字符。`, 'INVALID_ORDER');
    }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/.test(text)) {
      throw new CloudError(`${label}不能包含 HTML 尖括号或控制字符。`, 'INVALID_ORDER');
    }
    return text;
  }

  function recipeSnapshot(recipe, recipeId) {
    if (!recipe || typeof recipe !== 'object') throw new CloudError(`找不到菜谱 ${recipeId}，菜单仍保留在本机。`, 'INVALID_RECIPE');
    if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length < 1 || recipe.ingredients.length > 50) {
      throw new CloudError(`「${shortText(recipe.name, 100, '菜名')}」的食材数量不完整，未发送云订单。`, 'INVALID_RECIPE');
    }
    const ingredients = recipe.ingredients.map(ingredient => {
      const rawAmount = ingredient?.amount ?? ingredient?.baseAmount ?? ingredient?.baseQuantity;
      const amount = rawAmount === null || rawAmount === '' || rawAmount === undefined ? null : Number(rawAmount);
      if (amount !== null && (!Number.isFinite(amount) || amount < 0 || amount > 1000000)) {
        throw new CloudError('食材数量无效，未发送云订单。', 'INVALID_RECIPE');
      }
      return {
        name: shortText(ingredient?.name, 80, '食材名'),
        amount,
        unit: shortText(ingredient?.unit || (amount === null ? '适量' : '份'), 20, '食材单位'),
        group: shortText(ingredient?.group || ingredient?.category || 'pantry', 30, '食材分类')
      };
    });
    const minutes = Math.round(Number(recipe.minutes) || 0);
    if (minutes < 1 || minutes > 480) throw new CloudError('菜谱耗时需要是 1 到 480 分钟。', 'INVALID_RECIPE');
    return {
      recipeId: shortText(recipeId, 80, '菜谱 ID'),
      name: shortText(recipe.name, 100, '菜名'),
      minutes,
      description: shortText(recipe.description || '今晚想吃点家常味道。', 500, '菜品简介'),
      ingredients
    };
  }

  function readOutbox() {
    try {
      const value = JSON.parse(storage()?.getItem(OUTBOX_STORAGE_KEY) || 'null');
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        memoryOutbox = value;
        return value;
      }
    } catch (error) {
      // Use the page-local outbox below.
    }
    return memoryOutbox;
  }

  function writeOutbox(value) {
    memoryOutbox = value;
    try {
      storage()?.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(value));
    } catch (error) {
      // The current page retains the same idempotency record even without storage.
    }
  }

  function groupLabel(group) {
    return GROUP_LABELS[group] || ({
      '蔬菜': '蔬菜、水果与菌菇', '菌菇干货': '蔬菜、水果与菌菇',
      '肉蛋': '肉禽、水产与蛋豆', '水产': '肉禽、水产与蛋豆', '豆制品': '肉禽、水产与蛋豆',
      '米面杂粮': '米面主食与乳品', '粮油调味': '粮油与调味',
      '蔬菜菌菇': '蔬菜、水果与菌菇', '肉蛋豆水产': '肉禽、水产与蛋豆', '米面主食': '米面主食与乳品'
    })[group] || group || '其他食材';
  }

  function formatAmount(value) {
    const rounded = Math.round((Number(value) + Number.EPSILON) * 10) / 10;
    try {
      return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 }).format(rounded);
    } catch (error) {
      return String(rounded);
    }
  }

  function recipeIngredients(order) {
    const people = Math.max(1, Math.min(8, Number(order?.people) || 2));
    const items = Array.isArray(order?.items) ? order.items : [];
    return items.map(item => ({
      recipeId: String(item.recipeId || ''),
      name: String(item.name || '未名菜品'),
      minutes: Number(item.minutes) || 0,
      description: String(item.description || ''),
      ingredients: (Array.isArray(item.ingredients) ? item.ingredients : []).map(ingredient => {
        const rawAmount = ingredient?.amount ?? ingredient?.baseAmount ?? ingredient?.baseQuantity;
        const baseAmount = rawAmount === null || rawAmount === undefined || rawAmount === '' ? null : Number(rawAmount);
        const amount = Number.isFinite(baseAmount) ? baseAmount * people / 2 : null;
        return {
          name: String(ingredient?.name || '未名食材'),
          baseAmount: Number.isFinite(baseAmount) ? baseAmount : null,
          amount,
          unit: String(ingredient?.unit || (amount === null ? '适量' : '份')),
          group: String(ingredient?.group || 'pantry')
        };
      })
    }));
  }

  function shoppingList(order) {
    const groups = new Map();
    const add = (ingredient, dish) => {
      const name = String(ingredient.name || '').trim();
      const unit = String(ingredient.unit || (ingredient.amount === null ? '适量' : '份')).trim();
      const group = String(ingredient.group || 'pantry').trim();
      const key = JSON.stringify([name, unit, group]);
      if (!groups.has(key)) groups.set(key, { key, name, unit, group, amount: 0, flexible: false, sources: [] });
      const entry = groups.get(key);
      const amount = Number.isFinite(ingredient.amount) ? ingredient.amount : null;
      if (amount === null) entry.flexible = true;
      else entry.amount += amount;
      entry.sources.push({ recipeId: dish.recipeId || '', dishName: dish.name, amount, unit });
    };
    recipeIngredients(order).forEach(item => item.ingredients.forEach(ingredient => add(ingredient, item)));
    const people = Math.max(1, Math.min(8, Number(order?.people) || 2));
    const staple = {
      rice: { name: '大米', amount: people * 100, unit: '克', group: 'staple', label: '配米饭' },
      noodles: { name: '鲜面条', amount: people * 125, unit: '克', group: 'staple', label: '配鲜面' }
    }[order?.staple];
    if (staple) add(staple, { recipeId: `staple-${order.staple}`, name: staple.label });
    return [...groups.values()].sort((a, b) => {
      const orderA = Object.keys(GROUP_LABELS).indexOf(a.group);
      const orderB = Object.keys(GROUP_LABELS).indexOf(b.group);
      return (orderA < 0 ? 99 : orderA) - (orderB < 0 ? 99 : orderB) || groupLabel(a.group).localeCompare(groupLabel(b.group), 'zh-CN') || a.name.localeCompare(b.name, 'zh-CN');
    });
  }

  function quantityText(group) {
    if (!group.flexible) return `${formatAmount(group.amount)} ${group.unit}`.trim();
    if (group.amount > 0) return `${formatAmount(group.amount)} ${group.unit}，另加适量`.trim();
    return '适量';
  }

  function sourceText(source) {
    return `${source.dishName} ${source.amount === null ? '适量' : `${formatAmount(source.amount)} ${source.unit}`.trim()}`;
  }

  function dateInfo(value) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return { datetime: '', text: '时间未知' };
    let text = '';
    try {
      text = new Intl.DateTimeFormat('zh-CN', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(date);
    } catch (error) {
      text = date.toLocaleString();
    }
    return { datetime: date.toISOString(), text };
  }

  function orderSource(order, viewerRole) {
    const sourceRole = validRole(order?.sourceRole ?? order?.role);
    const hasRole = ['guest', 'chef'].includes(order?.sourceRole ?? order?.role);
    const viewer = validRole(viewerRole);
    const mine = hasRole && sourceRole === viewer;
    return {
      sourceRole,
      viewerRole: viewer,
      mine,
      menuLabel: hasRole ? (mine ? '我的菜单' : '她的菜单') : '云订单菜单',
      heading: hasRole ? (mine ? '我发来的菜单' : '对方 / 她发来的菜单') : '来源待确认的云订单',
      roleLabel: hasRole ? (sourceRole === 'chef' ? '做饭方 · chef' : '点菜方 · guest') : '来源角色未标明'
    };
  }

  function shoppingText(order, options = {}) {
    const source = orderSource(order, options.role ?? options.viewerRole ?? 'guest');
    const dishes = recipeIngredients(order);
    const groups = shoppingList(order);
    const people = Math.max(1, Math.min(8, Number(order?.people) || 2));
    const time = dateInfo(order?.createdAt).text;
    const lines = [
      `小八采购清单｜${source.menuLabel}`,
      `提交：${time}｜${people} 人份`,
      `菜品：${dishes.map(item => item.name).join('、') || '未列菜品'}`,
      `换算：菜品食材按 2 人基准 × ${formatAmount(people / 2)}；同名、同单位、同分类合并。`,
      `状态：${STATUS_LABELS[order?.status] || '云订单'}｜来源：${source.roleLabel}`, ''
    ];
    const categories = new Map();
    groups.forEach(group => {
      const label = groupLabel(group.group);
      if (!categories.has(label)) categories.set(label, []);
      categories.get(label).push(group);
    });
    categories.forEach((items, label) => {
      lines.push(`【${label}】`);
      items.forEach(group => lines.push(`[ ] ${group.name} ${quantityText(group)}（${group.sources.map(sourceText).join('；')}）`));
      lines.push('');
    });
    if (order?.staple === 'none') lines.push('额外主食：不另加。');
    if (order?.note) lines.push(`口味备注：${String(order.note)}`);
    lines.push('这份清单只读取下单时保存的菜品与食材，不随当前草稿变化。');
    return lines.join('\n');
  }

  function shoppingMarkup(order) {
    const groups = shoppingList(order);
    if (!groups.length) return '<p class="shahe-cloud-panel__empty">这张菜单没有记录食材。</p>';
    const categories = new Map();
    groups.forEach(group => {
      const label = groupLabel(group.group);
      if (!categories.has(label)) categories.set(label, []);
      categories.get(label).push(group);
    });
    return [...categories.entries()].map(([label, items]) => `<section class="shahe-cloud-panel__category"><h5>${escapeHTML(label)}</h5><ul>${items.map(group => `<li><div><strong>${escapeHTML(group.name)}</strong><small>${group.sources.map(source => escapeHTML(sourceText(source))).join('；')}</small></div><span>${escapeHTML(quantityText(group))}</span></li>`).join('')}</ul></section>`).join('');
  }

  function orderMarkup(order, options = {}) {
    const source = orderSource(order, options.role ?? options.viewerRole ?? options.client?.role ?? 'guest');
    const status = STATUS_LABELS[order?.status] ? order.status : 'new';
    const created = dateInfo(order?.createdAt);
    const dishes = recipeIngredients(order);
    const people = Math.max(1, Math.min(8, Number(order?.people) || 2));
    const stapleLabel = { rice: '另配米饭', noodles: '另配鲜面', none: '不另加主食' }[order?.staple] || '';
    const id = String(order?.id || '');
    const client = options.client;
    const showActions = options.showActions ?? (client?.role === 'chef');
    const action = status === 'new' ? 'accepted' : status === 'accepted' ? 'done' : '';
    const times = [status === 'accepted' || status === 'done' ? dateInfo(order?.acceptedAt) : null, status === 'done' ? dateInfo(order?.doneAt) : null]
      .filter(info => info && info.datetime).map(info => info.text).join(' · ');
    return `<article class="shahe-cloud-panel__order" data-shahe-order-id="${escapeHTML(id)}" data-source-role="${escapeHTML(source.sourceRole)}" data-viewer-role="${escapeHTML(source.viewerRole)}">
      <div class="shahe-cloud-panel__breadcrumb">家庭云订单 <span>/</span> ${escapeHTML(source.menuLabel)} <span>/</span> ${escapeHTML(source.roleLabel)}</div>
      <header><div><p>${escapeHTML(source.menuLabel)}</p><h3>${escapeHTML(source.heading)}</h3></div><span class="shahe-cloud-panel__status" data-status="${escapeHTML(status)}">${escapeHTML(STATUS_LABELS[status])}</span></header>
      <div class="shahe-cloud-panel__meta"><time${created.datetime ? ` datetime="${escapeHTML(created.datetime)}"` : ''}>下单：${escapeHTML(created.text)}</time><span>${people} 人吃饭</span><span>${dishes.length} 道菜</span>${stapleLabel ? `<span>${escapeHTML(stapleLabel)}</span>` : ''}</div>
      ${times ? `<p class="shahe-cloud-panel__progress">状态时间：${escapeHTML(times)}</p>` : ''}
      ${order?.clientId ? `<p class="shahe-cloud-panel__client">同步编号：${escapeHTML(String(order.clientId))}</p>` : ''}
      ${order?.note ? `<p class="shahe-cloud-panel__note"><strong>口味小纸条</strong>${escapeHTML(String(order.note))}</p>` : '<p class="shahe-cloud-panel__note"><strong>口味小纸条</strong>这单没有特别备注</p>'}
      <div class="shahe-cloud-panel__dishes">${dishes.map((dish, index) => `<section class="shahe-cloud-panel__dish"><h4><span>${String(index + 1).padStart(2, '0')} · ${escapeHTML(dish.name)}</span>${dish.minutes ? `<small>约 ${escapeHTML(dish.minutes)} 分钟</small>` : ''}</h4><p>${escapeHTML(dish.description)}</p><h5>食材 · 2 人基准换算为 ${people} 人份</h5><ul>${dish.ingredients.map(ingredient => `<li><span>${escapeHTML(ingredient.name)}</span><strong>${escapeHTML(ingredient.amount === null ? '适量' : `${formatAmount(ingredient.amount)} ${ingredient.unit}`.trim())}</strong></li>`).join('')}</ul></section>`).join('')}</div>
      <section class="shahe-cloud-panel__shopping"><h4>这单的采购清单</h4><p>只按下单快照汇总，不读取当前编辑中的菜单。</p>${shoppingMarkup(order)}</section>
      <footer><button class="shahe-cloud-panel__button" type="button" data-shahe-copy>复制采购文字</button>${action && showActions ? `<button class="shahe-cloud-panel__button shahe-cloud-panel__button--primary" type="button" data-shahe-action="${action}">${action === 'accepted' ? '接单，开始做饭' : '做好了，完成这单'}</button>` : ''}</footer>
      <p class="shahe-cloud-panel__feedback" role="status" aria-live="polite"></p>
      <label class="shahe-cloud-panel__manual" hidden>自动复制未完成，请手动复制已选文字：<textarea rows="7" readonly></textarea></label>
    </article>`;
  }

  async function copyText(text, manual) {
    if (root.navigator?.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
      try {
        await root.navigator.clipboard.writeText(text);
        if (manual) manual.hidden = true;
        return true;
      } catch (error) {
        // Continue to the visible manual-copy fallback.
      }
    }
    if (manual) {
      manual.hidden = false;
      const field = manual.querySelector('textarea');
      field.value = text;
      field.focus();
      field.select();
      field.setSelectionRange(0, text.length);
      try {
        return typeof root.document.execCommand === 'function' && root.document.execCommand('copy');
      } catch (error) {
        return false;
      }
    }
    return false;
  }

  function createOrderElement(order, options = {}) {
    if (!root.document || typeof root.document.createElement !== 'function') {
      throw new CloudError('当前环境不能创建云订单元素。', 'DOM_UNAVAILABLE');
    }
    const template = root.document.createElement('template');
    template.innerHTML = orderMarkup(order, options).trim();
    const element = template.content.firstElementChild;
    const feedback = element.querySelector('.shahe-cloud-panel__feedback');
    const manual = element.querySelector('.shahe-cloud-panel__manual');
    element.querySelector('[data-shahe-copy]')?.addEventListener('click', async event => {
      const button = event.currentTarget;
      button.disabled = true;
      feedback.textContent = '正在复制这张订单的采购文字…';
      const text = shoppingText(order, { role: options.role ?? options.viewerRole ?? options.client?.role });
      const copied = await copyText(text, manual);
      feedback.textContent = copied ? '采购文字已复制，可以贴到微信。' : '自动复制未完成，完整文字已选好，请按 Ctrl / ⌘ + C。';
      button.disabled = false;
      if (typeof options.onCopy === 'function') options.onCopy({ copied, text, order });
    });
    element.querySelector('[data-shahe-action]')?.addEventListener('click', async event => {
      const button = event.currentTarget;
      const action = button.dataset.shaheAction;
      button.disabled = true;
      feedback.textContent = '正在同步厨房状态，尚未确认…';
      try {
        if (!options.client || typeof options.client.action !== 'function') throw new CloudError('云订单尚未连接。', 'NOT_LINKED');
        const result = await options.client.action(String(order.id), action);
        feedback.textContent = action === 'accepted' ? '已接单，并经云端确认。' : '已完成，并经云端确认。';
        if (typeof options.onAction === 'function') options.onAction(result, order);
      } catch (error) {
        feedback.textContent = `${error.message || '同步失败'} 当前状态未被本地冒充为成功，可重试。`;
        button.disabled = false;
        if (typeof options.onError === 'function') options.onError(error, order);
      }
    });
    return element;
  }

  function connectionMarkup(client) {
    const state = client && typeof client.getStatus === 'function' ? client.getStatus() : { status: 'unlinked' };
    let title = '未连接';
    let detail = '未配置云订单地址，或尚未通过邀请链接配对。本地点菜、评分和照片不受影响。';
    if (state.status === 'connecting') {
      title = '正在验证云连接';
      detail = '正在读取真实云端订单，尚未确认连接成功。';
    } else if (state.status === 'connected') {
      title = '云订单已连接';
      detail = '订单可跨设备同步；评分与照片仍只保存在本机。';
    } else if (state.status === 'error') {
      title = '云连接失败';
      detail = `${state.error?.message || '暂时无法连接'} 菜单仍保留在本机，重试会沿用同一同步编号。`;
    }
    return `<div class="shahe-cloud-panel__connection" data-connection="${escapeHTML(state.status || 'unlinked')}"><strong>${escapeHTML(title)}</strong><p>${escapeHTML(detail)}</p></div>`;
  }

  const UI = Object.freeze({
    escapeHTML,
    recipeIngredients,
    shoppingList,
    shoppingText,
    shoppingMarkup,
    orderMarkup,
    createOrderElement,
    createElement: createOrderElement,
    connectionMarkup,
    groupLabel,
    formatAmount
  });

  function connect(options = {}) {
    capturePairHash();
    const pair = readPair();
    const explicitWorkerUrl = options.workerUrl || options.url;
    const hasExplicitWorkerUrl = typeof explicitWorkerUrl === 'string' && Boolean(explicitWorkerUrl.trim());
    let workerUrl = configuredWorkerUrl(explicitWorkerUrl);
    let endpointConfigPromise = null;
    let endpointConfigCheckedAt = -Infinity;
    const resolveRecipe = typeof options.resolveRecipe === 'function' ? options.resolveRecipe : () => null;
    const subscribers = new Set();
    const submitInFlight = new Map();
    let orders = deepFreeze([]);
    let status = pair && workerUrl ? 'connecting' : 'unlinked';
    let lastError = pair && workerUrl ? null : new CloudError('云订单未配置或尚未配对。', 'NOT_LINKED');
    let lastSyncedAt = null;
    let serializedOrders = null;
    let pollTimer = null;
    let consecutiveErrors = 0;
    let listInFlight = null;
    let destroyed = false;

    const canRequest = () => Boolean(pair && pair.key && workerUrl);

    async function discoverWorkerUrl(fetchImpl) {
      if (hasExplicitWorkerUrl) return workerUrl;
      if (endpointConfigPromise) return endpointConfigPromise;
      if (Date.now() - endpointConfigCheckedAt < SYNC_ENDPOINT_INTERVAL) return workerUrl;
      endpointConfigPromise = (async () => {
        try {
          const base = root.location && root.location.href ? root.location.href : 'http://localhost/';
          const configUrl = new URL(SYNC_ENDPOINT_PATH, base).href;
          const response = await fetchImpl(configUrl, {
            method: 'GET',
            credentials: 'omit',
            cache: 'no-store',
            referrerPolicy: 'no-referrer'
          });
          if (!response || response.ok === false) return workerUrl;
          const config = await response.json();
          if (!config || typeof config !== 'object' || Array.isArray(config)) return workerUrl;
          for (const candidate of [config.workerUrl, config.url]) {
            if (typeof candidate !== 'string') continue;
            const validUrl = configuredWorkerUrl(candidate);
            if (!validUrl) continue;
            workerUrl = validUrl;
            break;
          }
        } catch (error) {
          // Configuration discovery never replaces a usable fallback or reports order success.
        }
        return workerUrl;
      })().finally(() => {
        endpointConfigCheckedAt = Date.now();
        endpointConfigPromise = null;
      });
      return endpointConfigPromise;
    }

    function publicStatus() {
      return {
        status,
        paired: Boolean(pair),
        configured: canRequest(),
        connected: status === 'connected',
        role: pair?.role || 'guest',
        familyId: pair?.familyId || '',
        lastSyncedAt,
        error: lastError
      };
    }

    function emit(type, detail = {}) {
      const event = {
        type,
        orders,
        status: publicStatus(),
        ...detail
      };
      [...subscribers].forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          // A page callback cannot change the result of a confirmed cloud write.
        }
      });
    }

    function asCloudError(error, clientId = '') {
      if (error instanceof CloudError) {
        if (clientId && !error.clientId) error.clientId = clientId;
        return error;
      }
      return new CloudError('网络暂时不可用，云订单尚未确认；菜单仍保留在本机。', 'NETWORK_ERROR', 0, clientId);
    }

    function fail(error, operation, clientId = '') {
      const cloudError = asCloudError(error, clientId);
      status = canRequest() ? 'error' : 'unlinked';
      lastError = cloudError;
      consecutiveErrors += 1;
      emit('error', { error: cloudError, operation, clientId: clientId || cloudError.clientId || '' });
      schedulePoll();
      return cloudError;
    }

    async function request(path, init = {}) {
      if (!canRequest()) throw new CloudError('云订单未连接：请先使用完整邀请链接，并配置 Worker 地址。', 'NOT_LINKED');
      if (root.navigator && root.navigator.onLine === false) throw new CloudError('当前设备离线，云订单尚未发送。', 'OFFLINE');
      const fetchImpl = options.fetch || root.fetch;
      if (typeof fetchImpl !== 'function') throw new CloudError('当前浏览器没有可用的网络请求能力。', 'FETCH_UNAVAILABLE');
      const activeWorkerUrl = await discoverWorkerUrl(fetchImpl);
      const method = init.method || 'GET';
      const separator = path.includes('?') ? '&' : '?';
      const url = `${activeWorkerUrl}${path}${path === '/api/state' ? `${separator}familyId=${encodeURIComponent(pair.familyId)}` : ''}`;
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timeout = root.setTimeout(() => controller?.abort(), options.timeout || 12000);
      try {
        const response = await fetchImpl(url, {
          method,
          credentials: 'omit',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
          redirect: 'error',
          signal: controller?.signal,
          headers: {
            'X-Shahe-Key': pair.key,
            ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {})
          },
          ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {})
        });
        let payload;
        try {
          payload = await response.json();
        } catch (error) {
          throw new CloudError('云订单返回了无法读取的内容，未视为成功。', 'BAD_RESPONSE', response.status || 0);
        }
        if (!response.ok || payload?.ok !== true) {
          const authEvidence = {
            present: response.headers.get('X-Shahe-Auth-Present'),
            length: response.headers.get('X-Shahe-Auth-Length'),
            fingerprint: response.headers.get('X-Shahe-Auth-Fingerprint')
          };
          throw new CloudError(`云订单请求未成功（HTTP ${response.status || '未知'}）。`, payload?.code || 'REQUEST_FAILED', response.status || 0, '', authEvidence);
        }
        return payload;
      } catch (error) {
        if (error instanceof CloudError) throw error;
        if (error && error.name === 'AbortError') throw new CloudError('云订单请求超时，尚未确认同步。', 'TIMEOUT');
        throw new CloudError('网络连接中断，云订单尚未确认；请保留菜单后重试。', 'NETWORK_ERROR');
      } finally {
        root.clearTimeout(timeout);
      }
    }

    function receive(nextOrders, reason) {
      if (!Array.isArray(nextOrders)) throw new CloudError('云订单响应缺少订单列表，未视为成功。', 'BAD_RESPONSE');
      const previousStatus = status;
      const nextSerialized = JSON.stringify(nextOrders);
      orders = copyJSON(nextOrders).sort((a, b) => {
        const timeA = new Date(a?.createdAt || 0).getTime() || 0;
        const timeB = new Date(b?.createdAt || 0).getTime() || 0;
        return timeB - timeA;
      });
      deepFreeze(orders);
      status = 'connected';
      lastError = null;
      lastSyncedAt = new Date().toISOString();
      consecutiveErrors = 0;
      if (previousStatus !== 'connected' || serializedOrders !== nextSerialized || reason !== 'poll') {
        emit('change', { reason });
      }
      serializedOrders = nextSerialized;
      schedulePoll();
      return orders;
    }

    async function loadOrders(operation = 'list') {
      if (!canRequest()) {
        status = 'unlinked';
        lastError = new CloudError('云订单未配置或尚未配对。', 'NOT_LINKED');
        return orders;
      }
      try {
        const payload = await request('/api/state');
        return receive(payload.orders, operation);
      } catch (error) {
        throw fail(error, operation);
      }
    }

    function list() {
      consecutiveErrors = 0;
      if (!listInFlight) {
        listInFlight = loadOrders('list').finally(() => {
          listInFlight = null;
        });
      }
      return listInFlight;
    }

    function schedulePoll() {
      if (destroyed || !canRequest() || consecutiveErrors >= MAX_POLL_ERRORS || !root.document || root.document.visibilityState === 'hidden') return;
      root.clearTimeout(pollTimer);
      const delay = consecutiveErrors ? Math.min(120000, POLL_INTERVAL * (2 ** (consecutiveErrors - 1))) : POLL_INTERVAL;
      pollTimer = root.setTimeout(async () => {
        if (destroyed || root.document.visibilityState === 'hidden' || listInFlight) {
          schedulePoll();
          return;
        }
        listInFlight = loadOrders('poll').catch(() => orders).finally(() => {
          listInFlight = null;
        });
        await listInFlight;
      }, delay);
      if (pollTimer && typeof pollTimer.unref === 'function') pollTimer.unref();
    }

    function submissionRecord(ids, people, note, staple) {
      const requestSignature = JSON.stringify({ ids, people, note, staple: staple ?? null, role: pair.role });
      const bucketKey = `${pair.familyId}:${pair.deviceId}`;
      const outbox = readOutbox();
      const bucket = Array.isArray(outbox[bucketKey]) ? outbox[bucketKey] : [];
      let record = bucket.find(item => item && item.signature === requestSignature && typeof item.clientId === 'string' && item.body);
      if (!record) {
        const body = {
          familyId: pair.familyId,
          clientId: randomId('client'),
          role: pair.role,
          people,
          note,
          items: ids.map(id => recipeSnapshot(resolveRecipe(id), id))
        };
        if (staple !== undefined) body.staple = staple;
        record = { signature: requestSignature, clientId: body.clientId, body };
        outbox[bucketKey] = [...bucket.filter(item => item && item.signature !== requestSignature), record];
        writeOutbox(outbox);
      }
      return { bucketKey, signature: requestSignature, body: copyJSON(record.body) };
    }

    function clearSubmission(bucketKey, signature) {
      const outbox = readOutbox();
      if (!Array.isArray(outbox[bucketKey])) return;
      outbox[bucketKey] = outbox[bucketKey].filter(item => item?.signature !== signature);
      if (!outbox[bucketKey].length) delete outbox[bucketKey];
      writeOutbox(outbox);
    }

    function submit(data = {}) {
      if (!canRequest()) return Promise.reject(fail(new CloudError('云订单未连接，菜单没有远程发送。', 'NOT_LINKED'), 'submit'));
      let ids;
      let people;
      let note;
      let staple;
      try {
        if (!Array.isArray(data.ids)) throw new CloudError('请先选择菜品。', 'INVALID_ORDER');
        ids = [...new Set(data.ids.map(id => shortText(id, 80, '菜谱 ID')))];
        if (!ids.length || ids.length > 30) throw new CloudError('每张云订单需要 1 到 30 道菜。', 'INVALID_ORDER');
        people = peopleValue(data.people ?? 2);
        note = noteValue(data.note);
        if (data.staple !== undefined) staple = shortText(data.staple, 32, '主食选择');
      } catch (error) {
        return Promise.reject(fail(error, 'submit'));
      }
      let pending;
      try {
        pending = submissionRecord(ids, people, note, staple);
      } catch (error) {
        return Promise.reject(fail(error, 'submit'));
      }
      if (submitInFlight.has(pending.signature)) return submitInFlight.get(pending.signature);
      const promise = (async () => {
        try {
          const payload = await request('/api/orders', { method: 'POST', body: pending.body });
          if (!payload.order || typeof payload.order !== 'object' || !Array.isArray(payload.orders)) {
            throw new CloudError('云订单响应不完整，未视为同步成功。', 'BAD_RESPONSE', 0, pending.body.clientId);
          }
          if (payload.order.clientId !== pending.body.clientId) {
            throw new CloudError('云端确认的同步编号不匹配，未视为同步成功。', 'IDEMPOTENCY_MISMATCH', 0, pending.body.clientId);
          }
          const nextOrders = receive(payload.orders, 'submit');
          clearSubmission(pending.bucketKey, pending.signature);
          const canonicalOrder = nextOrders.find(order => order?.id === payload.order.id) || deepFreeze(copyJSON(payload.order));
          return { order: canonicalOrder, orders: nextOrders };
        } catch (error) {
          throw fail(error, 'submit', pending.body.clientId);
        }
      })().finally(() => {
        submitInFlight.delete(pending.signature);
      });
      submitInFlight.set(pending.signature, promise);
      return promise;
    }

    async function action(id, nextStatus) {
      if (!canRequest()) throw fail(new CloudError('云订单未连接，状态没有远程发送。', 'NOT_LINKED'), 'action');
      if (!['accepted', 'done'].includes(nextStatus)) {
        throw fail(new CloudError('云订单只支持 accepted 或 done 状态。', 'INVALID_STATUS'), 'action');
      }
      const orderId = shortText(id, 128, '订单 ID');
      try {
        const payload = await request(`/api/orders/${encodeURIComponent(orderId)}/status`, {
          method: 'POST',
          body: { familyId: pair.familyId, status: nextStatus }
        });
        if (!payload.order || typeof payload.order !== 'object' || !Array.isArray(payload.orders)) {
          throw new CloudError('云端状态响应不完整，未视为同步成功。', 'BAD_RESPONSE');
        }
        const nextOrders = receive(payload.orders, 'action');
        const canonicalOrder = nextOrders.find(order => order?.id === payload.order.id) || deepFreeze(copyJSON(payload.order));
        return { order: canonicalOrder, orders: nextOrders };
      } catch (error) {
        throw fail(error, 'action');
      }
    }

    function subscribe(handler) {
      if (typeof handler !== 'function') return () => {};
      subscribers.add(handler);
      return () => subscribers.delete(handler);
    }

    function onVisibility() {
      if (destroyed || root.document.visibilityState === 'hidden') {
        root.clearTimeout(pollTimer);
        return;
      }
      consecutiveErrors = 0;
      schedulePoll();
      if (canRequest() && !listInFlight) list().catch(() => {});
    }

    function onOnline() {
      if (!destroyed && canRequest()) {
        consecutiveErrors = 0;
        list().catch(() => {});
      }
    }

    const client = {
      role: pair?.role || 'guest',
      familyId: pair?.familyId || '',
      deviceId: pair?.deviceId || '',
      isLinked: () => canRequest() && status !== 'error' && status !== 'unlinked',
      isConnected: () => status === 'connected',
      getStatus: publicStatus,
      submit,
      list,
      action,
      subscribe,
      recipeIngredients: order => deepFreeze(recipeIngredients(order)),
      shoppingList: order => deepFreeze(shoppingList(order)),
      shoppingText: (order, uiOptions = {}) => shoppingText(order, { role: pair?.role || 'guest', ...uiOptions }),
      ready: null,
      stop: () => {
        destroyed = true;
        root.clearTimeout(pollTimer);
        root.document?.removeEventListener?.('visibilitychange', onVisibility);
        root.removeEventListener?.('online', onOnline);
        subscribers.clear();
      }
    };

    root.document?.addEventListener?.('visibilitychange', onVisibility);
    root.addEventListener?.('online', onOnline);
    schedulePoll();
    client.ready = list().catch(() => orders);
    return client;
  }

  root.ShaheOrderSync = Object.freeze({
    capturePairHash,
    connect,
    UI,
    ui: UI,
    UIhelper: UI,
    CloudError,
    constants: Object.freeze({ PAIR_STORAGE_KEY, OUTBOX_STORAGE_KEY, DEFAULT_WORKER_URL, PLACEHOLDER_URL, POLL_INTERVAL })
  });
})();
