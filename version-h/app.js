(() => {
  'use strict';

  const STORAGE_KEY = 'h-fold-family-kitchen-h-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);
  const unique = values => [...new Set(Array.isArray(values) ? values : [])];
  const sample = values => values[Math.floor(Math.random() * values.length)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, Math.round(Number(value) || min)));
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = () => reducedMotion() ? 'auto' : 'smooth';
  const amountText = value => Number(value.toFixed(2)).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const localDate = (date = new Date()) => {
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  const displayDate = value => {
    const [year, month, day] = value.split('-').map(Number);
    return `${year}年${month}月${day}日`;
  };

  function start() {
    const all = Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : [];
    const dishes = all.filter(recipe => recipe.kind === 'dish');
    const hotpots = all.filter(recipe => recipe.kind === 'hotpot');
    const recipes = new Map(all.map(recipe => [recipe.id, recipe]));
    const byId = id => recipes.get(id);
    const validIds = ids => unique(ids).filter(id => recipes.has(id));
    if (dishes.length < 2 || !hotpots.length) {
      $('#luckyStatus').textContent = '菜单数据不完整，请检查 shared/menu-data.js。';
      $('#recipeGrid').textContent = '菜单没有加载成功，请刷新后重试。';
      $('#drawButton').disabled = true;
      return;
    }

    const groups = { vegetable: '新鲜果蔬', protein: '肉蛋海鲜', staple: '主食补给', pantry: '调味与适量' };
    let filter = 'all';
    let drawing = false;
    let drawTimer;
    let toastTimer;
    let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    let selectedDate = localDate();
    let activeReviewId = null;
    let pendingRating = 0;
    let pendingPhoto = null;
    let photoToken = 0;
    const dialogFocus = new Map();

    function cleanOrder(order) {
      if (!order || !['pending', 'accepted'].includes(order.status)) return null;
      const items = validIds(order.items);
      if (!items.length) return null;
      return {
        id: String(order.id || uid('order')), items,
        people: clamp(order.people || 2, 1, 8), note: String(order.note || '').slice(0, 160),
        status: order.status, createdAt: order.createdAt || new Date().toISOString(),
        acceptedAt: order.acceptedAt || null
      };
    }

    function loadState() {
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { saved = {}; }
      const luckyDishes = validIds(saved.lucky?.dishes).filter(id => byId(id).kind === 'dish').slice(0, 2);
      const luckyPot = byId(saved.lucky?.hotpot)?.kind === 'hotpot' ? saved.lucky.hotpot : null;
      const checked = saved.checked && typeof saved.checked === 'object' ? saved.checked : {};
      const history = (Array.isArray(saved.history) ? saved.history : []).filter(record =>
        record && /^\d{4}-\d{2}-\d{2}$/.test(record.date) && validIds(record.items).length
      ).slice(-150).map(record => ({
        id: String(record.id || uid('meal')), date: record.date,
        completedAt: record.completedAt || new Date().toISOString(), items: validIds(record.items),
        people: clamp(record.people || 2, 1, 8), note: String(record.note || '').slice(0, 160),
        rating: record.rating ? clamp(record.rating, 1, 5) : 0,
        reviewNote: String(record.reviewNote || '').slice(0, 160),
        photo: typeof record.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(record.photo) ? record.photo : null
      }));
      return {
        people: clamp(saved.people || 2, 1, 8), note: String(saved.note || '').slice(0, 160),
        houseOpen: saved.houseOpen !== false,
        lucky: luckyDishes.length === 2 && luckyPot ? { dishes: luckyDishes, hotpot: luckyPot } : null,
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
      catch (_) { showToast('本机存储空间不足，请换小一些的照片；刚才的更改可能未保存。'); return false; }
    }
    function showToast(message) {
      const toast = $('#toast');
      toast.textContent = message;
      toast.classList.add('is-visible');
      toast.setAttribute('aria-hidden', 'false');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
        toast.setAttribute('aria-hidden', 'true');
      }, 2800);
    }
    function openDialog(dialog) {
      if (!dialog || dialog.open) return;
      dialogFocus.set(dialog.id, document.activeElement);
      dialog.showModal();
    }
    function closeDialog(dialog) {
      if (dialog?.open) dialog.close();
    }
    function ingredientButton(key) {
      return $$('[data-ingredient]').find(button => button.dataset.ingredient === key);
    }

    function renderHouse() {
      const button = $('#toggleHouse');
      const model = $('#houseModel');
      model.classList.toggle('is-open', state.houseOpen);
      [button, model, $('#houseStage')].forEach(element => { element.dataset.houseOpen = String(state.houseOpen); });
      button.setAttribute('aria-pressed', String(state.houseOpen));
      button.setAttribute('aria-expanded', String(state.houseOpen));
      button.textContent = state.houseOpen ? '合上屋顶' : '打开屋顶';
      $('#houseStateLabel').textContent = state.houseOpen ? '屋顶已打开' : '屋顶已合上';
    }

    function chooseLucky() {
      const previous = state.lucky;
      const alternatives = dishes.filter(recipe => !previous?.dishes.includes(recipe.id));
      const pool = alternatives.length >= 2 ? alternatives : dishes;
      const first = sample(pool);
      const second = sample(pool.filter(recipe => recipe.id !== first.id));
      const pots = hotpots.filter(recipe => recipe.id !== previous?.hotpot);
      state.lucky = { dishes: [first.id, second.id], hotpot: sample(pots.length ? pots : hotpots).id };
    }
    function luckyCard(id, kind, index) {
      const recipe = byId(id);
      return `<article class="lucky-card"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}">
        <p>${kind === 'dish' ? `小菜 0${index + 1}` : '一口火锅'} · 约 ${recipe.minutes} 分钟</p>
        <h3>${escapeHTML(recipe.name)}</h3><p>${escapeHTML(recipe.description)}</p>
        <button class="button button-outline" type="button" data-swap-kind="${kind}" data-swap-index="${index}" aria-label="单换${escapeHTML(recipe.name)}">单换这道 ↻</button></article>`;
    }
    function finishDraw() {
      clearTimeout(drawTimer);
      drawing = false;
      $('#luckyPanel').removeAttribute('aria-busy');
      renderLucky();
    }
    function renderLucky() {
      $('#drawButton').disabled = drawing;
      $('#emptyDrawButton').disabled = drawing;
      $('#redrawButton').disabled = drawing || !state.lucky;
      $('#addLuckyButton').disabled = drawing || !state.lucky;
      $('#luckyPanel').setAttribute('aria-busy', String(drawing));
      $('#luckyEmpty').hidden = drawing || Boolean(state.lucky);
      $('#luckyResults').hidden = drawing || !state.lucky;
      $('#luckyFooter').hidden = drawing || !state.lucky;
      if (drawing) {
        $('#luckyStatus').textContent = '纸签展开中：正在取出两道小菜和一口火锅…';
        $('#luckyResults').innerHTML = '';
        return;
      }
      if (!state.lucky) {
        $('#luckyResults').innerHTML = '';
        $('#luckyStatus').textContent = '每次恰好出现两道互不重复的非汤小菜，以及独立的一种火锅。日常汤羹不参与抽签。';
        return;
      }
      $('#luckyResults').innerHTML = state.lucky.dishes.map((id, index) => luckyCard(id, 'dish', index)).join('') + luckyCard(state.lucky.hotpot, 'hotpot', 0);
      $('#luckyStatus').textContent = `${state.lucky.dishes.map(id => byId(id).name).join(' + ')} + ${byId(state.lucky.hotpot).name}`;
    }
    function drawLucky() {
      if (drawing) return;
      drawing = true;
      chooseLucky();
      persist();
      renderLucky();
      if (reducedMotion()) finishDraw();
      else drawTimer = setTimeout(finishDraw, 520);
    }
    function swapLucky(kind, index) {
      if (!state.lucky || drawing) return;
      if (kind === 'hotpot') {
        state.lucky.hotpot = sample(hotpots.filter(recipe => recipe.id !== state.lucky.hotpot)).id;
      } else if (kind === 'dish' && (index === 0 || index === 1)) {
        const alternatives = dishes.filter(recipe => !state.lucky.dishes.includes(recipe.id));
        state.lucky.dishes[index] = sample(alternatives).id;
      } else return;
      persist();
      renderLucky();
      $(`[data-swap-kind="${kind}"][data-swap-index="${index}"]`)?.focus();
    }

    function recipeCard(recipe) {
      const selected = state.cart.includes(recipe.id);
      return `<article class="recipe-card${selected ? ' is-selected' : ''}">
        <img class="recipe-art" src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}成品参考图" loading="lazy">
        <p>${recipe.kind === 'dish' ? 'SMALL DISH' : 'HOTPOT'} · ${recipe.minutes} MIN · ${escapeHTML(recipe.category)}</p>
        <h3>${escapeHTML(recipe.name)}</h3><p>${escapeHTML(recipe.description)}</p>
        <button class="button ${selected ? 'button-dark' : 'button-outline'}" type="button" data-add="${escapeHTML(recipe.id)}" aria-pressed="${selected}">${selected ? '已在今晚餐桌 · 点击移除' : '加入今晚 ＋'}</button></article>`;
    }
    function renderMenu() {
      $$('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
      const visible = all.filter(recipe => filter === 'all' || recipe.kind === filter);
      $('#recipeGrid').innerHTML = visible.map(recipeCard).join('');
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
      const count = state.cart.length;
      const dishCount = state.cart.filter(id => byId(id).kind === 'dish').length;
      $('#menuDraftCount').textContent = count;
      $('#draftBreakdown').textContent = `${dishCount} 菜 / ${count - dishCount} 锅`;
      $('#draftEmpty').hidden = count > 0;
      $('#draftList').innerHTML = state.cart.map((id, index) => {
        const recipe = byId(id);
        return `<li><span>${String(index + 1).padStart(2, '0')}</span><span><strong>${escapeHTML(recipe.name)}</strong><br><small>${recipe.kind === 'dish' ? '小菜' : '火锅'} · 约 ${recipe.minutes} 分钟</small></span><button class="icon-button" type="button" data-remove="${escapeHTML(id)}" aria-label="移除${escapeHTML(recipe.name)}">×</button></li>`;
      }).join('');
      $('#submitOrder').disabled = !count;
      $('#peopleValue').textContent = `${state.people} 人`;
      $('#peopleMinus').disabled = state.people <= 1;
      $('#peoplePlus').disabled = state.people >= 8;
      if ($('#orderNote').value !== state.note) $('#orderNote').value = state.note;
    }
    function changed(focusId) {
      renderMenu();
      renderDraft();
      renderShopping();
      persist();
      if (focusId) $(`[data-add="${focusId}"]`)?.focus();
    }

    function shoppingText(items = shoppingItems()) {
      const lines = [`H-fold 两个人的折叠小屋｜${state.people} 人采购小票`, `菜品：${state.cart.map(id => byId(id).name).join('、')}`, `份量：菜单 2 人基准 × ${amountText(state.people / 2)}`, ''];
      Object.entries(groups).forEach(([group, title]) => {
        const matches = items.filter(item => item.group === group);
        if (!matches.length) return;
        lines.push(`【${title}】`);
        matches.forEach(item => lines.push(`${state.checked.items[item.key] ? '☑' : '□'} ${item.name} ${item.amount == null ? '适量' : `${amountText(item.amount)} ${item.unit}`}`));
        lines.push('');
      });
      if (state.note.trim()) lines.push(`口味备注：${state.note.trim()}`);
      return lines.join('\n').trim();
    }
    function renderShopping() {
      const items = shoppingItems();
      const signature = JSON.stringify(items.map(item => [item.key, item.amount]));
      if (state.checked.signature !== signature) {
        state.checked = { signature, items: {} };
        $('#manualCopy').hidden = true;
        $('#shoppingCopyStatus').textContent = '';
      }
      const checkedCount = items.filter(item => state.checked.items[item.key]).length;
      $('#ingredientCount').textContent = `${items.length} 项待核对`;
      $('#shoppingProgressText').textContent = `勾选进度 ${checkedCount} / ${items.length}`;
      $('#ingredientPreview').textContent = items.length ? items.slice(0, 4).map(item => `${item.name} ${item.amount == null ? '适量' : `${amountText(item.amount)}${item.unit}`}`).join(' · ') + (items.length > 4 ? ' …' : '') : '还没有放入今晚的食材';
      $('#shoppingSummary').textContent = items.length ? `${state.cart.length} 项菜 · ${state.people} 人份 · 2 人基准 × ${amountText(state.people / 2)}` : '选菜后自动按人数换算并合并食材';
      $('#shoppingIntro').textContent = items.length ? `${state.cart.map(id => byId(id).name).join('、')}；同名同单位食材已合并，菜单按 2 人基准换算。` : '先选一道菜，食材抽屉才会有内容。';
      $('#shoppingDialogProgress').textContent = items.length ? `已备齐 ${checkedCount} / ${items.length} 项；改变菜品或人数会清空旧勾选。` : '';
      $('#shoppingList').innerHTML = Object.entries(groups).map(([group, title]) => {
        const matches = items.filter(item => item.group === group);
        if (!matches.length) return '';
        return `<section><h3>${title}</h3>${matches.map(item => `<label><input type="checkbox" data-ingredient="${escapeHTML(item.key)}" ${state.checked.items[item.key] ? 'checked' : ''}><span>${escapeHTML(item.name)}</span><strong>${item.amount == null ? '适量' : `${amountText(item.amount)} ${escapeHTML(item.unit)}`}</strong></label>`).join('')}</section>`;
      }).join('');
      $('#copyShopping').disabled = !items.length;
      if (!items.length) $('#manualCopy').hidden = true;
    }
    function copyShopping() {
      const items = shoppingItems();
      if (!items.length) return;
      const text = shoppingText(items);
      const manual = $('#manualCopy');
      const area = $('#manualCopyText');
      const fallback = () => {
        manual.hidden = false;
        area.value = text;
        area.focus();
        area.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
        if (copied) manual.hidden = true;
        $('#shoppingCopyStatus').textContent = copied ? '已复制采购清单。' : '自动复制未完成，请手动复制已选中的清单。';
      };
      if (!navigator.clipboard?.writeText) { fallback(); return; }
      navigator.clipboard.writeText(text).then(() => {
        manual.hidden = true;
        $('#shoppingCopyStatus').textContent = '已复制采购清单。';
      }).catch(fallback);
    }

    function mealsText(items) {
      return items.map(id => escapeHTML(byId(id).name)).join(' + ');
    }
    function orderCard(order) {
      const accepted = order.status === 'accepted';
      return `<article class="order-card"><p>${accepted ? 'COOKING · 厨房已接单' : 'ORDER IN · 等待接单'}</p><h3>${mealsText(order.items)}</h3>
        <p>${order.people} 人 · ${new Date(order.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} 打印</p>
        ${order.note ? `<p>口味备注：${escapeHTML(order.note)}</p>` : ''}
        <button class="button ${accepted ? 'button-coral' : 'button-dark'}" type="button" data-order-action="${accepted ? 'complete' : 'accept'}" data-order-id="${escapeHTML(order.id)}">${accepted ? '完成开饭 · 去评分' : '厨房接单 · 开始制作'}</button></article>`;
    }
    function reviewLine(record) {
      return `<article class="meal-line"><p><strong>${mealsText(record.items)}</strong></p><p>${record.people} 人 · ${record.rating ? `${'★'.repeat(record.rating)} ${record.rating} 分` : '待评分'}${record.photo ? ' · 有照片' : ''}</p>${record.reviewNote ? `<p>${escapeHTML(record.reviewNote)}</p>` : ''}<button class="button button-outline" type="button" data-review="${escapeHTML(record.id)}">${record.rating ? '编辑评价' : '评分 / 加照片'}</button></article>`;
    }
    function renderKitchen() {
      $('#kitchenOrderCount').textContent = state.orders.length;
      $('#navOrderCount').hidden = !state.orders.length;
      $('#navOrderCount').textContent = state.orders.length ? ` ${state.orders.length}` : '';
      $('#kitchenOrders').innerHTML = state.orders.length ? state.orders.map(orderCard).join('') : '<article><h3>小票台暂时空闲</h3><p>从今晚餐桌送入一张小票，厨房就能接单。</p><a href="#menu">去餐厅点菜</a></article>';
      const today = state.history.filter(record => record.date === localDate());
      $('#completedToday').innerHTML = today.length ? today.slice().reverse().map(reviewLine).join('') : '<article><p>今天还没有开饭记录。完成一张已接单的小票后，会出现在这里。</p></article>';
    }
    function placeOrder(event) {
      event.preventDefault();
      if (!state.cart.length) {
        $('#orderError').hidden = false;
        $('#orderError').textContent = '请先选至少一道菜。';
        return;
      }
      $('#orderError').hidden = true;
      state.orders.push({ id: uid('order'), items: [...state.cart], people: state.people, note: state.note.trim(), status: 'pending', createdAt: new Date().toISOString(), acceptedAt: null });
      persist();
      renderKitchen();
      showToast('小票已送进厨房，请接单后开始制作。');
      $('#kitchen').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
    function completeOrder(id) {
      const order = state.orders.find(item => item.id === id && item.status === 'accepted');
      if (!order) return;
      const now = new Date();
      const record = { id: uid('meal'), date: localDate(now), completedAt: now.toISOString(), items: [...order.items], people: order.people, note: order.note, rating: 0, reviewNote: '', photo: null };
      state.orders = state.orders.filter(item => item.id !== id);
      state.history = [...state.history, record].slice(-150);
      calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      selectedDate = record.date;
      persist();
      renderKitchen();
      renderCalendar();
      $$('[data-review]').find(button => button.dataset.review === record.id)?.focus({ preventScroll: true });
      openReview(record.id);
    }

    function renderRating() {
      $$('#ratingButtons button').forEach(button => {
        button.classList.toggle('is-selected', Number(button.dataset.rating) <= pendingRating);
        button.setAttribute('aria-pressed', String(Number(button.dataset.rating) === pendingRating));
      });
    }
    function openReview(id) {
      const record = state.history.find(item => item.id === id);
      if (!record) return;
      activeReviewId = id;
      pendingRating = record.rating;
      pendingPhoto = record.photo;
      photoToken += 1;
      $('#mealDialogContent').innerHTML = `<form id="reviewForm" novalidate"><p class="section-code">A REAL MEAL AT HOME</p><h2 id="mealDialogTitle">这一餐，味道如何？</h2>
        <p>${mealsText(record.items)} · ${record.people} 人</p><div id="ratingButtons" role="group" aria-label="为这一餐评分">${[1, 2, 3, 4, 5].map(value => `<button class="button button-outline" type="button" data-rating="${value}" aria-label="${value} 分" aria-pressed="false">${value} ★</button>`).join('')}</div>
        <label for="reviewNote">饭桌小记<textarea id="reviewNote" rows="3" maxlength="160" placeholder="今天的味道、心情，或下次想改的地方">${escapeHTML(record.reviewNote)}</textarea></label>
        <label for="mealPhoto">餐食照片（选填，只在这台设备处理与保存）</label><input id="mealPhoto" type="file" accept="image/jpeg,image/png,image/webp"><p id="photoStatus" role="status">JPEG、PNG 或 WebP，保存前会压缩成长边不超过 1000 像素。</p><div id="photoPreview">${pendingPhoto ? `<img src="${escapeHTML(pendingPhoto)}" alt="本机保存的餐食照片" width="320">` : ''}</div>
        <p class="form-error" id="reviewError" role="alert" hidden></p><button class="button button-coral" type="submit">保存评分与饭桌小记</button></form>`;
      renderRating();
      openDialog($('#mealDialog'));
    }
    function resizePhoto(file) {
      return new Promise((resolve, reject) => {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { reject(new Error('请选择 JPEG、PNG 或 WebP 图片。')); return; }
        if (file.size > 20 * 1024 * 1024) { reject(new Error('照片超过 20MB，请换一张小一些的。')); return; }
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
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          };
          image.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }
    function saveReview(event) {
      event.preventDefault();
      const record = state.history.find(item => item.id === activeReviewId);
      if (!record) return;
      if (!pendingRating) {
        $('#reviewError').hidden = false;
        $('#reviewError').textContent = '请先选择 1—5 分，再保存这一餐。';
        $('#ratingButtons button')?.focus();
        return;
      }
      record.rating = pendingRating;
      record.reviewNote = $('#reviewNote').value.trim().slice(0, 160);
      record.photo = pendingPhoto;
      if (!persist()) return;
      closeDialog($('#mealDialog'));
      renderKitchen();
      renderCalendar();
      if ($('#dayDialog').open) renderDay(selectedDate);
      showToast('评分、小记和照片已保存在这台设备。');
    }

    function renderDay(date) {
      const records = state.history.filter(record => record.date === date);
      $('#dayDialogTitle').textContent = `${displayDate(date)} · ${records.length} 次开饭`;
      $('#dayMeals').innerHTML = records.length ? records.slice().reverse().map(reviewLine).join('') : '<p>这一天还没有饭食记录。</p>';
    }
    function renderCalendar() {
      const year = calendarCursor.getFullYear();
      const month = calendarCursor.getMonth();
      const title = `${year} 年 ${month + 1} 月`;
      $('#calendarTitle').textContent = title;
      $('#summaryMonth').textContent = title;
      const leading = (new Date(year, month, 1).getDay() + 6) % 7;
      const days = new Date(year, month + 1, 0).getDate();
      const cells = Array.from({ length: leading }, () => '<span class="calendar-blank" aria-hidden="true"></span>');
      for (let day = 1; day <= days; day += 1) {
        const date = localDate(new Date(year, month, day));
        const count = state.history.filter(record => record.date === date).length;
        cells.push(`<button class="${count ? 'has-meals' : ''}${date === selectedDate ? ' is-selected' : ''}" type="button" data-date="${date}" data-has-meals="${Boolean(count)}" aria-pressed="${date === selectedDate}" aria-label="${displayDate(date)}${count ? `，${count} 次开饭` : '，无开饭记录'}"><span>${day}</span>${count ? `<small>${count}餐</small>` : ''}</button>`);
      }
      $('#calendarGrid').innerHTML = cells.join('');
      const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
      const records = state.history.filter(record => record.date.startsWith(prefix));
      const eaten = unique(records.flatMap(record => record.items));
      const ratings = records.map(record => record.rating).filter(Boolean);
      $('#summaryMeals').innerHTML = `${records.length}<small>餐</small>`;
      $('#summaryRecipes').innerHTML = `${eaten.length}<small>款</small>`;
      $('#summaryStars').textContent = ratings.length ? `${(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)} ★` : '—';
      const counts = new Map();
      records.flatMap(record => record.items).forEach(id => counts.set(id, (counts.get(id) || 0) + 1));
      const favorite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
      $('#summaryNote').textContent = records.length ? `本月最常做：${byId(favorite[0]).name}（${favorite[1]} 次）${ratings.length ? `；已有 ${ratings.length} 餐评分。` : '；等待第一张评分。'}` : '小屋还等着第一张真实饭票。';
      $('#mealTimeline').innerHTML = state.history.length ? state.history.slice(-12).reverse().map(record => `<article class="meal-card">${record.photo ? `<img src="${escapeHTML(record.photo)}" alt="${displayDate(record.date)}的餐食照片" loading="lazy">` : ''}<p>${displayDate(record.date)} · ${record.people} 人</p><h3>${mealsText(record.items)}</h3><p>${record.rating ? `${'★'.repeat(record.rating)} ${record.rating} 分` : '待评分'}${record.reviewNote ? ` · ${escapeHTML(record.reviewNote)}` : ''}</p><button class="button button-outline" type="button" data-review="${escapeHTML(record.id)}">${record.rating ? '查看 / 编辑评价' : '评分 / 加照片'}</button></article>`).join('') : '<p>陈列架空着。第一餐完成后，菜单、评分与照片会在这里留下。</p>';
    }
    function changeMonth(offset) {
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + offset, 1);
      selectedDate = localDate(calendarCursor);
      renderCalendar();
    }

    document.addEventListener('click', event => {
      const close = event.target.closest('[data-close]');
      if (close) { closeDialog(document.getElementById(close.dataset.close)); return; }
      const shopping = event.target.closest('[data-open-shopping]');
      if (shopping) { renderShopping(); persist(); openDialog($('#shoppingDialog')); return; }
      const swap = event.target.closest('[data-swap-kind]');
      if (swap) { swapLucky(swap.dataset.swapKind, Number(swap.dataset.swapIndex)); return; }
      const filterButton = event.target.closest('[data-filter]');
      if (filterButton) { filter = filterButton.dataset.filter; renderMenu(); return; }
      const add = event.target.closest('[data-add]');
      if (add) {
        const id = add.dataset.add;
        state.cart = state.cart.includes(id) ? state.cart.filter(item => item !== id) : [...state.cart, id];
        changed(id);
        return;
      }
      const remove = event.target.closest('[data-remove]');
      if (remove) {
        state.cart = state.cart.filter(id => id !== remove.dataset.remove);
        changed();
        ($('[data-remove]') || $('#orderNote')).focus();
        return;
      }
      const action = event.target.closest('[data-order-action]');
      if (action) {
        const order = state.orders.find(item => item.id === action.dataset.orderId);
        if (action.dataset.orderAction === 'accept' && order?.status === 'pending') {
          order.status = 'accepted';
          order.acceptedAt = new Date().toISOString();
          persist();
          renderKitchen();
          $(`[data-order-action="complete"][data-order-id="${order.id}"]`)?.focus();
          showToast('厨房已接单，做完后点击完成开饭。');
        } else if (action.dataset.orderAction === 'complete') completeOrder(action.dataset.orderId);
        return;
      }
      const date = event.target.closest('[data-date]');
      if (date) {
        selectedDate = date.dataset.date;
        renderCalendar();
        $$('[data-date]').find(button => button.dataset.date === selectedDate)?.focus();
        renderDay(selectedDate);
        openDialog($('#dayDialog'));
        return;
      }
      const review = event.target.closest('[data-review]');
      if (review) openReview(review.dataset.review);
      const rating = event.target.closest('[data-rating]');
      if (rating) { pendingRating = Number(rating.dataset.rating); renderRating(); }
    });

    document.addEventListener('submit', event => {
      if (event.target.id === 'reviewForm') saveReview(event);
    });
    document.addEventListener('change', event => {
      if (event.target.matches('[data-ingredient]')) {
        const key = event.target.dataset.ingredient;
        state.checked.items[key] = event.target.checked;
        persist();
        renderShopping();
        ingredientButton(key)?.focus();
      }
    });
    document.addEventListener('change', async event => {
      if (event.target.id !== 'mealPhoto') return;
      const file = event.target.files[0];
      if (!file) return;
      const token = ++photoToken;
      $('#photoStatus').textContent = '正在本机压缩照片…';
      try {
        const photo = await resizePhoto(file);
        if (token !== photoToken) return;
        pendingPhoto = photo;
        $('#photoPreview').innerHTML = `<img src="${escapeHTML(photo)}" alt="准备保存的餐食照片预览" width="320">`;
        $('#photoStatus').textContent = '照片已压缩，保存评价后写入本机。';
      } catch (reason) {
        if (token !== photoToken) return;
        pendingPhoto = null;
        $('#photoPreview').innerHTML = '';
        $('#photoStatus').textContent = reason.message;
        showToast(reason.message);
      }
    });

    $('#drawButton').addEventListener('click', drawLucky);
    $('#emptyDrawButton').addEventListener('click', drawLucky);
    $('#redrawButton').addEventListener('click', drawLucky);
    $('#addLuckyButton').addEventListener('click', () => {
      if (!state.lucky || drawing) return;
      const before = state.cart.length;
      state.cart = unique([...state.cart, ...state.lucky.dishes, state.lucky.hotpot]);
      changed();
      showToast(state.cart.length > before ? '2 菜 1 锅已加入今晚，重复菜品自动去除。' : '这一组已经在今晚餐桌上了。');
      $('#tonight').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    });
    $('#toggleHouse').addEventListener('click', () => { state.houseOpen = !state.houseOpen; persist(); renderHouse(); });
    $('#peopleMinus').addEventListener('click', () => { state.people = Math.max(1, state.people - 1); changed(); });
    $('#peoplePlus').addEventListener('click', () => { state.people = Math.min(8, state.people + 1); changed(); });
    $('#orderNote').addEventListener('input', event => { state.note = event.target.value; persist(); });
    $('#orderForm').addEventListener('submit', placeOrder);
    $('#copyShopping').addEventListener('click', copyShopping);
    $('#previousMonth').addEventListener('click', () => changeMonth(-1));
    $('#nextMonth').addEventListener('click', () => changeMonth(1));
    $('#currentMonth').addEventListener('click', () => {
      const now = new Date();
      calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      selectedDate = localDate(now);
      renderCalendar();
    });
    $$('dialog').forEach(dialog => {
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDialog(dialog);
      });
      dialog.addEventListener('close', () => {
        if (dialog.id === 'mealDialog') {
          activeReviewId = null;
          pendingPhoto = null;
          pendingRating = 0;
          photoToken += 1;
        }
        const previous = dialogFocus.get(dialog.id);
        if (previous?.isConnected && !previous.closest('dialog:not([open])')) previous.focus({ preventScroll: true });
        dialogFocus.delete(dialog.id);
      });
    });

    renderHouse();
    renderLucky();
    renderMenu();
    renderDraft();
    renderShopping();
    renderKitchen();
    renderCalendar();
    persist();
  }

  if (Array.isArray(window.HOME_RECIPES) && window.HOME_RECIPES.length) start();
  else {
    const script = document.createElement('script');
    script.src = '../shared/menu-data.js';
    script.onload = start;
    script.onerror = () => {
      $('#luckyStatus').textContent = '菜单加载失败，请确认 shared/menu-data.js 存在后刷新。';
      $('#recipeGrid').textContent = '菜单加载失败，请检查本地文件后刷新。';
    };
    document.head.appendChild(script);
  }
})();
