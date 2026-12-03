(() => {
  'use strict';

  const STORAGE_KEY = 'hachi-pixel-supper-d-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const localDate = (date = new Date()) => {
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  const displayDate = value => {
    const [year, month, day] = value.split('-').map(Number);
    return `${year}年${month}月${day}日`;
  };
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const amountText = value => Number(value.toFixed(2)).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  const sample = items => items[Math.floor(Math.random() * items.length)];
  const uniqueIds = ids => [...new Set(Array.isArray(ids) ? ids : [])];

  function start() {
    const all = Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : [];
    const dishes = all.filter(recipe => recipe.kind === 'dish');
    const hotpots = all.filter(recipe => recipe.kind === 'hotpot');
    const recipes = new Map(all.map(recipe => [recipe.id, recipe]));
    const byId = id => recipes.get(id);
    const validIds = ids => uniqueIds(ids).filter(id => recipes.has(id));
    if (dishes.length < 2 || hotpots.length < 1) {
      $('#comboStatus').textContent = '菜单数据不完整，请检查 shared/menu-data.js。';
      $('#comboSlots').innerHTML = '<p class="data-error">小菜或火锅卡池没有加载成功。</p>';
      return;
    }

    let calendarCursor = new Date();
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
    let toastTimer;
    let activeReviewId = null;
    let pendingPhoto = null;
    let lastClearId = null;
    const dialogFocus = new Map();

    function cleanOrder(order) {
      if (!order || !['pending', 'accepted'].includes(order.status)) return null;
      const items = validIds(order.items);
      if (!items.length) return null;
      return {
        id: String(order.id || uid('quest')), items,
        people: Math.min(8, Math.max(1, Number(order.people) || 2)),
        taste: String(order.taste || '按菜单原味').slice(0, 30),
        note: String(order.note || '').slice(0, 160),
        status: order.status, createdAt: order.createdAt || new Date().toISOString(),
        acceptedAt: order.acceptedAt || null
      };
    }

    function loadState() {
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { saved = {}; }
      const comboDishes = validIds(saved.combo?.dishes).filter(id => byId(id).kind === 'dish').slice(0, 2);
      const comboPot = byId(saved.combo?.hotpot)?.kind === 'hotpot' ? saved.combo.hotpot : null;
      const history = (Array.isArray(saved.history) ? saved.history : []).filter(record =>
        record && /^\d{4}-\d{2}-\d{2}$/.test(record.date) && validIds(record.items).length
      ).slice(-150).map(record => ({
        id: String(record.id || uid('meal')), date: record.date,
        completedAt: record.completedAt || new Date().toISOString(),
        items: validIds(record.items), people: Math.min(8, Math.max(1, Number(record.people) || 2)),
        taste: String(record.taste || '按菜单原味').slice(0, 30),
        note: String(record.note || '').slice(0, 160),
        rating: Math.min(5, Math.max(0, Number(record.rating) || 0)),
        photo: typeof record.photo === 'string' && record.photo.startsWith('data:image/') ? record.photo : null
      }));
      return {
        people: Math.min(8, Math.max(1, Number(saved.people) || 2)),
        taste: String(saved.taste || '按菜单原味').slice(0, 30),
        note: String(saved.note || '').slice(0, 160),
        combo: comboDishes.length === 2 && comboPot ? { dishes: comboDishes, hotpot: comboPot } : null,
        cart: validIds(saved.cart), orders: (Array.isArray(saved.orders) ? saved.orders : []).map(cleanOrder).filter(Boolean),
        checked: saved.checked && typeof saved.checked === 'object' ? saved.checked : { signature: '', items: {} },
        history
      };
    }

    const state = loadState();

    function persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
      catch (_) { showToast('本机存储空间不足，刚才的更改可能无法保存；请换一张更小的照片。'); return false; }
    }

    function showToast(message) {
      const toast = $('#toast');
      toast.textContent = message;
      toast.classList.add('show', 'visible', 'is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show', 'visible', 'is-visible'), 2800);
    }

    function openDialog(dialog) {
      if (!dialog || dialog.open) return;
      dialogFocus.set(dialog.id, document.activeElement);
      dialog.showModal();
    }

    function closeDialog(id) {
      const dialog = document.getElementById(id);
      if (dialog?.open) dialog.close();
    }

    function chooseCombo() {
      const previous = state.combo;
      const available = dishes.filter(recipe => !previous?.dishes.includes(recipe.id));
      const pool = available.length >= 2 ? available : dishes;
      const first = sample(pool);
      const second = sample(pool.filter(recipe => recipe.id !== first.id));
      const pots = hotpots.filter(recipe => recipe.id !== previous?.hotpot);
      state.combo = { dishes: [first.id, second.id], hotpot: sample(pots.length ? pots : hotpots).id };
    }

    function renderCombo() {
      const combo = state.combo;
      $('#addComboButton').disabled = !combo;
      $('#drawButtonLabel').textContent = combo ? '重新扭蛋' : '开始扭蛋';
      $('#skipDraw').hidden = true;
      $('#comboSlots').setAttribute('aria-busy', 'false');
      if (!combo) {
        $('#comboSlots').innerHTML = '<div class="combo-placeholder"><span>?</span><span>?</span><span>BOSS</span></div>';
        $('#comboStatus').textContent = '投币必得：两道不重复小菜 + 一种火锅。';
        return;
      }
      const slots = [
        { id: combo.dishes[0], kind: 'dish', index: 0, label: 'DISH 01' },
        { id: combo.dishes[1], kind: 'dish', index: 1, label: 'DISH 02' },
        { id: combo.hotpot, kind: 'hotpot', index: 0, label: 'HOTPOT BOSS' }
      ];
      $('#comboSlots').innerHTML = slots.map(slot => {
        const recipe = byId(slot.id);
        return `<article class="combo-card ${slot.kind === 'hotpot' ? 'is-boss' : ''}">
          <div class="combo-card-image"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}"><span>${slot.label}</span></div>
          <h3>${escapeHTML(recipe.name)}</h3><p>${escapeHTML(recipe.description)}</p>
          <div class="combo-card-bottom"><small>约 ${recipe.minutes} 分钟</small><button type="button" data-action="swap" data-kind="${slot.kind}" data-index="${slot.index}" aria-label="单换${escapeHTML(recipe.name)}">换这张 ↻</button></div>
        </article>`;
      }).join('');
      $('#comboStatus').textContent = `${combo.dishes.map(id => byId(id).name).join(' + ')} + ${byId(combo.hotpot).name}`;
    }

    function renderCard(recipe) {
      const selected = state.cart.includes(recipe.id);
      return `<article class="recipe-card${selected ? ' is-selected' : ''}" data-kind="${recipe.kind}">
        <div class="recipe-card-photo"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}成品或食材照片" loading="lazy"><span>${escapeHTML(recipe.category)}</span></div>
        <div class="recipe-card-content"><h4>${escapeHTML(recipe.name)}</h4><p>${escapeHTML(recipe.description)}</p>
          <div class="recipe-card-meta"><span>LEVEL ${recipe.minutes}</span><span>约 ${recipe.minutes} 分钟</span></div>
          <button type="button" data-toggle-recipe="${escapeHTML(recipe.id)}" aria-pressed="${selected}">${selected ? '已加入 · 点击移除' : '加入出战队伍 ＋'}</button>
        </div></article>`;
    }

    function renderDraft() {
      $('#draftCount').textContent = state.cart.length;
      $('#draftEmpty').hidden = state.cart.length > 0;
      $('#draftList').innerHTML = state.cart.map((id, index) => {
        const recipe = byId(id);
        return `<li class="draft-item"><span class="draft-index">${String(index + 1).padStart(2, '0')}</span><div><strong>${escapeHTML(recipe.name)}</strong><small>${recipe.kind === 'dish' ? '小菜' : '火锅 BOSS'} · ${recipe.minutes} 分钟</small></div><button type="button" data-remove-recipe="${escapeHTML(id)}" aria-label="移除${escapeHTML(recipe.name)}">×</button></li>`;
      }).join('');
      $('#submitOrder').disabled = !state.cart.length;
      $('#dishGrid').innerHTML = dishes.map(renderCard).join('');
      $('#hotpotGrid').innerHTML = hotpots.map(renderCard).join('');
      $('#shoppingSummary').textContent = state.cart.length ? `${state.cart.length} 项菜 · 按 ${state.people} 人份换算` : '按人数换算食材';
    }

    function syncPeopleNote() {
      $('#peopleValue').textContent = `${state.people} 人`;
      $('#peopleMinus').disabled = state.people <= 1;
      $('#peoplePlus').disabled = state.people >= 8;
      if ($('#tasteSelect').value !== state.taste) $('#tasteSelect').value = state.taste;
      if ($('#orderNote').value !== state.note) $('#orderNote').value = state.note;
    }

    function cartChanged(focusId) {
      state.checked = { signature: '', items: {} };
      $('#orderError').hidden = true;
      persist();
      renderDraft();
      renderShopping();
      if (focusId) $(`[data-toggle-recipe="${focusId}"]`)?.focus();
    }

    function drawCombo() {
      chooseCombo();
      persist();
      renderCombo();
      if (!reducedMotion()) {
        $$('.combo-card').forEach(card => card.classList.add('is-revealed'));
      }
      $('#comboSlots').querySelector('[data-action="swap"]')?.focus({ preventScroll: true });
    }

    function swapSlot(kind, index) {
      if (!state.combo) return;
      if (kind === 'hotpot') {
        state.combo.hotpot = sample(hotpots.filter(recipe => recipe.id !== state.combo.hotpot)).id;
      } else {
        const current = state.combo.dishes[index];
        const alternatives = dishes.filter(recipe => recipe.id !== current && !state.combo.dishes.includes(recipe.id));
        state.combo.dishes[index] = sample(alternatives).id;
      }
      persist();
      renderCombo();
      $(`[data-action="swap"][data-kind="${kind}"][data-index="${index}"]`)?.focus();
    }

    function submitOrder(event) {
      event.preventDefault();
      if (!state.cart.length) {
        $('#orderError').textContent = '先加入至少一道菜，再发送厨房任务。';
        $('#orderError').hidden = false;
        return;
      }
      state.orders.push({
        id: uid('quest'), items: [...state.cart], people: state.people, taste: state.taste,
        note: state.note.trim(), status: 'pending', createdAt: new Date().toISOString(), acceptedAt: null
      });
      state.checked = { signature: '', items: {} };
      persist();
      renderKitchen();
      showToast('任务已发送：去「厨房任务」接单开火吧。');
      switchView('kitchen');
    }

    function orderMarkup(order) {
      const accepted = order.status === 'accepted';
      return `<article class="order-card" data-order="${escapeHTML(order.id)}">
        <div class="order-card-heading"><div><p>${accepted ? 'COOKING · 已接单' : 'NEW QUEST · 待接单'}</p><h4>${order.items.map(id => escapeHTML(byId(id).name)).join(' + ')}</h4></div><span>${order.people} 人</span></div>
        <p class="order-card-note">${escapeHTML(order.taste)}${order.note ? ` · ${escapeHTML(order.note)}` : ''}</p>
        <div class="order-card-footer"><small>${new Date(order.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} 下达</small>
          <button type="button" data-order-action="${accepted ? 'complete' : 'accept'}" data-order-id="${escapeHTML(order.id)}">${accepted ? '完成这一餐 · CLEAR' : '厨房接单 · 开火'}</button></div>
      </article>`;
    }

    function mealMini(record) {
      return `<article class="today-meal"><span>${record.items.map(id => escapeHTML(byId(id).name)).join(' + ')}</span><small>${record.people} 人 · ${record.rating ? `${record.rating} 分` : '待评分'}</small></article>`;
    }

    function renderKitchen() {
      const active = state.orders.length;
      $('#orderBadge').textContent = active;
      $('#orderBadge').hidden = !active;
      $('#activeOrderCount').textContent = `${active} 项任务`;
      $('#kitchenOrders').innerHTML = active ? state.orders.map(orderMarkup).join('') : '<div class="board-empty"><strong>目前没有待完成任务</strong><p>回选菜关卡组队，发送一条新的厨房任务。</p><button type="button" data-view="menu">返回选菜地图</button></div>';
      const today = state.history.filter(record => record.date === localDate());
      $('#todayMeals').innerHTML = today.length ? today.map(mealMini).join('') : '<p class="today-empty">今天还没有 CLEAR。<br>第一餐等你来完成！</p>';
    }

    function switchView(view) {
      if (!['menu', 'kitchen', 'calendar'].includes(view)) return;
      $$('[data-view]').forEach(button => {
        if (!button.classList.contains('hardware-tab')) return;
        const active = button.dataset.view === view;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      $$('.game-panel').forEach(panel => { panel.hidden = panel.id !== `panel-${view}`; });
      if (view === 'calendar') renderCalendar();
      if (view === 'kitchen') renderKitchen();
      const title = $(`#panel-${view} h1, #panel-${view} h2`);
      if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
    }

    function shoppingItems() {
      const merged = new Map();
      state.cart.forEach(id => byId(id).ingredients.forEach(ingredient => {
        const key = `${ingredient.group}|${ingredient.name}|${ingredient.unit}`;
        if (!merged.has(key)) merged.set(key, { ...ingredient, key });
        else {
          const current = merged.get(key);
          current.amount = current.amount == null && ingredient.amount == null ? null : (current.amount || 0) + (ingredient.amount || 0);
        }
      }));
      return [...merged.values()].map(item => ({ ...item, amount: item.amount == null ? null : item.amount * state.people / 2 }));
    }

    function shoppingText(items = shoppingItems()) {
      const names = { vegetable: '时蔬装备', protein: '肉蛋海鲜', staple: '主食补给', pantry: '调味与适量' };
      const lines = [`小八的家庭食堂｜${state.people} 人采购清单`, state.cart.map(id => byId(id).name).join('、'), ''];
      Object.entries(names).forEach(([group, title]) => {
        const matches = items.filter(item => item.group === group);
        if (!matches.length) return;
        lines.push(`【${title}】`);
        matches.forEach(item => lines.push(`${state.checked.items[item.key] ? '☑' : '□'} ${item.name} ${item.amount == null ? '适量' : `${amountText(item.amount)} ${item.unit}`}`));
        lines.push('');
      });
      if (state.note.trim()) lines.push(`厨房留言：${state.note.trim()}`);
      return lines.join('\n').trim();
    }

    function renderShopping() {
      const items = shoppingItems();
      const signature = JSON.stringify(items.map(item => [item.key, item.amount]));
      if (state.checked.signature !== signature) state.checked = { signature, items: {} };
      $('#shoppingEmpty').hidden = items.length > 0;
      $('#copyShopping').disabled = !items.length;
      $('#shoppingContext').textContent = items.length ? `${state.cart.length} 项菜 · ${state.people} 人份（菜单基准 2 人）` : '先去选菜，采购背包才会生成清单。';
      const checkedCount = items.filter(item => state.checked.items[item.key]).length;
      $('#shoppingProgress').textContent = items.length ? `已备齐 ${checkedCount} / ${items.length} 类食材` : '';
      const groups = { vegetable: '时蔬装备', protein: '肉蛋海鲜', staple: '主食补给', pantry: '调味与适量' };
      $('#shoppingList').innerHTML = Object.entries(groups).map(([group, title]) => {
        const matches = items.filter(item => item.group === group);
        if (!matches.length) return '';
        return `<section class="shopping-group"><h3>${title}</h3>${matches.map(item => `<label class="shopping-item"><input type="checkbox" data-ingredient="${escapeHTML(item.key)}" ${state.checked.items[item.key] ? 'checked' : ''}><span>${escapeHTML(item.name)}</span><strong>${item.amount == null ? '适量' : `${amountText(item.amount)} ${escapeHTML(item.unit)}`}</strong></label>`).join('')}</section>`;
      }).join('');
      if (!items.length) { $('#manualCopy').hidden = true; $('#shoppingCopyStatus').textContent = ''; }
    }

    function copyShopping() {
      const items = shoppingItems();
      if (!items.length) return;
      const text = shoppingText(items);
      const manual = () => {
        $('#manualCopy').hidden = false;
        $('#manualCopyText').value = text;
        $('#manualCopyText').focus();
        $('#manualCopyText').select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
        $('#shoppingCopyStatus').textContent = copied ? '已复制采购清单。' : '自动复制未完成，请手动复制已选文字。';
        if (copied) $('#manualCopy').hidden = true;
      };
      if (!navigator.clipboard?.writeText) { manual(); return; }
      navigator.clipboard.writeText(text).then(() => {
        $('#manualCopy').hidden = true;
        $('#shoppingCopyStatus').textContent = '已复制采购清单。';
      }).catch(manual);
    }

    function reviewMarkup(record) {
      return `<article class="meal-card" data-meal="${escapeHTML(record.id)}">
        ${record.photo ? `<img class="meal-photo" src="${escapeHTML(record.photo)}" alt="${displayDate(record.date)}的饭桌照片">` : '<div class="meal-photo-empty">NO PHOTO · 等待一张饭桌照片</div>'}
        <div class="meal-card-content"><p>${displayDate(record.date)} · ${record.people} 人</p><h4>${record.items.map(id => escapeHTML(byId(id).name)).join(' + ')}</h4>
        <p class="meal-rating" aria-label="${record.rating} 分">${record.rating ? `${'★'.repeat(record.rating)}${'☆'.repeat(5 - record.rating)} ${record.rating} 分` : '尚未评分'}</p>
        ${record.note ? `<p class="meal-note">${escapeHTML(record.note)}</p>` : ''}
        <button type="button" data-review="${escapeHTML(record.id)}">${record.rating ? '编辑评分 / 照片' : '评分 / 加照片'}</button></div>
      </article>`;
    }

    function renderCalendar() {
      const year = calendarCursor.getFullYear();
      const month = calendarCursor.getMonth();
      $('#calendarTitle').textContent = `${year} 年 ${month + 1} 月`;
      const leading = (new Date(year, month, 1).getDay() + 6) % 7;
      const days = new Date(year, month + 1, 0).getDate();
      const cells = Array.from({ length: leading }, () => '<span class="calendar-blank" aria-hidden="true"></span>');
      for (let day = 1; day <= days; day += 1) {
        const date = localDate(new Date(year, month, day));
        const records = state.history.filter(record => record.date === date);
        cells.push(`<button class="calendar-day${records.length ? ' has-record' : ''}${date === localDate() ? ' is-today' : ''}" type="button" data-date="${date}" aria-label="${displayDate(date)}${records.length ? `，${records.length} 次开饭` : '，无开饭记录'}"><span>${day}</span>${records.length ? '<b aria-hidden="true">★</b>' : ''}</button>`);
      }
      $('#calendarGrid').innerHTML = cells.join('');
      const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
      const records = state.history.filter(record => record.date.startsWith(prefix));
      const items = records.flatMap(record => record.items);
      const ratings = records.map(record => record.rating).filter(Boolean);
      $('#summaryMeals').textContent = records.length;
      $('#summaryDishes').textContent = items.filter(id => byId(id).kind === 'dish').length;
      $('#summaryHotpots').textContent = items.filter(id => byId(id).kind === 'hotpot').length;
      $('#summaryRating').textContent = ratings.length ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1) : '—';
      $('#summaryNote').textContent = records.length ? '每一个星星都来自一次真实完成的开饭任务。' : '本月还没有开饭记录，今晚来打下第一关吧。';
      $('#mealGallery').innerHTML = state.history.length ? [...state.history].reverse().map(reviewMarkup).join('') : '<div class="memory-empty"><strong>存档槽还是空的</strong><p>完成厨房任务后，菜单、评分和照片会保存在这里。</p></div>';
    }

    function openDay(date) {
      const records = state.history.filter(record => record.date === date);
      if (!records.length) { showToast('这一天还没有开饭存档。'); return; }
      $('#dayDialogTitle').textContent = displayDate(date);
      $('#dayMeals').innerHTML = records.map(reviewMarkup).join('');
      openDialog($('#dayDialog'));
    }

    function openReview(id) {
      const record = state.history.find(item => item.id === id);
      if (!record) return;
      activeReviewId = id;
      pendingPhoto = record.photo;
      $('#mealDialogContent').innerHTML = `<p class="dialog-kicker">MEAL REVIEW · 餐后存档</p><h2 id="mealDialogTitle">这一餐，打几颗星？</h2>
        <p class="review-meal-names">${record.items.map(item => escapeHTML(byId(item).name)).join(' + ')}</p>
        <form id="reviewForm"><fieldset class="rating-picker"><legend>玩家评分</legend>${[1, 2, 3, 4, 5].map(value => `<label><input type="radio" name="rating" value="${value}" ${record.rating === value ? 'checked' : ''}><span>${value} ★</span></label>`).join('')}</fieldset>
          <label class="photo-picker" for="reviewPhoto">饭桌照片 <span>可不上传，仅存此浏览器</span></label><input id="reviewPhoto" type="file" accept="image/*">
          <div id="reviewPhotoPreview">${pendingPhoto ? `<img src="${escapeHTML(pendingPhoto)}" alt="已保存的饭桌照片">` : ''}</div>
          <p id="reviewError" class="form-error" role="alert" hidden></p>
          <div class="review-actions"><button class="dialog-primary" type="submit">保存评分与照片</button><button class="dialog-secondary" type="button" data-close="mealDialog">稍后再评</button></div>
        </form>`;
      openDialog($('#mealDialog'));
    }

    function resizePhoto(file) {
      return new Promise((resolve, reject) => {
        if (!file.type.startsWith('image/')) { reject(new Error('请选择图片文件。')); return; }
        if (file.size > 20 * 1024 * 1024) { reject(new Error('照片超过 20MB，请选择小一些的照片。')); return; }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('照片读取失败，请重新选择。'));
        reader.onload = () => {
          const image = new Image();
          image.onerror = () => reject(new Error('照片无法显示，请换一张试试。'));
          image.onload = () => {
            const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          };
          image.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function completeOrder(id) {
      const order = state.orders.find(item => item.id === id && item.status === 'accepted');
      if (!order) return;
      const now = new Date();
      const record = {
        id: uid('meal'), date: localDate(now), completedAt: now.toISOString(), items: [...order.items],
        people: order.people, taste: order.taste, note: order.note, rating: 0, photo: null
      };
      state.orders = state.orders.filter(item => item.id !== id);
      state.history.push(record);
      lastClearId = record.id;
      calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      persist();
      $('#clearMealNames').textContent = record.items.map(item => byId(item).name).join(' + ');
      renderKitchen();
      renderCalendar();
      openDialog($('#clearDialog'));
    }

    document.addEventListener('click', event => {
      const viewButton = event.target.closest('[data-view]');
      if (viewButton) { switchView(viewButton.dataset.view); return; }
      const action = event.target.closest('[data-action]');
      if (action) {
        if (['draw', 'getrandom'].includes(action.dataset.action)) drawCombo();
        if (action.dataset.action === 'swap') swapSlot(action.dataset.kind, Number(action.dataset.index));
        if (action.dataset.action === 'add-combo' && state.combo) {
          const before = state.cart.length;
          state.cart = uniqueIds([...state.cart, ...state.combo.dishes, state.combo.hotpot]);
          cartChanged();
          showToast(state.cart.length > before ? '整组已加入出战队伍，重复菜卡自动去除。' : '这一组已经在出战队伍里了。');
          $('#draftTitle').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
        }
        return;
      }
      const toggle = event.target.closest('[data-toggle-recipe]');
      if (toggle) {
        const id = toggle.dataset.toggleRecipe;
        state.cart = state.cart.includes(id) ? state.cart.filter(item => item !== id) : [...state.cart, id];
        cartChanged(id);
        return;
      }
      const remove = event.target.closest('[data-remove-recipe]');
      if (remove) { state.cart = state.cart.filter(id => id !== remove.dataset.removeRecipe); cartChanged(); return; }
      if (event.target.closest('[data-open-shopping]')) { renderShopping(); openDialog($('#shoppingDialog')); return; }
      const close = event.target.closest('[data-close]');
      if (close) { closeDialog(close.dataset.close); return; }
      const orderAction = event.target.closest('[data-order-action]');
      if (orderAction) {
        if (orderAction.dataset.orderAction === 'accept') {
          const order = state.orders.find(item => item.id === orderAction.dataset.orderId);
          if (order) { order.status = 'accepted'; order.acceptedAt = new Date().toISOString(); persist(); renderKitchen(); showToast('厨房已接单，完成后再点 CLEAR。'); }
        } else completeOrder(orderAction.dataset.orderId);
        return;
      }
      const date = event.target.closest('[data-date]');
      if (date) { openDay(date.dataset.date); return; }
      const review = event.target.closest('[data-review]');
      if (review) { if ($('#dayDialog').open) $('#dayDialog').close(); openReview(review.dataset.review); return; }
      if (event.target.closest('[data-clear-review]')) { closeDialog('clearDialog'); if (lastClearId) openReview(lastClearId); }
    });

    $('#orderForm').addEventListener('submit', submitOrder);
    $('#peopleMinus').addEventListener('click', () => { state.people = Math.max(1, state.people - 1); cartChanged(); syncPeopleNote(); });
    $('#peoplePlus').addEventListener('click', () => { state.people = Math.min(8, state.people + 1); cartChanged(); syncPeopleNote(); });
    $('#tasteSelect').addEventListener('change', event => { state.taste = event.target.value; persist(); });
    $('#orderNote').addEventListener('input', event => { state.note = event.target.value; persist(); });
    $('#shoppingList').addEventListener('change', event => {
      if (!event.target.matches('[data-ingredient]')) return;
      state.checked.items[event.target.dataset.ingredient] = event.target.checked;
      persist();
      renderShopping();
    });
    $('#copyShopping').addEventListener('click', copyShopping);
    $('#previousMonth').addEventListener('click', () => { calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1); renderCalendar(); $('#previousMonth').focus(); });
    $('#nextMonth').addEventListener('click', () => { calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1); renderCalendar(); $('#nextMonth').focus(); });
    $('#currentMonth').addEventListener('click', () => { const now = new Date(); calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1); renderCalendar(); $('#currentMonth').focus(); });

    $('#mealDialog').addEventListener('change', async event => {
      if (event.target.id !== 'reviewPhoto') return;
      const file = event.target.files[0];
      if (!file) return;
      const error = $('#reviewError');
      error.hidden = true;
      try {
        pendingPhoto = await resizePhoto(file);
        $('#reviewPhotoPreview').innerHTML = `<img src="${escapeHTML(pendingPhoto)}" alt="准备保存的饭桌照片预览">`;
      } catch (reason) { pendingPhoto = null; error.textContent = reason.message; error.hidden = false; }
    });
    $('#mealDialog').addEventListener('submit', event => {
      if (event.target.id !== 'reviewForm') return;
      event.preventDefault();
      const record = state.history.find(item => item.id === activeReviewId);
      const rating = Number($('input[name="rating"]:checked', event.target)?.value || 0);
      if (!record) return;
      if (!rating) {
        $('#reviewError').textContent = '请先选择 1–5 星评分。';
        $('#reviewError').hidden = false;
        $('input[name="rating"]', event.target).focus();
        return;
      }
      record.rating = rating;
      record.photo = pendingPhoto;
      if (!persist()) { $('#reviewError').textContent = '保存失败，请换一张更小的照片再试。'; $('#reviewError').hidden = false; return; }
      closeDialog('mealDialog');
      renderCalendar();
      renderKitchen();
      showToast('评分与照片已写入本机开饭存档。');
    });
    $$('dialog').forEach(dialog => {
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog.id === 'mealDialog') { activeReviewId = null; pendingPhoto = null; }
        const previous = dialogFocus.get(dialog.id);
        if (previous?.isConnected && !previous.closest('dialog:not([open])')) previous.focus({ preventScroll: true });
        dialogFocus.delete(dialog.id);
      });
    });

    $('#todayLabel').textContent = new Date().toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' });
    renderCombo();
    renderDraft();
    syncPeopleNote();
    renderKitchen();
    renderShopping();
    renderCalendar();
    persist();
  }

  if (Array.isArray(window.HOME_RECIPES) && window.HOME_RECIPES.length) start();
  else {
    const script = document.createElement('script');
    script.src = '../shared/menu-data.js';
    script.onload = start;
    script.onerror = () => { $('#comboStatus').textContent = '菜单加载失败，请确认 shared/menu-data.js 存在后刷新。'; };
    (document.head || document.documentElement).appendChild(script);
  }
})();
