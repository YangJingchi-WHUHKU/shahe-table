(() => {
  'use strict';

  const STORAGE_KEY = 'shahe-corner-store-g-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, Math.round(Number(value) || min)));
  const sample = items => items[Math.floor(Math.random() * items.length)];
  const uniqueIds = ids => [...new Set(Array.isArray(ids) ? ids : [])];
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const localDate = (date = new Date()) => {
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  const displayDate = value => {
    const [year, month, day] = value.split('-').map(Number); return `${year}年${month}月${day}日`;
  };
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const amountText = value => Number(value.toFixed(2)).toLocaleString('zh-CN', { maximumFractionDigits: 2 });

  function start() {
    const all = Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : [];
    const dishes = all.filter(recipe => recipe.kind === 'dish');
    const hotpots = all.filter(recipe => recipe.kind === 'hotpot');
    const recipes = new Map(all.map(recipe => [recipe.id, recipe]));
    const byId = id => recipes.get(id);
    const validIds = ids => uniqueIds(ids).filter(id => recipes.has(id));
    if (dishes.length < 2 || !hotpots.length) {
      $('#gachaStatus').textContent = '菜单数据不完整，请检查 shared/menu-data.js。';
      $('#productGrid').innerHTML = '<p>小菜或火锅没有加载成功，请刷新后重试。</p>';
      $('#drawSet').disabled = true;
      $('#addGachaSet').disabled = true;
      return;
    }

    const groups = { vegetable: '新鲜果蔬', protein: '肉蛋海鲜', staple: '主食补给', pantry: '调味与适量' };
    let activeKind = 'dish';
    let activeCategory = '全部';
    let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    let selectedDate = localDate();
    let activeReviewId = null;
    let pendingPhoto = null;
    let pendingRating = 0;
    let drawing = false;
    let drawTimer = null;
    let toastTimer;
    const dialogFocus = new Map();

    function cleanOrder(order) {
      if (!order || !['pending', 'accepted'].includes(order.status)) return null;
      const items = validIds(order.items);
      if (!items.length) return null;
      return {
        id: String(order.id || uid('order')), items, people: clamp(order.people || 2, 1, 8),
        taste: String(order.taste || '按菜单原味').slice(0, 30), note: String(order.note || '').slice(0, 80),
        status: order.status, createdAt: order.createdAt || new Date().toISOString(), acceptedAt: order.acceptedAt || null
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
        id: String(record.id || uid('meal')), date: record.date, completedAt: record.completedAt || new Date().toISOString(),
        items: validIds(record.items), people: clamp(record.people || 2, 1, 8),
        taste: String(record.taste || '按菜单原味').slice(0, 30), note: String(record.note || '').slice(0, 80),
        rating: record.rating ? clamp(record.rating, 1, 5) : 0,
        reviewNote: String(record.reviewNote || '').slice(0, 120),
        photo: typeof record.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(record.photo) ? record.photo : null
      }));
      const checked = saved.checked && typeof saved.checked === 'object' ? saved.checked : {};
      return {
        people: clamp(saved.people || 2, 1, 8), taste: String(saved.taste || '按菜单原味').slice(0, 30),
        note: String(saved.note || '').slice(0, 80),
        combo: comboDishes.length === 2 && comboPot ? { dishes: comboDishes, hotpot: comboPot } : null,
        cart: validIds(saved.cart), orders: (Array.isArray(saved.orders) ? saved.orders : []).map(cleanOrder).filter(Boolean),
        checked: {
          signature: typeof checked.signature === 'string' ? checked.signature : '',
          items: checked.items && typeof checked.items === 'object' && !Array.isArray(checked.items) ? checked.items : {}
        }, history
      };
    }

    const state = loadState();

    function persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
      catch (_) { showToast('本机存储空间不足，请换一张更小的照片；刚才的更改可能未保存。'); return false; }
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
    function closeDialog(dialog) {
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
    function gachaCard(id, kind, index) {
      const recipe = byId(id);
      return `<article class="gacha-card"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}">
        <small>${kind === 'dish' ? `DISH 0${index + 1}` : 'HOTPOT'} · 约 ${recipe.minutes} 分钟</small>
        <h3>${escapeHTML(recipe.name)}</h3><p>${escapeHTML(recipe.description)}</p>
        <button type="button" data-swap-kind="${kind}" data-swap-index="${index}" aria-label="单换${escapeHTML(recipe.name)}">单换这道 ↻</button></article>`;
    }
    function renderGacha() {
      $('#drawSet').disabled = drawing;
      $('#drawSet').textContent = drawing ? '扭蛋出库中…' : state.combo ? '再摇一组' : '投币摇一组';
      $('#addGachaSet').disabled = drawing || !state.combo;
      $('#skipGacha').hidden = !drawing;
      if (drawing) {
        $('#gachaStatus').textContent = '货架晃动中，正在取出 2 菜 1 锅…';
        return;
      }
      if (!state.combo) {
        $('#gachaCards').innerHTML = ['小菜 A', '小菜 B', '一口热锅'].map(label => `<article class="gacha-card"><h3>?</h3><p>${label}</p></article>`).join('');
        $('#gachaStatus').textContent = '按一下，掉出 2 菜 1 锅。';
        return;
      }
      $('#gachaCards').innerHTML = state.combo.dishes.map((id, index) => gachaCard(id, 'dish', index)).join('') + gachaCard(state.combo.hotpot, 'hotpot', 0);
      $('#gachaStatus').textContent = `${state.combo.dishes.map(id => byId(id).name).join(' + ')} + ${byId(state.combo.hotpot).name}`;
    }
    function finishDraw() {
      if (!drawing) return;
      clearTimeout(drawTimer);
      drawTimer = null;
      drawing = false;
      $('#gachaStage').classList.remove('is-drawing');
      renderGacha();
    }
    function drawCombo() {
      if (drawing) return;
      drawing = true;
      chooseCombo();
      persist();
      $('#gachaStage').classList.add('is-drawing');
      renderGacha();
      if (reducedMotion()) finishDraw();
      else drawTimer = setTimeout(finishDraw, 700);
    }
    function swapSlot(kind, index) {
      if (!state.combo || drawing) return;
      if (kind === 'hotpot') {
        const alternatives = hotpots.filter(recipe => recipe.id !== state.combo.hotpot);
        if (alternatives.length) state.combo.hotpot = sample(alternatives).id;
      } else if (index === 0 || index === 1) {
        const alternatives = dishes.filter(recipe => !state.combo.dishes.includes(recipe.id));
        if (alternatives.length) state.combo.dishes[index] = sample(alternatives).id;
      } else return;
      persist();
      renderGacha();
      $(`[data-swap-kind="${kind}"][data-swap-index="${index}"]`)?.focus();
    }
    function productMarkup(recipe) {
      const selected = state.cart.includes(recipe.id);
      return `<article class="product-card${selected ? ' is-selected' : ''}" data-kind="${recipe.kind}">
        <div class="product-image"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}成品参考图" loading="lazy"><span>${escapeHTML(recipe.category)}</span></div>
        <div class="product-copy"><div class="product-meta"><small>${recipe.kind === 'dish' ? 'SMALL DISH' : 'HOTPOT'} · ${recipe.minutes} MIN</small></div>
        <h3>${escapeHTML(recipe.name)}</h3><p>${escapeHTML(recipe.description)}</p>
        <button type="button" data-add="${escapeHTML(recipe.id)}" aria-pressed="${selected}" class="${selected ? 'is-selected' : ''}">${selected ? '已拿出库篮 · 点击放回' : '放进出库篮 ＋'}</button></div></article>`;
    }
    function renderCategories() {
      const source = activeKind === 'dish' ? dishes : hotpots;
      const categories = ['全部', ...new Set(source.map(recipe => recipe.category))];
      if (!categories.includes(activeCategory)) activeCategory = '全部';
      $('#categoryFilters').innerHTML = categories.map(category => `<button type="button" data-category="${escapeHTML(category)}" aria-pressed="${category === activeCategory}" class="${category === activeCategory ? 'is-active' : ''}">${escapeHTML(category)}</button>`).join('');
    }
    function renderMenu() {
      $$('[data-kind-tab]').forEach(button => {
        const active = button.dataset.kindTab === activeKind;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      $('#productGrid').setAttribute('aria-labelledby', activeKind === 'dish' ? 'dishTab' : 'hotpotTab');
      renderCategories();
      const source = (activeKind === 'dish' ? dishes : hotpots).filter(recipe => activeCategory === '全部' || recipe.category === activeCategory);
      $('#productGrid').innerHTML = source.map(productMarkup).join('');
    }
    function shoppingItems() {
      const merged = new Map();
      state.cart.forEach(id => byId(id).ingredients.forEach(ingredient => {
        const key = `${ingredient.name}|${ingredient.unit}`;
        if (!merged.has(key)) merged.set(key, { ...ingredient, key });
        else {
          const current = merged.get(key);
          current.amount = current.amount == null && ingredient.amount == null ? null : (current.amount || 0) + (ingredient.amount || 0);
        }
      }));
      return [...merged.values()].map(item => ({ ...item, amount: item.amount == null ? null : item.amount * state.people / 2 }));
    }
    function renderDraft() {
      $('#navDraftCount').textContent = state.cart.length;
      $('#receiptDate').textContent = new Date().toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
      $('#draftLines').innerHTML = state.cart.length ? `<ul>${state.cart.map((id, index) => {
        const recipe = byId(id);
        return `<li><span class="draft-index">${String(index + 1).padStart(2, '0')}</span><span><strong>${escapeHTML(recipe.name)}</strong><small>${recipe.kind === 'dish' ? '小菜' : '热锅'} · 约 ${recipe.minutes} 分钟</small></span><button type="button" data-remove="${escapeHTML(id)}" aria-label="移除${escapeHTML(recipe.name)}">×</button></li>`;
      }).join('')}</ul>` : '<p>出库篮还是空的。<br>从货架拿菜，或开一组扭蛋。</p>';
      $('#stockCount').textContent = `${shoppingItems().length} 项`;
      $('#placeOrder').disabled = !state.cart.length;
    }
    function syncOptions() {
      $('#peopleCount').textContent = state.people;
      $('#peopleMinus').disabled = state.people <= 1;
      $('#peoplePlus').disabled = state.people >= 8;
      if ($('#tasteSelect').value !== state.taste) $('#tasteSelect').value = state.taste;
      if ($('#tasteNote').value !== state.note) $('#tasteNote').value = state.note;
    }
    function cartChanged(focusId) {
      state.checked = { signature: '', items: {} };
      persist();
      renderMenu();
      renderDraft();
      renderShopping();
      if (focusId) $(`[data-add="${focusId}"]`)?.focus();
    }
    function shoppingText(items = shoppingItems()) {
      const lines = [`沙河街角便利食堂｜${state.people} 人采购小票`, `菜品：${state.cart.map(id => byId(id).name).join('、')}`, `份量：菜单 2 人基准 × ${amountText(state.people / 2)}`, ''];
      Object.entries(groups).forEach(([group, title]) => {
        const matches = items.filter(item => item.group === group);
        if (!matches.length) return;
        lines.push(`【${title}】`);
        matches.forEach(item => lines.push(`${state.checked.items[item.key] ? '☑' : '□'} ${item.name} ${item.amount == null ? '适量' : `${amountText(item.amount)} ${item.unit}`}`));
        lines.push('');
      });
      lines.push(`口味：${state.taste}`);
      if (state.note.trim()) lines.push(`后厨备注：${state.note.trim()}`);
      return lines.join('\n').trim();
    }
    function renderShopping() {
      const items = shoppingItems();
      const signature = JSON.stringify(items.map(item => [item.key, item.amount]));
      if (state.checked.signature !== signature) state.checked = { signature, items: {} };
      $('#shoppingScale').textContent = amountText(state.people / 2);
      $('#shoppingMeta').textContent = items.length ? `${state.cart.length} 项菜 · ${state.people} 人份；同名同单位食材已合并。` : '先从货架选菜，采购小票会自动生成。';
      const checkedCount = items.filter(item => state.checked.items[item.key]).length;
      $('#shoppingProgress').textContent = items.length ? `已备齐 ${checkedCount} / ${items.length} 类食材；更改菜品或人数后，失配勾选会丢弃。` : '';
      $('#shoppingGroups').innerHTML = Object.entries(groups).map(([group, title]) => {
        const matches = items.filter(item => item.group === group);
        if (!matches.length) return '';
        return `<section class="shopping-group"><h3>${title}</h3><ul>${matches.map(item => `<li><label class="shopping-item"><input type="checkbox" data-ingredient="${escapeHTML(item.key)}" ${state.checked.items[item.key] ? 'checked' : ''}><span>${escapeHTML(item.name)}</span><strong>${item.amount == null ? '适量' : `${amountText(item.amount)} ${escapeHTML(item.unit)}`}</strong></label></li>`).join('')}</ul></section>`;
      }).join('');
      $('#copyShopping').disabled = !items.length;
      if (!items.length) {
        $('#manualCopy').hidden = true;
        $('#manualCopyLabel').hidden = true;
        $('#copyStatus').textContent = '';
      }
    }
    function copyShopping() {
      const items = shoppingItems();
      if (!items.length) return;
      const text = shoppingText(items);
      const manual = $('#manualCopy');
      const label = $('#manualCopyLabel');
      const fallback = () => {
        manual.hidden = false;
        label.hidden = false;
        manual.value = text;
        manual.focus();
        manual.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
        if (copied) {
          manual.hidden = true;
          label.hidden = true;
          $('#copyStatus').textContent = '已复制整张采购小票。';
        } else $('#copyStatus').textContent = '自动复制未完成，请手动复制已选中的文字。';
      };
      if (!navigator.clipboard?.writeText) { fallback(); return; }
      navigator.clipboard.writeText(text).then(() => {
        manual.hidden = true;
        label.hidden = true;
        $('#copyStatus').textContent = '已复制整张采购小票。';
      }).catch(fallback);
    }
    function orderMarkup(order) {
      const accepted = order.status === 'accepted';
      return `<article class="order-card"><div class="order-top"><div><p>${accepted ? 'COOKING · 已接单' : 'ORDER IN · 待接单'}</p><h3>${order.items.map(id => escapeHTML(byId(id).name)).join(' + ')}</h3></div><strong>${order.people} 人</strong></div>
        <ol>${order.items.map(id => `<li>${escapeHTML(byId(id).name)} <small>约 ${byId(id).minutes} 分钟</small></li>`).join('')}</ol>
        <p class="order-note">${escapeHTML(order.taste)}${order.note ? ` · ${escapeHTML(order.note)}` : ''}</p>
        <small class="order-time">${new Date(order.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} 打印</small>
        <button type="button" data-order-action="${accepted ? 'complete' : 'accept'}" data-order-id="${escapeHTML(order.id)}">${accepted ? '完成出餐 · 打开取餐口' : '后厨接单 · 开始制作'}</button></article>`;
    }
    function renderKitchen() {
      $('#orderGrid').innerHTML = state.orders.length ? state.orders.map(orderMarkup).join('') : '<div class="empty-orders"><h3>出货屏暂时空闲</h3><p>从晚餐货架打印一张后厨订单，就会出现在这里。</p><a href="#menu">返回货架选菜</a></div>';
    }
    function placeOrder() {
      if (!state.cart.length) { showToast('先拿至少一道菜，再打印后厨订单。'); return; }
      state.orders.push({
        id: uid('order'), items: [...state.cart], people: state.people, taste: state.taste,
        note: state.note.trim(), status: 'pending', createdAt: new Date().toISOString(), acceptedAt: null
      });
      persist();
      renderKitchen();
      showToast('后厨订单已打印，请到出货屏接单。');
      $('#kitchen').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
    function completeOrder(id) {
      const order = state.orders.find(item => item.id === id && item.status === 'accepted');
      if (!order) return;
      const now = new Date();
      const record = {
        id: uid('meal'), date: localDate(now), completedAt: now.toISOString(), items: [...order.items],
        people: order.people, taste: order.taste, note: order.note, rating: 0, reviewNote: '', photo: null
      };
      state.orders = state.orders.filter(item => item.id !== id);
      state.history = [...state.history, record].slice(-150);
      selectedDate = record.date;
      calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      persist();
      renderKitchen();
      renderCalendar();
      openReview(record.id);
    }
    function renderRating() {
      $$('#ratingButtons button').forEach(button => {
        const selected = Number(button.dataset.rating) <= pendingRating;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(Number(button.dataset.rating) === pendingRating));
      });
    }
    function openReview(id) {
      const record = state.history.find(item => item.id === id);
      if (!record) return;
      activeReviewId = id;
      pendingRating = record.rating;
      pendingPhoto = record.photo;
      $('#pickupMealNames').textContent = `${record.items.map(item => byId(item).name).join(' + ')} · ${record.people} 人`;
      $('#reviewNote').value = record.reviewNote;
      $('#ratingButtons').innerHTML = [1, 2, 3, 4, 5].map(value => `<button type="button" data-rating="${value}" aria-label="${value} 分" aria-pressed="false">${value} ★</button>`).join('');
      renderRating();
      $('#photoPreview').innerHTML = pendingPhoto ? `<img src="${escapeHTML(pendingPhoto)}" alt="本机保存的餐食照片">` : '';
      $('#photoFileLabel').textContent = pendingPhoto ? '可重新选择图片替换；只保存在此浏览器' : '选填，只保存在此浏览器';
      $('#pickupHatch').classList.remove('is-open', 'is-active');
      openDialog($('#pickupDialog'));
      requestAnimationFrame(() => $('#pickupHatch').classList.add('is-open'));
    }
    function resizePhoto(file) {
      return new Promise((resolve, reject) => {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { reject(new Error('请选择 JPEG、PNG 或 WebP 图片。')); return; }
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
            const context = canvas.getContext('2d');
            if (!context) { reject(new Error('当前浏览器无法处理照片。')); return; }
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          };
          image.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }
    function saveReview(event) {
      event.preventDefault();
      const record = state.history.find(item => item.id === activeReviewId);
      if (!record) { showToast('这条出餐记录已不存在，请重新选择。'); return; }
      if (!pendingRating) {
        showToast('请先给这次出餐选择 1—5 分。');
        $('#ratingButtons button')?.focus();
        return;
      }
      record.rating = pendingRating;
      record.reviewNote = $('#reviewNote').value.trim().slice(0, 120);
      record.photo = pendingPhoto;
      if (!persist()) return;
      closeDialog($('#pickupDialog'));
      renderCalendar();
      showToast('评分、备注和照片已保存在这台设备。');
    }
    function recordMarkup(record) {
      return `<article class="day-meal"><span><strong>${record.items.map(id => escapeHTML(byId(id).name)).join(' + ')}</strong><small>${record.people} 人 · ${record.rating ? `${'★'.repeat(record.rating)} ${record.rating} 分` : '待评分'}${record.photo ? ' · 有照片' : ''}${record.reviewNote ? ` · ${escapeHTML(record.reviewNote)}` : ''}</small></span><button type="button" data-review="${escapeHTML(record.id)}">${record.rating ? '编辑评价' : '评分 / 加照片'}</button></article>`;
    }
    function renderDayRecords() {
      const records = state.history.filter(record => record.date === selectedDate);
      $('#selectedDayTitle').textContent = `${displayDate(selectedDate)} · ${records.length} 次开饭`;
      $('#dayRecordList').innerHTML = records.length ? records.map(recordMarkup).join('') : '<p>这一天还没有出餐记录。完成后，菜单、评分和照片会留在这里。</p>';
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
        const count = state.history.filter(record => record.date === date).length;
        const classes = ['calendar-day', count ? 'has-record' : '', date === localDate() ? 'is-today' : '', date === selectedDate ? 'is-selected' : ''].filter(Boolean).join(' ');
        cells.push(`<button class="${classes}" type="button" data-date="${date}" aria-pressed="${date === selectedDate}" aria-label="${displayDate(date)}${count ? `，${count} 次开饭` : '，无开饭记录'}"><span>${day}</span>${count ? `<small>${count} 餐</small>` : ''}</button>`);
      }
      $('#calendarGrid').innerHTML = cells.join('');
      const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
      const records = state.history.filter(record => record.date.startsWith(prefix));
      const items = records.flatMap(record => record.items);
      const counts = new Map();
      items.forEach(id => counts.set(id, (counts.get(id) || 0) + 1));
      const favorite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
      const ratings = records.map(record => record.rating).filter(Boolean);
      $('#monthTitle').textContent = `${month + 1} 月盘点`;
      $('#monthMealCount').textContent = records.length;
      $('#monthDishCount').textContent = items.length;
      $('#monthFavorite').textContent = records.length ? `最常出品：${byId(favorite[0]).name}（${favorite[1]} 次）${ratings.length ? `；平均 ${(ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1)} 分。` : '；等待第一次评分。'}` : '这个月还没有本机出餐记录。';
      $('#allMealCount').textContent = state.history.length;
      const latest = state.history[state.history.length - 1];
      $('#lastMealTime').textContent = latest ? `上次：${new Date(latest.completedAt).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}` : '上次：—';
      renderDayRecords();
    }
    function changeMonth(offset) {
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + offset, 1);
      selectedDate = localDate(calendarCursor);
      renderCalendar();
    }

    document.addEventListener('click', event => {
      if (event.target.closest('[data-open-gacha]')) { renderGacha(); openDialog($('#gachaDialog')); return; }
      const close = event.target.closest('[data-close-dialog]');
      if (close) { closeDialog(close.closest('dialog')); return; }
      const tab = event.target.closest('[data-kind-tab]');
      if (tab) { activeKind = tab.dataset.kindTab; activeCategory = '全部'; renderMenu(); return; }
      const category = event.target.closest('[data-category]');
      if (category) { activeCategory = category.dataset.category; renderMenu(); return; }
      const add = event.target.closest('[data-add]');
      if (add) {
        const id = add.dataset.add;
        state.cart = state.cart.includes(id) ? state.cart.filter(item => item !== id) : [...state.cart, id];
        cartChanged(id);
        return;
      }
      const remove = event.target.closest('[data-remove]');
      if (remove) { state.cart = state.cart.filter(id => id !== remove.dataset.remove); cartChanged(); return; }
      const swap = event.target.closest('[data-swap-kind]');
      if (swap) { swapSlot(swap.dataset.swapKind, Number(swap.dataset.swapIndex)); return; }
      const orderAction = event.target.closest('[data-order-action]');
      if (orderAction) {
        const order = state.orders.find(item => item.id === orderAction.dataset.orderId);
        if (orderAction.dataset.orderAction === 'accept' && order?.status === 'pending') {
          order.status = 'accepted';
          order.acceptedAt = new Date().toISOString();
          persist();
          renderKitchen();
          showToast('后厨已接单，做完后点击完成出餐。');
        } else if (orderAction.dataset.orderAction === 'complete') completeOrder(orderAction.dataset.orderId);
        return;
      }
      const date = event.target.closest('[data-date]');
      if (date) { selectedDate = date.dataset.date; renderCalendar(); return; }
      const review = event.target.closest('[data-review]');
      if (review) openReview(review.dataset.review);
    });

    $('#drawSet').addEventListener('click', drawCombo);
    $('#skipGacha').addEventListener('click', finishDraw);
    $('#addGachaSet').addEventListener('click', () => {
      if (!state.combo || drawing) return;
      const before = state.cart.length;
      state.cart = uniqueIds([...state.cart, ...state.combo.dishes, state.combo.hotpot]);
      cartChanged();
      closeDialog($('#gachaDialog'));
      showToast(state.cart.length > before ? '2 菜 1 锅已放进出库篮，重复菜品自动去除。' : '这一组已经在出库篮里了。');
      $('#receipt').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
    });
    $('#peopleMinus').addEventListener('click', () => { state.people = Math.max(1, state.people - 1); cartChanged(); syncOptions(); });
    $('#peoplePlus').addEventListener('click', () => { state.people = Math.min(8, state.people + 1); cartChanged(); syncOptions(); });
    $('#tasteSelect').addEventListener('change', event => { state.taste = event.target.value; persist(); renderShopping(); });
    $('#tasteNote').addEventListener('input', event => { state.note = event.target.value; persist(); });
    $('#openShopping').addEventListener('click', () => { renderShopping(); openDialog($('#shoppingDialog')); });
    $('#shoppingGroups').addEventListener('change', event => {
      if (!event.target.matches('[data-ingredient]')) return;
      state.checked.items[event.target.dataset.ingredient] = event.target.checked;
      persist();
      renderShopping();
    });
    $('#copyShopping').addEventListener('click', copyShopping);
    $('#placeOrder').addEventListener('click', placeOrder);
    $('#calendarPrev').addEventListener('click', () => changeMonth(-1));
    $('#calendarNext').addEventListener('click', () => changeMonth(1));
    $('#backToday').addEventListener('click', () => {
      const now = new Date();
      calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      selectedDate = localDate(now);
      renderCalendar();
    });
    $('.kind-tabs').addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      activeKind = activeKind === 'dish' ? 'hotpot' : 'dish';
      activeCategory = '全部';
      renderMenu();
      $(`[data-kind-tab="${activeKind}"]`).focus();
    });
    $('#ratingButtons').addEventListener('click', event => {
      const button = event.target.closest('[data-rating]');
      if (!button) return;
      pendingRating = Number(button.dataset.rating);
      renderRating();
    });
    $('#mealPhoto').addEventListener('change', async event => {
      const file = event.target.files[0];
      if (!file) return;
      $('#photoFileLabel').textContent = '正在处理本机照片…';
      try {
        pendingPhoto = await resizePhoto(file);
        $('#photoPreview').innerHTML = `<img src="${escapeHTML(pendingPhoto)}" alt="准备保存的餐食照片预览">`;
        $('#photoFileLabel').textContent = '照片已准备好，保存评价后写入本机。';
      } catch (reason) {
        pendingPhoto = null;
        $('#photoPreview').innerHTML = '';
        $('#photoFileLabel').textContent = reason.message;
        showToast(reason.message);
      }
    });
    $('#reviewForm').addEventListener('submit', saveReview);
    $$('dialog').forEach(dialog => {
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog.id === 'pickupDialog') {
          activeReviewId = null;
          pendingPhoto = null;
          pendingRating = 0;
          $('#mealPhoto').value = '';
          $('#pickupHatch').classList.remove('is-open', 'is-active');
        }
        const previous = dialogFocus.get(dialog.id);
        if (previous?.isConnected && !previous.closest('dialog:not([open])')) previous.focus({ preventScroll: true });
        dialogFocus.delete(dialog.id);
      });
    });

    renderGacha();
    renderMenu();
    renderDraft();
    syncOptions();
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
    script.onerror = () => {
      $('#gachaStatus').textContent = '菜单加载失败，请确认 shared/menu-data.js 存在后刷新。';
      $('#productGrid').innerHTML = '<p>菜单加载失败，请检查本地文件后刷新。</p>';
    };
    (document.head || document.documentElement).appendChild(script);
  }
})();
