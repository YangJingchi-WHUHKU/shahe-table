(() => {
  'use strict';
  const STORAGE_KEY = 'home-custom-dishes:v1';
  const byId = id => document.getElementById(id);
  const clean = (value, max) => {
    const text = String(value ?? '').trim().replace(/\s+/g, ' ');
    if (!text || text.length > max || /[\u0000-\u001f\u007f<>]/.test(text)) throw new Error('请填写有效文字，不要使用空白或尖括号。');
    return text;
  };
  const normalizeName = value => String(value ?? '').trim().replace(/\s+/g, '').toLocaleLowerCase();
  const uniqueId = () => `custom-${typeof window.crypto?.randomUUID === 'function' ? window.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;

  function ingredientGroup(name) {
    if (/鸡|鸭|猪|牛|羊|鱼|虾|蟹|蛋|奶|豆腐|肉|丸|火腿|腊肠/.test(name)) return 'protein';
    if (/米|饭|面|粉|馒头|饼|面包|饺子/.test(name)) return 'staple';
    if (/菜|菇|菌|葱|姜|蒜|洋葱|土豆|番茄|西红柿|茄子|黄瓜|胡萝卜|南瓜|玉米|莲藕|藕|西兰花|辣椒|青椒|红椒|萝卜|菠菜|莴笋|莴苣|韭菜|豆芽|海带|木耳|酸菜|生菜|油麦|芹菜|茼蒿|芥蓝|芦笋|空心菜|香菜|水果|苹果|梨|桃|橙|柚|柠檬|香蕉|草莓|西瓜|哈密瓜/.test(name)) return 'vegetable';
    return 'pantry';
  }

  function ingredient(input) {
    if (input && typeof input === 'object' && !Array.isArray(input)) {
      const name = clean(input.name, 80);
      const amount = input.amount ?? input.baseAmount;
      if (amount !== null && (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 || amount > 1000000)) throw new Error('食材数量需要是大于 0 的有效数字。');
      const unit = clean(input.unit || (amount === null ? '适量' : '份'), 20);
      const group = ['vegetable', 'protein', 'staple', 'pantry'].includes(input.group) ? input.group : ingredientGroup(name);
      return { name, amount, baseAmount: amount, unit, group, category: group };
    }
    const source = clean(input, 120);
    let name = source;
    let amount = null;
    let unit = '适量';
    const parts = source.split(/\s+/);
    const index = parts.findIndex(part => /\d/.test(part));
    if (index >= 0) {
      const value = parts[index].match(/\d+(?:\.\d+)?/)?.[0];
      if (value) {
        amount = Number(value);
        const attached = parts[index].slice(value.length);
        if (!attached && parts[index + 1] && /^[A-Za-z\u4e00-\u9fff]{1,5}$/.test(parts[index + 1])) {
          unit = parts[index + 1];
          parts.splice(index + 1, 1);
        } else if (attached) {
          unit = attached;
        }
        parts.splice(index, 1);
        name = parts.join(' ').trim();
      }
    } else if (/^半[^\s]+/.test(source)) {
      amount = 0.5;
      unit = source.charAt(1);
      name = source.slice(2).trim();
    }
    name = clean(name, 80);
    if (amount !== null && (!Number.isFinite(amount) || amount <= 0 || amount > 1000000)) throw new Error('食材数量需要是大于 0 的有效数字。');
    if (unit.length > 20) throw new Error('食材的单位太长，换简短一点，例如克、个或毫升。');
    return { name, amount, baseAmount: amount, unit, group: ingredientGroup(name), category: ingredientGroup(name) };
  }

  function normalizeRecipe(raw) {
    if (!raw || typeof raw !== 'object' || !/^custom-[A-Za-z0-9-]{1,74}$/.test(raw.id || '')) return null;
    try {
      return {
        id: clean(raw.id, 80), name: clean(raw.name, 80), kind: 'dish',
        category: '自定义菜', categoryName: '自定义菜',
        minutes: Number.isInteger(Number(raw.minutes)) && Number(raw.minutes) >= 1 && Number(raw.minutes) <= 480 ? Number(raw.minutes) : 30,
        description: raw.description ? clean(raw.description, 500) : '自己加的一道菜',
        image: null, aliases: [], tags: ['custom'],
        ingredients: Array.isArray(raw.ingredients) ? raw.ingredients.slice(0, 50).map(ingredient) : [],
        words: [clean(raw.name, 80), '自定义菜', 'custom'],
        custom: true
      };
    } catch (error) {
      return null;
    }
  }

  function register(recipe) {
    window.HOME_RECIPES = Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : [];
    if (!window.HOME_RECIPES.some(item => item.id === recipe.id)) window.HOME_RECIPES.push(recipe);
    window.HOME_DISHES = Array.isArray(window.HOME_DISHES) ? window.HOME_DISHES : [];
    if (!window.HOME_DISHES.some(item => item.id === recipe.id)) window.HOME_DISHES.push(recipe);
    if (window.HOME_RECIPE_BY_ID instanceof Map) window.HOME_RECIPE_BY_ID.set(recipe.id, recipe);
    else window.HOME_RECIPE_BY_ID = new Map(window.HOME_RECIPES.map(item => [item.id, item]));
    window.HOME_FILTERS = Array.isArray(window.HOME_FILTERS) ? window.HOME_FILTERS : [];
    if (!window.HOME_FILTERS.some(filter => filter.id === 'custom')) window.HOME_FILTERS.push({ id: 'custom', label: '自己加的菜', tag: 'custom' });
  }

  const api = {
    load() {
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (error) { saved = []; }
      if (!Array.isArray(saved)) saved = [];
      const recipes = saved.map(normalizeRecipe).filter(Boolean);
      recipes.forEach(register);
      return recipes;
    },
    add(input) {
      const name = clean(input.name, 80);
      const existing = window.HOME_RECIPES.find(recipe => normalizeName(recipe.name) === normalizeName(name));
      if (existing) return { duplicate: true, recipe: existing };
      const description = String(input.description ?? '').trim();
      if (description.length > 500 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/.test(description)) throw new Error('做法或备注请少于 500 字，不要使用尖括号。');
      const minutes = Number(input.minutes || 30);
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 480) throw new Error('做菜时间请填 1 到 480 分钟。');
      const lines = String(input.ingredients ?? '').split(/[\n；;]+/).map(line => line.trim()).filter(Boolean);
      if (lines.length > 50) throw new Error('一道自定义菜最多填写 50 种食材。');
      const ingredients = lines.map(ingredient);
      if (!ingredients.length) ingredients.push({ name: '食材（请自行补充）', amount: null, baseAmount: null, unit: '适量', group: 'pantry', category: 'pantry' });
      const recipe = { id: uniqueId(), name, kind: 'dish', category: '自定义菜', categoryName: '自定义菜', minutes, description: description || '自己加的一道菜', image: null, aliases: [], tags: ['custom'], ingredients, words: [name, '自定义菜', 'custom', ...ingredients.map(item => item.name)], custom: true };
      const saved = this.load();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved, recipe])); }
      catch (error) { throw new Error('这道菜未能保存。请检查浏览器是否允许本地存储后重试。', { cause: error }); }
      register(recipe);
      return { duplicate: false, recipe };
    }
  };

  function createDialog(theme) {
    const dialog = document.createElement('dialog');
    dialog.id = 'custom-dish-dialog';
    dialog.className = `${theme === 'journal' ? 'journal-dialog' : 'app-dialog'} custom-dish-dialog`;
    dialog.setAttribute('aria-labelledby', 'custom-dish-title');
    dialog.innerHTML = `<div class="dialog-inner dialog-surface">
      <form id="custom-dish-form" class="custom-dish-form" novalidate>
        <div class="custom-dish-heading"><p class="blue-pencil">HANDWRITTEN MENU</p><h2 id="custom-dish-title">自己加一道菜</h2><p>写一道就好，不需要填满所有项目。</p></div>
        <label class="custom-field">菜名 <span class="required">必填</span><input id="custom-dish-name" name="name" required maxlength="80" autocomplete="off" placeholder="比如：新疆羊肉串、外婆蒸南瓜"></label>
        <label class="custom-field">大约几分钟 <span class="optional">选填</span><input id="custom-dish-minutes" name="minutes" type="number" value="30" min="1" max="480" step="1" required inputmode="numeric"></label>
        <label class="custom-field custom-wide">食材 <span class="optional">选填，按 2 人份</span><textarea id="custom-dish-ingredients" name="ingredients" rows="4" maxlength="2400" placeholder="鸡胸肉 300克&#10;香菇 150克&#10;食用油 15毫升"></textarea><small>一行一种，保留空格即可；不写数量会显示为适量。</small></label>
        <label class="custom-field custom-wide">做法或备注 <span class="optional">选填</span><textarea id="custom-dish-description" name="description" rows="3" maxlength="500" placeholder="比如：先腌15分钟，再煎熟就好"></textarea></label>
        <label class="custom-select custom-wide"><input id="custom-dish-select" name="selectDraft" type="checkbox" checked>同时加入今晚的菜单</label>
        <p id="custom-dish-error" class="custom-dish-error custom-wide" role="alert" hidden></p>
        <div class="custom-actions custom-wide"><button class="custom-dish-submit" id="custom-dish-submit" type="submit">保存这道菜</button><button class="custom-dish-cancel dialog-close" type="button" data-custom-close>先不加</button></div>
      </form>
    </div>`;
    document.body.append(dialog);
    return dialog;
  }

  function connect(theme, onAdded) {
    const dialog = byId('custom-dish-dialog') || createDialog(theme);
    const form = byId('custom-dish-form');
    const error = byId('custom-dish-error');
    document.querySelectorAll('[data-custom-dish-open]').forEach(button => {
      button.type = 'button';
      button.addEventListener('click', () => {
        error.hidden = true;
        if (!dialog.open) dialog.showModal();
        window.setTimeout(() => byId('custom-dish-name').focus({ preventScroll: true }), 0);
      });
    });
    dialog.querySelectorAll('[data-custom-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
    form.addEventListener('submit', event => {
      event.preventDefault();
      error.hidden = true;
      try {
        const result = api.add({
          name: byId('custom-dish-name').value,
          minutes: byId('custom-dish-minutes').value,
          ingredients: byId('custom-dish-ingredients').value,
          description: byId('custom-dish-description').value
        });
        onAdded(result, byId('custom-dish-select').checked);
        form.reset();
        byId('custom-dish-minutes').value = 30;
        byId('custom-dish-select').checked = true;
        dialog.close();
      } catch (exception) {
        error.textContent = exception.message;
        error.hidden = false;
      }
    });
  }

  window.CustomDishes = Object.freeze({ load: api.load.bind(api), add: api.add.bind(api), connect });
  api.load();
})();
