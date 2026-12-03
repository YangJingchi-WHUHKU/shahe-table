(() => {
  'use strict';

  const STORAGE_KEY = 'little-cinema-for-two:version-e:v1';
  const dishes = Array.isArray(window.HOME_DISHES) ? window.HOME_DISHES : [];
  const hotpots = Array.isArray(window.HOME_HOTPOTS) ? window.HOME_HOTPOTS : [];
  const recipes = new Map(window.HOME_RECIPE_BY_ID || []);
  const validKinds = new Set(['dish', 'hotpot']);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
  const byId = id => recipes.get(id);
  const uniqueValid = ids => [...new Set(Array.isArray(ids) ? ids.filter(id => recipes.has(id)) : [])];
  const shuffle = items => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const pick = items => items[Math.floor(Math.random() * items.length)];
  const localDate = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
  const formatDate = dateString => {
    const [year, month, day] = dateString.split('-').map(Number);
    return `${year}年${month}月${day}日`;
  };
  const formatTime = iso => new Date(iso).toLocaleString('zh-CN', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const amountText = value => Number(value.toFixed(2)).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  const orderSignature = (items, servings, note) => JSON.stringify([items, servings, note]);

  let toastTimer;
  let currentFilter = 'all';
  let calendarCursor = new Date();
  calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
  let selectedDate = localDate();
  let activeReviewId = null;
  let pendingPhoto = null;
  let lastFocusedElement = null;

  function drawDraft(excludedDishIds = [], excludedPotIds = []) {
    const availableDishes = dishes.filter(recipe => !excludedDishIds.includes(recipe.id));
    const chosenDishes = shuffle(availableDishes.length >= 2 ? availableDishes : dishes).slice(0, 2).map(recipe => recipe.id);
    const availablePots = hotpots.filter(recipe => !excludedPotIds.includes(recipe.id));
    const chosenPot = pick(availablePots.length ? availablePots : hotpots);
    return { dishes: chosenDishes, hotpot: chosenPot ? chosenPot.id : null };
  }

  function validDraft(candidate) {
    const chosenDishes = uniqueValid(candidate?.dishes).filter(id => byId(id).kind === 'dish');
    const chosenPot = candidate?.hotpot && byId(candidate.hotpot)?.kind === 'hotpot' ? candidate.hotpot : null;
    return chosenDishes.length === 2 && chosenPot ? { dishes: chosenDishes, hotpot: chosenPot } : drawDraft();
  }

  function cleanOrder(order) {
    if (!order || !['pending', 'accepted', 'done'].includes(order.status)) return null;
    const items = uniqueValid(order.items);
    if (!items.length) return null;
    return {
      id: String(order.id || `call-${Date.now()}`),
      items,
      servings: Math.min(8, Math.max(1, Number(order.servings) || 2)),
      note: String(order.note || '').slice(0, 120),
      status: order.status,
      createdAt: order.createdAt || new Date().toISOString(),
      acceptedAt: order.acceptedAt || null,
      finishedAt: order.finishedAt || null,
      reviewId: order.reviewId || null
    };
  }

  function loadState() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) { /* An invalid local record starts fresh without touching other keys. */ }
    const history = Array.isArray(saved?.history) ? saved.history.filter(record => record && /^\d{4}-\d{2}-\d{2}$/.test(record.date) && uniqueValid(record.items).length).slice(-120) : [];
    return {
      servings: Math.min(8, Math.max(1, Number(saved?.servings) || 2)),
      note: String(saved?.note || '').slice(0, 120),
      draft: validDraft(saved?.draft),
      cart: uniqueValid(saved?.cart),
      order: cleanOrder(saved?.order),
      checked: saved?.checked && typeof saved.checked === 'object' ? saved.checked : {},
      history
    };
  }

  const state = loadState();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      showToast('本机存储空间不足，刚才的更改可能无法保存。可以换一张更小的照片。');
      return false;
    }
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3600);
  }

  function imageAlt(recipe) {
    if (recipe.image.endsWith('hotpot-ingredients.webp')) return `${recipe.name}所用食材与锅具的场景照片`;
    return `${recipe.name}成品照片`;
  }

  function cartSignature() {
    return orderSignature(state.cart, state.servings, state.note);
  }

  function savedOrderSignature() {
    return state.order ? orderSignature(state.order.items, state.order.servings, state.order.note) : '';
  }

  function syncSettings() {
    $('#servings-value').textContent = `${state.servings} 位`;
    $('#servings-minus').disabled = state.servings <= 1;
    $('#servings-plus').disabled = state.servings >= 8;
    $('#taste-note').value = state.note;
    $$('[data-servings-label]').forEach(element => { element.textContent = state.servings; });
  }

  function renderTickets() {
    const slots = [
      { key: 'dishes', index: 0, label: '第一道菜', latin: 'OPENING DISH' },
      { key: 'dishes', index: 1, label: '第二道菜', latin: 'SECOND DISH' },
      { key: 'hotpot', index: 0, label: '一口锅', latin: 'THE FINALE POT' }
    ];
    $('#draft-tickets').replaceChildren();
    slots.forEach(slot => {
      const id = slot.key === 'dishes' ? state.draft.dishes[slot.index] : state.draft.hotpot;
      const recipe = byId(id);
      const ticket = document.createElement('article');
      ticket.className = 'ticket';
      ticket.dataset.ticketSlot = slot.key === 'dishes' ? String(slot.index) : 'hotpot';
      ticket.innerHTML = `
        <div class="ticket-label"><span>${slot.label}</span><small>${slot.latin}</small></div>
        <div class="ticket-photo"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(imageAlt(recipe))}" loading="lazy"></div>
        <h3>${escapeHTML(recipe.name)}</h3>
        <p class="ticket-description">${escapeHTML(recipe.description)}</p>
        <div class="ticket-footer"><span>约 ${recipe.minutes} MIN</span><button class="swap-button" type="button" data-swap="${slot.key === 'dishes' ? slot.index : 'hotpot'}" aria-label="换一张${slot.label}">换这张 ↻</button></div>`;
      $('#draft-tickets').append(ticket);
    });
  }

  function renderCart() {
    const cart = $('#tonight-list');
    $('#cart-count').textContent = `${state.cart.length} 项`;
    $('#dish-count').textContent = state.cart.filter(id => byId(id).kind === 'dish').length;
    $('#pot-count').textContent = state.cart.filter(id => byId(id).kind === 'hotpot').length;
    if (!state.cart.length) {
      cart.innerHTML = '<div class="empty-cart"><svg viewBox="0 0 52 50" aria-hidden="true"><path d="M4 19h44v26H4zM9 10h34l5 9H4zM14 26v13m8-13v13m8-13v13m8-13v13M15 5l5 4m14-5-4 5"/></svg><p>座位还空着。<br>加入上方放映单，或去自由选座。</p></div>';
      return;
    }
    cart.innerHTML = state.cart.map((id, index) => {
      const recipe = byId(id);
      return `<div class="cart-item"><span class="cart-item-index">${String(index + 1).padStart(2, '0')}</span><div><strong>${escapeHTML(recipe.name)}</strong><small>${recipe.kind === 'dish' ? '小菜' : '一口锅'} · 约 ${recipe.minutes} 分钟</small></div><button type="button" data-remove="${id}" aria-label="从今晚菜单移除${escapeHTML(recipe.name)}">×</button></div>`;
    }).join('');
  }

  function renderCatalog() {
    const catalog = $('#catalog');
    const visible = [...dishes, ...hotpots].filter(recipe => currentFilter === 'all' || recipe.kind === currentFilter);
    const all = [...dishes, ...hotpots];
    $('#catalog-count').textContent = `${visible.length} 个座位`;
    catalog.innerHTML = visible.map(recipe => {
      const index = all.indexOf(recipe);
      const seat = `${String.fromCharCode(65 + Math.floor(index / 6))}${index % 6 + 1}`;
      const selected = state.cart.includes(recipe.id);
      return `<article class="seat-card">
        <div class="seat-photo"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(imageAlt(recipe))}" loading="lazy"><span class="seat-number">SEAT ${seat}</span><span class="seat-tag">${recipe.kind === 'dish' ? '小菜' : '一口锅'}</span></div>
        <div class="seat-content"><h3>${escapeHTML(recipe.name)}</h3><p class="seat-description">${escapeHTML(recipe.description)}</p><div class="seat-bottom"><span>约 ${recipe.minutes} 分钟</span><button class="seat-add" type="button" data-toggle-item="${recipe.id}" aria-pressed="${selected}">${selected ? '已选 · 移除' : '加入今晚 ＋'}</button></div></div>
      </article>`;
    }).join('');
  }

  function renderOrder() {
    const order = state.order;
    const hasChanges = order && order.status !== 'done' && savedOrderSignature() !== cartSignature();
    const statusText = order ? ({ pending: '待厨房接单', accepted: '厨房已接单', done: '本场已完成' }[order.status]) : (state.cart.length ? '尚未生成' : '尚未开拍');
    $('#order-status').textContent = hasChanges ? '菜单有更新' : statusText;
    $('#order-status').dataset.status = order?.status || '';
    $('#order-date').textContent = order ? formatDate(localDate(new Date(order.createdAt))) : '等待排期';
    $('#order-cast').textContent = order ? `${order.servings} 位食客` : `${state.servings} 位食客`;
    $('#order-time').textContent = order ? new Date(order.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '确定菜单后开拍';
    const shownItems = order ? order.items : state.cart;
    $('#order-items').innerHTML = shownItems.length ? shownItems.map((id, index) => {
      const recipe = byId(id);
      return `<div class="order-item"><span>${String(index + 1).padStart(2, '0')}</span><span>${escapeHTML(recipe.name)}</span><span>${recipe.kind === 'dish' ? '小菜' : '火锅'}</span></div>`;
    }).join('') : '<p>确认菜单后，这里会生成片场通告。</p>';
    $('#order-note').textContent = order ? (order.note || '按现场口味自由发挥。') : (state.note || '按现场口味自由发挥。');

    const actions = $('#order-actions');
    const buttons = [];
    if (!order) {
      buttons.push(`<button class="button" id="order-create" type="button" ${state.cart.length ? '' : 'disabled'}>${state.cart.length ? '生成片场通告' : '先选择今晚菜单'}</button>`);
    } else {
      if (hasChanges) buttons.push('<button class="button button-outline" id="order-update" type="button">按当前菜单更新通告</button>');
      if (!hasChanges && order.status === 'pending') buttons.push('<button class="button" id="order-accept" type="button">厨房接单 · 开拍</button>');
      if (!hasChanges && order.status === 'accepted') buttons.push('<button class="button" id="order-complete" type="button">完成这一餐 · 落幕</button>');
      if (order.status === 'done') buttons.push('<button class="button button-outline" id="order-review" type="button">评价 / 收藏票根</button>', '<button class="button" id="order-reset" type="button">准备下一场</button>');
    }
    actions.innerHTML = buttons.join('');
  }

  function aggregatedIngredients() {
    const merged = new Map();
    state.cart.forEach(id => {
      byId(id).ingredients.forEach(ingredient => {
        const key = `${ingredient.group}|${ingredient.name}|${ingredient.unit}`;
        if (!merged.has(key)) merged.set(key, { ...ingredient });
        else {
          const existing = merged.get(key);
          existing.amount = existing.amount == null && ingredient.amount == null ? null : (existing.amount || 0) + (ingredient.amount || 0);
        }
      });
    });
    return [...merged.values()].map(ingredient => ({ ...ingredient, amount: ingredient.amount == null ? null : ingredient.amount * state.servings / 2 }));
  }

  function ingredientText(items) {
    const groups = { vegetable: '时蔬道具', protein: '肉蛋海鲜', staple: '主食年糕', pantry: '调味与适量' };
    const lines = [`两个人的家庭影院｜道具采购清单`, `${state.servings} 位观影｜${state.cart.map(id => byId(id).name).join('、')}`, ''];
    Object.entries(groups).forEach(([group, title]) => {
      const matches = items.filter(item => item.group === group);
      if (!matches.length) return;
      lines.push(`【${title}】`);
      matches.forEach(item => lines.push(`□ ${item.name} ${item.amount == null ? '适量' : `${amountText(item.amount)} ${item.unit}`}`));
      lines.push('');
    });
    if (state.note) lines.push(`口味备注：${state.note}`);
    return lines.join('\n').trim();
  }

  function renderIngredients() {
    const items = aggregatedIngredients();
    $('#copy-ingredients').disabled = !items.length;
    $('#props-scale').textContent = items.length ? `按 ${state.servings} 人份换算（基准 2 人）· 共 ${items.length} 类道具` : '随观影人数换算份量，同组同单位食材自动合并。';
    if (!items.length) {
      $('#ingredients-list').innerHTML = '<p class="empty-props">今晚菜单还是空的，先选片，再备道具。</p>';
      return;
    }
    const groups = { vegetable: '时蔬道具', protein: '肉蛋海鲜', staple: '主食年糕', pantry: '调味与适量' };
    $('#ingredients-list').innerHTML = Object.entries(groups).map(([group, title]) => {
      const matches = items.filter(item => item.group === group);
      if (!matches.length) return '';
      return `<section class="ingredient-group"><h4>${title}</h4>${matches.map(item => {
        const key = `${item.group}|${item.name}|${item.unit}`;
        return `<label class="ingredient-row"><input type="checkbox" data-ingredient="${escapeHTML(key)}" ${state.checked[key] ? 'checked' : ''}><span class="ingredient-box" aria-hidden="true"></span><span class="ingredient-name">${escapeHTML(item.name)}</span><span class="ingredient-amount">${item.amount == null ? '适量' : `${amountText(item.amount)} ${escapeHTML(item.unit)}`}</span></label>`;
      }).join('')}</section>`;
    }).join('');
  }

  function renderHistory() {
    $('#history-count').textContent = state.history.length;
    const last = [...state.history].sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
    $('#last-cooked').textContent = last ? formatTime(last.completedAt) : '还没有开饭记录';
    $('#calendar-title').textContent = `${calendarCursor.getFullYear()} 年 ${calendarCursor.getMonth() + 1} 月`;
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const firstMondayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstMondayIndex; i += 1) cells.push('<span class="calendar-blank" aria-hidden="true"></span>');
    for (let day = 1; day <= days; day += 1) {
      const date = localDate(new Date(year, month, day));
      const records = state.history.filter(record => record.date === date).length;
      cells.push(`<button class="calendar-day${records ? ' has-record' : ''}" type="button" data-date="${date}" aria-pressed="${selectedDate === date}" aria-label="${formatDate(date)}${records ? `，${records} 次开饭` : '，无开饭记录'}">${day}</button>`);
    }
    $('#calendar-grid').innerHTML = cells.join('');
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthRecords = state.history.filter(record => record.date.startsWith(prefix));
    const ratings = monthRecords.map(record => Number(record.rating)).filter(Boolean);
    $('#month-summary').textContent = monthRecords.length ? `本月开饭 ${monthRecords.length} 次 · ${ratings.length ? `已收藏 ${ratings.length} 份评价，平均 ${(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)} 分` : '评价还未留下'}` : '本月还没有开饭，今晚可以等一场首演。';
    $('#selected-date-label').textContent = formatDate(selectedDate);
    const selectedRecords = state.history.filter(record => record.date === selectedDate);
    $('#day-record').innerHTML = selectedRecords.length ? selectedRecords.map(record => `
      <article class="record-entry">
        <p>${new Date(record.completedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} · ${record.servings} 位食客</p>
        ${record.photo ? `<img class="record-photo" src="${escapeHTML(record.photo)}" alt="${formatDate(record.date)}开饭后上传的饭桌照片">` : ''}
        <div class="record-meal">${record.items.map(id => `<span>${escapeHTML(byId(id).name)}</span>`).join('')}</div>
        <p class="record-rating" aria-label="评分 ${Number(record.rating) || 0} 分">${record.rating ? `${'★'.repeat(record.rating)}${'☆'.repeat(5 - record.rating)} ${record.rating} 分` : '尚未评分'}</p>
        ${record.note ? `<p class="record-note">口味备注：${escapeHTML(record.note)}</p>` : ''}
        <button class="record-edit" type="button" data-edit-review="${escapeHTML(record.id)}">${record.rating ? '编辑票根' : '评分 / 加上照片'}</button>
      </article>`).join('') : '<div class="empty-record">这一天还没有放映记录。<br>完成一顿饭，把真实的今天留在这里。</div>';
  }

  function renderAll() {
    syncSettings();
    renderTickets();
    renderCart();
    renderCatalog();
    renderOrder();
    renderIngredients();
    renderHistory();
  }

  function cartChanged() {
    persist();
    renderCart();
    renderCatalog();
    renderOrder();
    renderIngredients();
  }

  function changeDraft() {
    $('#hero-stage')?.classList?.add('opening');
    renderTickets();
    persist();
  }

  function createOrUpdateOrder() {
    if (!state.cart.length) {
      showToast('先加入几道真正想吃的菜，再生成通告。');
      return;
    }
    const previous = state.order;
    state.order = {
      id: previous?.id || `call-${Date.now()}`,
      items: [...state.cart],
      servings: state.servings,
      note: state.note,
      status: 'pending',
      createdAt: new Date().toISOString(),
      acceptedAt: null,
      finishedAt: null,
      reviewId: null
    };
    state.checked = {};
    persist();
    renderOrder();
    showToast(previous ? '片场通告已按当前菜单更新，等待厨房接单。' : '片场通告已生成，厨房可以接单了。');
  }

  function completeOrder() {
    if (!state.order || state.order.status !== 'accepted') return;
    const now = new Date();
    state.order.status = 'done';
    state.order.finishedAt = now.toISOString();
    const record = {
      id: `show-${now.getTime()}`,
      date: localDate(now),
      completedAt: now.toISOString(),
      items: [...state.order.items],
      servings: state.order.servings,
      note: state.order.note,
      rating: 0,
      photo: null
    };
    state.order.reviewId = record.id;
    state.history.push(record);
    selectedDate = record.date;
    calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
    persist();
    renderOrder();
    renderHistory();
    openReview(record.id);
  }

  function openReview(recordId) {
    const record = state.history.find(item => item.id === recordId);
    if (!record) return;
    activeReviewId = recordId;
    pendingPhoto = record.photo || null;
    lastFocusedElement = document.activeElement;
    $('#review-form').reset();
    $('#review-error').textContent = '';
    if (record.rating) $(`input[name="rating"][value="${record.rating}"]`).checked = true;
    $('#photo-preview').innerHTML = pendingPhoto ? `<img src="${escapeHTML(pendingPhoto)}" alt="这一餐已保存的饭桌照片预览">` : '';
    $('#review-dialog').showModal();
  }

  function resizePhoto(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('请选择图片文件。'));
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        reject(new Error('照片超过 20MB，请选择小一些的照片。'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('照片没有读取成功，请重新选择。'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('这张照片无法显示，请换一张试试。'));
        image.onload = () => {
          const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', .82));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function copyIngredients() {
    const items = aggregatedIngredients();
    if (!items.length) return;
    const text = ingredientText(items);
    const showManual = () => {
      $('#manual-copy-text').value = text;
      $('#manual-copy-wrap').hidden = false;
      $('#manual-copy-text').focus();
      $('#manual-copy-text').select();
      $('#copy-status').textContent = '请使用手动复制。';
    };
    if (!navigator.clipboard?.writeText) {
      showManual();
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      $('#manual-copy-wrap').hidden = true;
      $('#copy-status').textContent = '已复制，去备齐今晚道具。';
    }).catch(() => {
      const textarea = $('#manual-copy-text');
      textarea.value = text;
      textarea.focus();
      textarea.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
      if (copied) {
        $('#manual-copy-wrap').hidden = true;
        $('#copy-status').textContent = '已复制，去备齐今晚道具。';
      } else {
        $('#manual-copy-wrap').hidden = false;
        $('#copy-status').textContent = '自动复制失败，请手动复制已选内容。';
      }
    });
  }

  $('#servings-minus').addEventListener('click', () => {
    state.servings = Math.max(1, state.servings - 1);
    persist();
    syncSettings();
    renderOrder();
    renderIngredients();
  });
  $('#servings-plus').addEventListener('click', () => {
    state.servings = Math.min(8, state.servings + 1);
    persist();
    syncSettings();
    renderOrder();
    renderIngredients();
  });
  $('#taste-note').addEventListener('input', event => {
    state.note = event.target.value;
    persist();
    renderOrder();
  });

  $('#draft-tickets').addEventListener('click', event => {
    const button = event.target.closest('[data-swap]');
    if (!button) return;
    const slot = button.dataset.swap;
    const before = slot === 'hotpot' ? state.draft.hotpot : state.draft.dishes[Number(slot)];
    if (slot === 'hotpot') {
      state.draft.hotpot = pick(hotpots.filter(recipe => recipe.id !== state.draft.hotpot)).id;
    } else {
      const index = Number(slot);
      const alternatives = dishes.filter(recipe => recipe.id !== before && !state.draft.dishes.includes(recipe.id));
      state.draft.dishes[index] = pick(alternatives).id;
    }
    changeDraft();
    const ticket = $(`[data-ticket-slot="${slot}"]`);
    ticket.classList.add('is-changing');
    ticket.querySelector('button').focus();
    showToast(`${slot === 'hotpot' ? '一口锅' : `第${Number(slot) + 1}道菜`}已换，仍保持两道不同小菜加一口锅。`);
  });

  $('#reroll-all').addEventListener('click', () => {
    state.draft = drawDraft([...state.draft.dishes, state.draft.hotpot].filter(id => id !== state.draft.hotpot), [state.draft.hotpot]);
    changeDraft();
    $$('.ticket').forEach(ticket => ticket.classList.add('is-changing'));
    showToast('今晚放映单已重新抽取：两道不同小菜，一口独立火锅。');
  });

  $('#add-draft').addEventListener('click', () => {
    const ids = [...state.draft.dishes, state.draft.hotpot];
    const previousLength = state.cart.length;
    state.cart = [...new Set([...state.cart, ...ids])];
    const added = state.cart.length - previousLength;
    cartChanged();
    showToast(added ? `已加入 ${added} 项；今晚菜单保留两菜一锅放映组合，并自动去重。` : '这三项已经在今晚菜单里，没有重复加入。');
    $('#tonight-title').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  $('#tonight-list').addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    const recipe = byId(button.dataset.remove);
    state.cart = state.cart.filter(id => id !== recipe.id);
    cartChanged();
    showToast(`已从今晚菜单移除「${recipe.name}」。`);
  });

  $$('.filter-tabs button').forEach(button => button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    $$('.filter-tabs button').forEach(tab => tab.setAttribute('aria-selected', String(tab === button)));
    renderCatalog();
  }));

  $('#catalog').addEventListener('click', event => {
    const button = event.target.closest('[data-toggle-item]');
    if (!button) return;
    const id = button.dataset.toggleItem;
    const recipe = byId(id);
    const selected = state.cart.includes(id);
    state.cart = selected ? state.cart.filter(item => item !== id) : [...state.cart, id];
    cartChanged();
    showToast(selected ? `已移除「${recipe.name}」。` : `「${recipe.name}」已入座。`);
    $(`[data-toggle-item="${id}"]`)?.focus();
  });

  $('#order-actions').addEventListener('click', event => {
    if (event.target.closest('#order-create, #order-update')) createOrUpdateOrder();
    if (event.target.closest('#order-accept')) {
      state.order.status = 'accepted';
      state.order.acceptedAt = new Date().toISOString();
      persist();
      renderOrder();
      showToast('厨房已接单（本机演示）。今晚正式开拍。');
    }
    if (event.target.closest('#order-complete')) completeOrder();
    if (event.target.closest('#order-review')) openReview(state.order.reviewId);
    if (event.target.closest('#order-reset')) {
      state.order = null;
      state.checked = {};
      persist();
      renderOrder();
      renderIngredients();
      showToast('上一场已收藏，可以准备下一场了。');
    }
  });

  $('#ingredients-list').addEventListener('change', event => {
    if (!event.target.matches('[data-ingredient]')) return;
    state.checked[event.target.dataset.ingredient] = event.target.checked;
    persist();
  });
  $('#copy-ingredients').addEventListener('click', copyIngredients);

  $('#calendar-prev').addEventListener('click', () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
    selectedDate = localDate(calendarCursor);
    renderHistory();
  });
  $('#calendar-next').addEventListener('click', () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
    selectedDate = localDate(calendarCursor);
    renderHistory();
  });
  $('#calendar-grid').addEventListener('click', event => {
    const button = event.target.closest('[data-date]');
    if (!button) return;
    selectedDate = button.dataset.date;
    renderHistory();
  });
  $('#day-record').addEventListener('click', event => {
    const button = event.target.closest('[data-edit-review]');
    if (button) openReview(button.dataset.editReview);
  });

  $('#review-close').addEventListener('click', () => $('#review-dialog').close());
  $('#review-dialog').addEventListener('click', event => {
    if (event.target === $('#review-dialog')) {
      const rect = $('#review-dialog').getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('#review-dialog').close();
    }
  });
  $('#review-dialog').addEventListener('close', () => {
    activeReviewId = null;
    pendingPhoto = null;
    if (lastFocusedElement?.isConnected) lastFocusedElement.focus();
  });
  $('#review-photo').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    $('#review-error').textContent = '';
    try {
      pendingPhoto = await resizePhoto(file);
      $('#photo-preview').innerHTML = `<img src="${escapeHTML(pendingPhoto)}" alt="即将收藏的饭桌照片预览">`;
    } catch (error) {
      pendingPhoto = null;
      $('#review-error').textContent = error.message;
    }
  });
  $('#review-form').addEventListener('submit', event => {
    event.preventDefault();
    const record = state.history.find(item => item.id === activeReviewId);
    const rating = Number($('input[name="rating"]:checked')?.value || 0);
    if (!record) return;
    if (!rating) {
      $('#review-error').textContent = '请先给这一餐留下 1–5 分评价。';
      $('input[name="rating"]').focus();
      return;
    }
    record.rating = rating;
    record.photo = pendingPhoto;
    if (!persist()) {
      $('#review-error').textContent = '保存失败，本机存储可能已满。请换一张更小的照片再试。';
      return;
    }
    $('#review-dialog').close();
    renderHistory();
    showToast('这一餐的评分和照片已存入本机收藏票根。');
  });

  $('#opening-button').addEventListener('click', () => {
    $('.hero-stage').classList.add('opening');
    state.draft = drawDraft();
    changeDraft();
  });

  if (!recipes.size || dishes.length < 2 || !hotpots.length || [...dishes, ...hotpots].some(recipe => !validKinds.has(recipe.kind))) {
    $('#draft-tickets').innerHTML = '<p>菜单没有加载成功，请确认 shared/menu-data.js 与本页面放在同一项目中。</p>';
  } else {
    renderAll();
    persist();
    requestAnimationFrame(() => $('.hero-stage').classList.add('opening'));
  }
})();
