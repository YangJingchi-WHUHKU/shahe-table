(() => {
  'use strict';

  const STORAGE_KEY = 'hachi-cream-home:version-a:v2';
  const LEGACY_STORAGE_KEY = 'hachi-cream-home:version-a:v1';
  const CATEGORIES = [
    { id: 'vegetable', label: '蔬菜 · 水果 · 菌菇' },
    { id: 'protein', label: '肉禽 · 水产 · 蛋豆' },
    { id: 'staple', label: '米面 · 乳品' },
    { id: 'pantry', label: '粮油 · 调味' }
  ];
  const food = (name, baseQuantity, unit, category) => ({ name, baseQuantity, unit, category });
  const optional = (name, category = 'pantry') => food(name, null, '', category);
  const LEGACY_RECIPES = [
    { id: 'tomato-beef', art: 'beef', name: '番茄炖牛腩', category: 'home', categoryName: '家常味道', minutes: 45, description: '番茄慢慢炖成浓汤，牛腩软一点，今天就可以慢一点。', seal: 'SLOW & WARM', ingredients: [food('牛腩', 400, '克', 'protein'), food('番茄', 400, '克', 'vegetable'), food('土豆', 200, '克', 'vegetable'), food('洋葱', 100, '克', 'vegetable'), food('姜', 8, '克', 'vegetable'), food('生抽', 15, '毫升', 'pantry'), food('料酒', 15, '毫升', 'pantry'), optional('盐'), optional('冰糖')] },
    { id: 'cream-chicken', art: 'chicken', name: '小八奶油炖鸡', category: 'home', categoryName: '家常味道', minutes: 30, description: '鸡肉、蘑菇和淡淡奶香，盛进碗里就是温柔的一餐。', seal: 'HACHI’S PICK', ingredients: [food('鸡腿肉', 300, '克', 'protein'), food('口蘑', 150, '克', 'vegetable'), food('洋葱', 120, '克', 'vegetable'), food('淡奶油', 120, '毫升', 'staple'), food('面粉', 10, '克', 'staple'), optional('盐'), optional('黑胡椒')] },
    { id: 'pepper-potato', art: 'potato', name: '青椒土豆丝', category: 'quick', categoryName: '快手小菜', minutes: 15, description: '脆脆的土豆丝，配一点青椒的清香，简单也很下饭。', seal: 'CRISP & LIGHT', ingredients: [food('土豆', 300, '克', 'vegetable'), food('青椒', 100, '克', 'vegetable'), food('蒜', 8, '克', 'vegetable'), food('食用油', 10, '毫升', 'pantry'), optional('盐'), optional('香醋')] },
    { id: 'garlic-broccoli', art: 'broccoli', name: '蒜香西兰花', category: 'quick', categoryName: '快手小菜', minutes: 12, description: '蒜香轻轻爆开，绿色的小花球爽口又明亮。', seal: 'LITTLE GREEN', ingredients: [food('西兰花', 400, '克', 'vegetable'), food('蒜', 12, '克', 'vegetable'), food('食用油', 10, '毫升', 'pantry'), optional('盐')] },
    { id: 'melon-ribs-soup', art: 'soup', name: '冬瓜玉米排骨汤', category: 'soup', categoryName: '暖暖汤锅', minutes: 50, description: '冬瓜清清爽爽，玉米带一点甜，给今晚添一碗热汤。', seal: 'A WARM BOWL', ingredients: [food('猪肋排', 400, '克', 'protein'), food('冬瓜', 400, '克', 'vegetable'), food('玉米', 1, '根', 'vegetable'), food('姜', 8, '克', 'vegetable'), food('料酒', 15, '毫升', 'pantry'), optional('盐')] },
    { id: 'tofu-tomato-soup', art: 'tofu', name: '番茄豆腐菌菇汤', category: 'soup', categoryName: '暖暖汤锅', minutes: 20, description: '豆腐软软的，菌菇鲜鲜的，是很快能端上桌的暖意。', seal: 'SOFT & FRESH', ingredients: [food('番茄', 200, '克', 'vegetable'), food('嫩豆腐', 300, '克', 'protein'), food('金针菇', 150, '克', 'vegetable'), food('鸡蛋', 1, '枚', 'protein'), optional('盐'), optional('香油')] },
    { id: 'shrimp-egg', art: 'shrimp', name: '虾仁滑蛋', category: 'quick', categoryName: '快手小菜', minutes: 18, description: '滑蛋嫩嫩地裹住虾仁，火候刚刚好，就可以开饭。', seal: 'SILKY & SOFT', ingredients: [food('虾仁', 200, '克', 'protein'), food('鸡蛋', 3, '枚', 'protein'), food('牛奶', 30, '毫升', 'staple'), optional('盐'), optional('黑胡椒')] },
    { id: 'teriyaki-rice', art: 'rice', name: '照烧鸡腿饭', category: 'home', categoryName: '家常味道', minutes: 30, description: '亮亮的照烧汁盖在鸡腿上，白米饭已经准备好啦。', seal: 'RICE & SMILE', ingredients: [food('鸡腿肉', 350, '克', 'protein'), food('大米', 200, '克', 'staple'), food('西兰花', 100, '克', 'vegetable'), food('姜', 5, '克', 'vegetable'), food('生抽', 20, '毫升', 'pantry'), food('料酒', 15, '毫升', 'pantry'), food('蜂蜜', 15, '克', 'pantry'), optional('盐')] },
    { id: 'peach-yogurt', art: 'yogurt', name: '蜜桃酸奶碗', category: 'sweet', categoryName: '甜一点点', minutes: 8, description: '新鲜蜜桃配酸奶，给这顿饭加一勺粉粉的收尾。', seal: 'PEACHY DAY', ingredients: [food('蜜桃', 2, '个', 'vegetable'), food('无糖酸奶', 300, '克', 'staple'), food('燕麦', 30, '克', 'staple'), food('蜂蜜', 10, '克', 'pantry'), optional('每日坚果')] },
    { id: 'sweet-dumpling', art: 'dessert', name: '桂花酒酿小圆子', category: 'sweet', categoryName: '甜一点点', minutes: 20, description: '糯糯的小圆子，点缀一点桂花香，热热地吃刚好。', seal: 'SWEET ENDING', ingredients: [food('小圆子', 250, '克', 'staple'), food('酒酿', 150, '克', 'staple'), food('冰糖', 20, '克', 'pantry'), food('枸杞', 5, '克', 'vegetable'), optional('干桂花')] }
  ];

  const SHARED_RECIPES = (Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : []).map(recipe => ({
    ...recipe,
    categoryName: recipe.categoryName || (recipe.kind === 'hotpot' ? '一起涮锅' : recipe.category),
    seal: recipe.seal || (recipe.kind === 'hotpot' ? 'ONE WARM POT' : 'HOME KITCHEN'),
    ingredients: recipe.ingredients.map(ingredient => food(ingredient.name, ingredient.amount, ingredient.unit, ingredient.group))
  }));
  const DISHES = SHARED_RECIPES.filter(recipe => recipe.kind === 'dish' && !isSoupDish(recipe));
  const HOTPOTS = SHARED_RECIPES.filter(recipe => recipe.kind === 'hotpot');
  const RECIPES = [...SHARED_RECIPES, ...LEGACY_RECIPES];
  const RECIPE_BY_ID = new Map(RECIPES.map(recipe => [recipe.id, recipe]));

  function acceptCustomRecipe(recipe) {
    if (RECIPE_BY_ID.has(recipe.id)) return;
    const dish = {
      ...recipe,
      seal: recipe.categoryName,
      ingredients: recipe.ingredients.map(ingredient => food(ingredient.name, ingredient.amount, ingredient.amount === null ? '' : ingredient.unit, ingredient.group))
    };
    SHARED_RECIPES.push(dish);
    DISHES.push(dish);
    RECIPES.push(dish);
    RECIPE_BY_ID.set(dish.id, dish);
    VALID_RECIPE_IDS.add(dish.id);
  }
  const CURRENT_PHOTO_ALTS = {
    sukiyaki: '寿喜锅用餐场景：火锅、蔬菜、菌菇和肉片的参考实拍',
    'coconut-chicken': '椰子鸡火锅用餐场景：火锅与新鲜蔬菜的参考实拍',
    'spicy-hotpot': '麻辣火锅用餐场景：火锅、蔬菜、菌菇和肉片的参考实拍',
    'army-stew': '韩式部队锅实拍：拉面、午餐肉、年糕与蔬菜',
    'tom-yum-pot': '冬阴功海鲜锅实拍：鲜虾、香茅与柠檬'
  };
  const MENU_PAGE_SIZE = 12;
  const BASE_FILTERS = [
    { id: 'all', label: '全部餐品', kind: 'all' },
    { id: 'dish', label: '家常小菜', kind: 'dish' },
    { id: 'hotpot', label: '围炉火锅', kind: 'hotpot' }
  ];
  const TAG_LABELS = {
    quick: '快手小菜', meat: '肉香菜肴', vegetable: '清爽素菜', 'egg-tofu': '蛋与豆腐',
    seafood: '鱼虾海鲜', staple: '米饭面食', regional: '地方风味', spicy: '香辣风味'
  };
  const CATALOG_FILTERS = buildCatalogFilters();

  const FORTUNES = ['随机选择已生成，可换一批或加入菜单。'];
  const DEFAULT_STATE = { draft: [], people: 2, note: '', orders: [], meals: [], shopping: { signature: '', checked: [] } };
  const VALID_RECIPE_IDS = new Set(RECIPES.map(recipe => recipe.id));
  const RATING_TEXT = ['点一颗小星星，留下今天的心情', '这一餐有点遗憾', '普普通通的一餐', '吃得挺开心', '很喜欢这一餐', '下次还想再吃'];
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let state = loadState();
  let currentCategory = 'all';
  let currentSearch = '';
  let currentMenuPage = 1;
  let showAllRecipes = false;
  let randomPicks = [];
  let randomMode = 'dishes';
  let randomMessage = '';
  let randomFortune = '';
  let randomToken = 0;
  let isDrawing = false;
  let calendarCursor = startOfMonth(new Date());
  let selectedDate = null;
  let ratingMealId = null;
  let ratingValue = 0;
  let ratingPhoto = null;
  let toastTimer = null;
  let storageWarned = false;
  let lastAddedDishId = null;
  let successTimer = null;
  let feastTimer = null;
  let pendingFeastMealId = null;
  const dialogTriggers = new WeakMap();

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>'"]/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[character]);
  }

  function icon(name, extraClass = '') {
    return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  function clampPeople(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(1, Math.min(8, Math.round(number))) : 2;
  }

  function loadState() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY) || 'null');
    } catch (error) {
      console.warn('小八的小票暂时无法读取，已使用空白状态。', error);
      return structuredClone(DEFAULT_STATE);
    }
    if (!saved || typeof saved !== 'object') return structuredClone(DEFAULT_STATE);
    const shopping = saved.shopping && typeof saved.shopping === 'object' && !Array.isArray(saved.shopping) ? saved.shopping : {};
    return {
      draft: Array.isArray(saved.draft) ? [...new Set(saved.draft.filter(id => VALID_RECIPE_IDS.has(id)))] : [],
      people: clampPeople(saved.people),
      note: typeof saved.note === 'string' ? saved.note.slice(0, 160) : '',
      orders: Array.isArray(saved.orders) ? saved.orders.filter(order => order && typeof order.id === 'string' && Array.isArray(order.dishes) && ['new', 'accepted', 'done'].includes(order.status)) : [],
      meals: Array.isArray(saved.meals) ? saved.meals.filter(meal => meal && typeof meal.id === 'string' && Array.isArray(meal.dishes) && meal.completedAt) : [],
      shopping: {
        signature: typeof shopping.signature === 'string' ? shopping.signature : '',
        checked: Array.isArray(shopping.checked) ? [...new Set(shopping.checked.filter(key => typeof key === 'string'))].slice(0, 200) : []
      }
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('小八的小票暂时无法保存。', error);
      if (!storageWarned) {
        showToast('浏览器保存空间不足或不可用，这次操作暂未可靠保存');
        storageWarned = true;
      }
      return false;
    }
  }

  function getDish(id) {
    return RECIPE_BY_ID.get(id);
  }

  function formatDateTime(value, includeYear = false) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '时间未知';
    return new Intl.DateTimeFormat('zh-CN', {
      ...(includeYear ? { year: 'numeric' } : {}),
      month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
    }).format(date);
  }

  function formatShortDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '日期待记录';
    return new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(date);
  }

  function dateKey(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '时间未知';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function startOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  const DISH_PHOTOS = {
    'tomato-beef': ['tomato-beef.webp', '炖牛肉与蔬菜实拍'],
    'cream-chicken': ['cream-chicken.webp', '鸡肉口蘑奶油酱实拍'],
    'pepper-potato': ['potato-shreds.webp', '酸辣土豆丝与凉菜实拍'],
    'garlic-broccoli': ['broccoli.webp', '西兰花与蒜末食材实拍'],
    'melon-ribs-soup': ['corn-rib-soup.webp', '甜玉米食材实拍'],
    'tofu-tomato-soup': ['tofu-tomato-soup.webp', '豆腐菌菇汤实拍'],
    'shrimp-egg': ['garlic-shrimp.webp', '煎虾实拍'],
    'teriyaki-rice': ['teriyaki-chicken-rice.webp', '照烧鸡腿与米饭实拍'],
    'peach-yogurt': ['peach-yogurt.webp', '新鲜蜜桃食材实拍'],
    'sweet-dumpling': ['sweet-dumpling.webp', '酒酿小圆子实拍']
  };

  function normalizedText(value) {
    return String(value ?? '').trim().toLocaleLowerCase('zh-CN');
  }

  function isSoupDish(recipe) {
    const labels = [recipe.category, recipe.categoryName, ...(Array.isArray(recipe.tags) ? recipe.tags : [])].map(normalizedText);
    return labels.some(label => ['soup', 'soups', '汤', '汤品', '汤菜', '暖汤', '暖汤粥'].includes(label));
  }

  function buildCatalogFilters() {
    const source = window.HOME_FILTERS;
    const sourceEntries = Array.isArray(source)
      ? source
      : Array.isArray(source?.filters)
        ? source.filters
        : source && typeof source === 'object'
          ? Object.entries(source).map(([id, value]) => typeof value === 'string' ? { id, label: value, tag: id } : { id, ...value })
          : [];
    const supplied = sourceEntries.map((entry, index) => {
      if (typeof entry === 'string') return { id: normalizedText(entry), label: TAG_LABELS[normalizedText(entry)] || entry, kind: null, tags: [normalizedText(entry)] };
      if (!entry || typeof entry !== 'object') return null;
      const id = normalizedText(entry.id ?? entry.slug ?? entry.value ?? entry.tag ?? entry.key ?? `filter-${index}`);
      const kindCandidate = normalizedText(entry.kind ?? entry.type ?? entry.value ?? entry.id ?? entry.key);
      const kind = ['all', 'dish', 'hotpot'].includes(kindCandidate) ? kindCandidate : ['all', 'dish', 'hotpot'].includes(id) ? id : null;
      const rawTags = kind ? [] : entry.tags ?? entry.tag ?? entry.values ?? entry.value ?? entry.category ?? entry.id ?? entry.key ?? id;
      const tags = (Array.isArray(rawTags) ? rawTags : [rawTags]).map(normalizedText).filter(Boolean);
      const rawLabel = entry.label ?? entry.name ?? entry.title ?? entry.categoryName;
      const label = typeof rawLabel === 'string' ? rawLabel : TAG_LABELS[id] || TAG_LABELS[tags[0]] || id;
      return { id, label, kind, tags };
    }).filter(filter => filter && filter.id);
    const filters = BASE_FILTERS.map(base => {
      const match = supplied.find(filter => filter.id === base.id || filter.kind === base.kind);
      return match ? { ...base, label: match.label } : { ...base, tags: [] };
    });
    supplied.forEach(filter => {
      if (!filter.kind && !filters.some(item => item.id === filter.id)) filters.push(filter);
    });
    Object.entries(TAG_LABELS).forEach(([tag, label]) => {
      const exists = filters.some(filter => filter.id === tag || filter.tags?.includes(tag));
      if (!exists && SHARED_RECIPES.some(recipe => Array.isArray(recipe.tags) && recipe.tags.map(normalizedText).includes(tag))) {
        filters.push({ id: tag, label, kind: null, tags: [tag] });
      }
    });
    return filters.filter(filter => filter.kind === 'all' || SHARED_RECIPES.some(recipe => filterMatches(recipe, filter)));
  }

  function filterMatches(dish, filter) {
    if (!filter || filter.kind === 'all') return true;
    if (filter.kind) return dish.kind === filter.kind;
    const dishTerms = [dish.category, dish.categoryName, dish.seal, ...(Array.isArray(dish.tags) ? dish.tags : [])].map(normalizedText);
    return (filter.tags || []).some(tag => dishTerms.includes(normalizedText(tag)));
  }

  function recipeSearchText(dish) {
    const aliases = [dish.aliases, dish.alias, dish.alternateNames, dish.keywords, dish.searchText].flat(2).filter(value => typeof value === 'string' || typeof value === 'number');
    const tags = (Array.isArray(dish.tags) ? dish.tags : []).flatMap(tag => {
      const filter = CATALOG_FILTERS.find(item => !item.kind && item.tags?.includes(normalizedText(tag)));
      const label = filter?.label || TAG_LABELS[tag] || '';
      return [tag, filter?.id || '', label, label.replace(/\s+/gu, '')];
    });
    const ingredients = (dish.ingredients || []).map(ingredient => ingredient.name);
    return normalizedText([dish.name, dish.category, dish.categoryName, dish.seal, ...aliases, ...tags, ...ingredients].filter(Boolean).join(' '));
  }

  function searchMatches(dish, query) {
    const normalizedQuery = normalizedText(query);
    if (!normalizedQuery) return true;
    const haystack = recipeSearchText(dish);
    return normalizedQuery.split(/\s+/u).every(term => haystack.includes(term));
  }

  function dishImage(dish, className = '') {
    if (dish.image) {
      const alt = dish.imageAlt || dish.alt || CURRENT_PHOTO_ALTS[dish.id] || `${dish.name}的菜品实拍`;
      return `<img class="dish-photo ${className}" src="${escapeHTML(dish.image)}" width="960" height="720" loading="lazy" decoding="async" alt="${escapeHTML(alt)}">`;
    }
    const photo = DISH_PHOTOS[dish.id];
    if (photo) return `<img class="dish-photo ${className}" src="assets/dishes/${photo[0]}" width="960" height="720" loading="lazy" decoding="async" alt="${photo[1]}：${escapeHTML(dish.name)}">`;
    if (dish.art) return `<img class="${className}" src="assets/dishes/${escapeHTML(dish.art)}.svg" width="160" height="120" loading="lazy" decoding="async" alt="${escapeHTML(dish.name)}的手绘菜品图">`;
    return `<span class="dish-name-art ${className}" role="img" aria-label="${escapeHTML(dish.name)}菜谱，暂无成品照片"><strong>${escapeHTML(dish.name)}</strong><small>小八的家常菜谱</small></span>`;
  }

  function getDishStats() {
    const stats = new Map(RECIPES.map(dish => [dish.id, { count: 0, last: null }]));
    state.meals.forEach(meal => {
      meal.dishes.forEach(id => {
        if (!stats.has(id)) return;
        const current = stats.get(id);
        current.count += 1;
        if (!current.last || new Date(meal.completedAt) > new Date(current.last)) current.last = meal.completedAt;
      });
    });
    return stats;
  }

  function activeCatalogFilter() {
    return CATALOG_FILTERS.find(filter => filter.id === currentCategory) || CATALOG_FILTERS[0] || BASE_FILTERS[0];
  }

  function renderCategoryBar(searchedRecipes) {
    $('#category-bar').innerHTML = CATALOG_FILTERS.map(filter => {
      const active = filter.id === activeCatalogFilter().id;
      const count = searchedRecipes.filter(recipe => filterMatches(recipe, filter)).length;
      return `<button class="filter-chip ${active ? 'is-active' : ''}" type="button" data-category="${escapeHTML(filter.id)}" aria-pressed="${active}" aria-controls="menu-grid">${escapeHTML(filter.label)}<span>${count}</span></button>`;
    }).join('');
  }

  function renderMenu() {
    const stats = getDishStats();
    const filter = activeCatalogFilter();
    const searchedRecipes = SHARED_RECIPES.filter(dish => searchMatches(dish, currentSearch));
    const visibleDishes = searchedRecipes.filter(dish => filterMatches(dish, filter));
    const totalPages = Math.max(1, Math.ceil(visibleDishes.length / MENU_PAGE_SIZE));
    currentMenuPage = Math.min(currentMenuPage, totalPages);
    const shownDishes = showAllRecipes ? visibleDishes : visibleDishes.slice((currentMenuPage - 1) * MENU_PAGE_SIZE, currentMenuPage * MENU_PAGE_SIZE);
    const query = currentSearch.trim();

    renderCategoryBar(searchedRecipes);
    $('#clear-search').hidden = !currentSearch;
    $('#menu-result-summary').textContent = query
      ? `${filter.label} · 找到 ${visibleDishes.length} 道与“${query}”有关的餐品`
      : `${filter.label} · 共 ${visibleDishes.length} 道餐品`;

    if (!shownDishes.length) {
      $('#menu-grid').innerHTML = `<div class="menu-empty">${icon('search')}<h3>这一页还没有找到想吃的</h3><p>${query ? `没有餐品匹配“${escapeHTML(query)}”。试试番茄、土豆、豆腐，或清空后慢慢挑。` : '这个分类暂时空着，回全部餐品看看其他选择。'}</p><button class="button button-primary" type="button" id="empty-reset">${icon('close')}清空搜索和分类，看看全部</button></div>`;
    } else {
      $('#menu-grid').innerHTML = shownDishes.map(dish => {
        const added = state.draft.includes(dish.id);
        const dishStats = stats.get(dish.id) || { count: 0, last: null };
        const history = dishStats.count
          ? `已经一起吃过 ${dishStats.count} 次 · 上次 ${formatShortDate(dishStats.last)}`
          : '还没有做过';
        return `<article class="dish-card ${added ? 'is-selected' : ''}" data-dish-card="${escapeHTML(dish.id)}">
          <div class="dish-art"><span class="dish-number">NO.${String(SHARED_RECIPES.indexOf(dish) + 1).padStart(2, '0')}</span>${dishImage(dish)}<span class="dish-category">${escapeHTML(dish.categoryName)}</span></div>
          <div class="dish-info">
            <div class="dish-title-row"><h3>${escapeHTML(dish.name)}</h3><span class="dish-time">${icon('clock')}约 ${escapeHTML(dish.minutes)} 分钟</span></div>
            <p class="dish-description">${escapeHTML(dish.description)}</p>
            <p class="dish-history">${escapeHTML(history)}</p>
            <div class="dish-bottom"><span class="dish-seal">${escapeHTML(dish.seal)}</span><button class="dish-add ${added ? 'is-added' : ''}" type="button" data-add-dish="${escapeHTML(dish.id)}" aria-pressed="${added}" aria-label="${added ? '从今晚小票移除' : '把'}${escapeHTML(dish.name)}${added ? '' : '加入今晚小票'}">${icon(added ? 'check' : 'plus')}<span>${added ? '已加入' : '想吃'}</span></button></div>
          </div>
        </article>`;
      }).join('');
    }

    const paginated = visibleDishes.length > MENU_PAGE_SIZE;
    $('#menu-pagination').hidden = !paginated;
    $('#page-previous').disabled = showAllRecipes || currentMenuPage <= 1;
    $('#page-next').disabled = showAllRecipes || currentMenuPage >= totalPages;
    $('#page-status').textContent = showAllRecipes ? `全部 ${visibleDishes.length} 道` : `第 ${currentMenuPage} / ${totalPages} 页`;
    $('#menu-show-all').textContent = showAllRecipes ? `改为每页 ${MENU_PAGE_SIZE} 道` : `一次展开全部 ${visibleDishes.length} 道`;
    $('#menu-show-all').setAttribute('aria-pressed', String(showAllRecipes));
  }

  function shoppingSignature() {
    return `${[...state.draft].sort().join(',')}::${state.people}`;
  }

  function syncShoppingScope(showNotice = false) {
    const signature = shoppingSignature();
    if (state.shopping.signature === signature) return false;
    const hadChecks = state.shopping.checked.length > 0;
    state.shopping = { signature, checked: [] };
    if (showNotice && hadChecks) showToast('菜单或人数变了，已重新整理清单；请再确认买过的食材');
    return true;
  }

  function buildShoppingList() {
    const grouped = new Map();
    state.draft.map(getDish).filter(Boolean).forEach(dish => {
      dish.ingredients.forEach(ingredient => {
        const key = JSON.stringify([ingredient.name, ingredient.unit, ingredient.category]);
        if (!grouped.has(key)) grouped.set(key, { key, name: ingredient.name, unit: ingredient.unit, category: ingredient.category, sources: [] });
        grouped.get(key).sources.push({ dishId: dish.id, dishName: dish.name, quantity: ingredient.baseQuantity });
      });
    });
    return [...grouped.values()].map(item => {
      const hasFlexible = item.sources.some(source => source.quantity === null);
      const knownQuantity = item.sources.reduce((total, source) => total + (Number.isFinite(source.quantity) ? source.quantity * state.people / 2 : 0), 0);
      return { ...item, knownQuantity, hasFlexible, quantity: hasFlexible ? null : knownQuantity };
    });
  }

  function formatQuantity(value) {
    return String(Math.round((value + Number.EPSILON) * 10) / 10);
  }

  function ingredientQuantity(item) {
    if (item.quantity !== null) return `${formatQuantity(item.quantity)}${item.unit}`;
    if (item.knownQuantity > 0) return `${formatQuantity(item.knownQuantity)}${item.unit}，另加适量`;
    return '适量';
  }

  function shoppingEntry(dishIds = state.draft, people = state.people) {
    return { dishIds: [...dishIds], people };
  }

  function renderReceipt() {
    const draftDishes = state.draft.map(getDish).filter(Boolean);
    $('#header-draft-count').textContent = draftDishes.length;
    $('#receipt-shortcut').setAttribute('aria-label', `查看今晚的小票，已有 ${draftDishes.length} 道菜`);
    $('#receipt-date').textContent = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());
    $('#receipt-items').innerHTML = draftDishes.length ? draftDishes.map((dish, index) => `
      <div class="receipt-item ${lastAddedDishId === dish.id ? 'is-new' : ''}" data-receipt-dish="${dish.id}"><span class="receipt-item-index">${String(index + 1).padStart(2, '0')}</span><span class="receipt-item-name">${dish.name}</span><button class="receipt-remove" type="button" data-remove-dish="${dish.id}" aria-label="从小票移除${dish.name}">${icon('close')}</button></div>
    `).join('') : `<div class="receipt-empty">${icon('ticket')}<p>小票还是空空的</p><small>看到想吃的，就点一下「想吃」</small></div>`;
    const shoppingItems = buildShoppingList();
    $('#shopping-entry-count').textContent = shoppingItems.length;
    $('#shopping-entry-hint').textContent = draftDishes.length ? `${state.people} 人份 · ${shoppingItems.length} 样食材已经合并` : '选好菜后，小八自动汇总食材';
    $('#open-shopping').setAttribute('aria-label', `打开采购清单，${state.people} 人份，共 ${shoppingItems.length} 样食材`);
    $('#people-count').textContent = `${state.people} 位`;
    $('#people-minus').disabled = state.people <= 1;
    $('#people-plus').disabled = state.people >= 8;
    if ($('#order-note').value !== state.note) $('#order-note').value = state.note;
    $('#note-count').textContent = $('#order-note').value.length;
    renderSubmitState(draftDishes.length);
    if (lastAddedDishId) {
      const addedId = lastAddedDishId;
      window.setTimeout(() => {
        $(`[data-receipt-dish="${addedId}"]`)?.classList.remove('is-new');
        if (lastAddedDishId === addedId) lastAddedDishId = null;
      }, 700);
    }
  }

  function randomDishCard(dish, index) {
    const added = state.draft.includes(dish.id);
    const isHotpot = dish.kind === 'hotpot';
    const cardNumber = isHotpot ? '锅' : ['壹', '贰'][index];
    const positionLabel = isHotpot ? '今日一锅' : `小菜 ${cardNumber}`;
    return `<article class="random-dish ${isHotpot ? 'is-hotpot' : ''} ${isDrawing ? 'is-dealing' : ''}" data-random-index="${index}" data-random-id="${dish.id}" style="--deal-delay:${index * 210}ms">
      <div class="card-back" aria-hidden="true"><span>${cardNumber}</span>${icon(isHotpot ? 'pot' : 'bowl')}<small>HACHI’S PICK</small></div>
      <div class="card-front"><div class="random-card-top"><span class="random-card-number">${positionLabel}</span><span>${dish.categoryName}</span></div>
      ${dishImage(dish)}<div class="random-dish-copy"><strong>${dish.name}</strong><small>${icon('clock')}约 ${dish.minutes} 分钟</small></div>
      <div class="random-card-actions"><button class="text-link random-swap" type="button" data-random-swap="${index}" aria-label="单换${positionLabel}：${dish.name}" ${isDrawing ? 'disabled' : ''}>${icon('swap')}${isHotpot ? '换种锅' : '换小菜'}</button><button class="mini-add ${added ? 'is-added' : ''}" type="button" data-add-dish="${dish.id}" aria-pressed="${added}" aria-label="${added ? '从小票移除' : '加入'}${dish.name}" ${isDrawing ? 'disabled' : ''}>${icon(added ? 'check' : 'plus')}</button></div></div>
    </article>`;
  }

  function renderRandom() {
    const container = $('#random-results');
    const hotpotMode = randomMode === 'hotpot';
    if (randomMessage) {
      container.hidden = false;
      container.innerHTML = `<div class="random-guidance">${icon('note')}<div><strong>${escapeHTML(randomMessage)}</strong><p>小菜每次只抽两道互不重复的非汤小菜；火锅每次只抽一种，不自动混抽。</p></div><button class="button button-small button-quiet" type="button" id="random-show-all">查看全部餐品 ${icon('arrow')}</button></div>`;
      return;
    }
    if (!randomPicks.length) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }
    const picks = randomPicks.map(getDish).filter(Boolean);
    const allAdded = picks.every(dish => state.draft.includes(dish.id));
    const title = isDrawing
      ? hotpotMode ? '小八正在洗火锅签' : '小八正在洗两道小菜签'
      : hotpotMode ? '一种火锅，今晚开锅' : '两道小菜，各有风味';
    const scope = hotpotMode
      ? `${HOTPOTS.length} 种火锅中只抽 1 种 · 可以单换，不附带小菜`
      : `${DISHES.length} 道非汤小菜中抽 2 道 · 两道不同，均可单换，不附带火锅`;
    const addLabel = allAdded
      ? hotpotMode ? '这种火锅已在小票' : '两道小菜已在小票'
      : hotpotMode ? '把这种火锅加入小票' : '把两道小菜加入小票';
    container.hidden = false;
    container.innerHTML = `<div class="fortune-stage ${isDrawing ? 'is-drawing' : ''}">
      <div class="fortune-hachi"><span class="fortune-bubble" aria-hidden="true"></span><img src="assets/hachi-official.png" width="140" height="140" alt="真实小八开心地举起双手，陪你揭晓${hotpotMode ? '一种火锅' : '两道小菜'}"><span class="fortune-local">本地随机 · 小八签语</span></div>
      <div class="fortune-copy"><p class="eyebrow">${hotpotMode ? 'ONE HOTPOT' : 'TWO DISHES'}</p><h3>${title}</h3><p class="fortune-words">${escapeHTML(randomFortune)}</p><p class="random-scope">${scope}</p>
      <div class="random-actions"><button class="button button-small button-quiet" type="button" id="random-again" ${isDrawing ? 'disabled' : ''}>${icon('shuffle')}${hotpotMode ? '再抽一种火锅' : '再抽两道小菜'}</button><button class="button button-small button-peach" type="button" id="add-random-all" ${allAdded || isDrawing ? 'disabled' : ''}>${icon(allAdded ? 'check' : 'plus')}${addLabel}</button></div></div></div>
      <div class="random-grid ${hotpotMode ? 'is-single' : ''}" aria-busy="${isDrawing}">${picks.map(randomDishCard).join('')}</div>`;
  }

  function shoppingItemMarkup(item) {
    const checked = state.shopping.checked.includes(item.key);
    const sourceNames = item.sources.map(source => source.dishName);
    return `<label class="shopping-item ${checked ? 'is-purchased' : ''}"><input type="checkbox" data-purchase-key="${escapeHTML(item.key)}" ${checked ? 'checked' : ''}><span class="shopping-check" aria-hidden="true">${icon('check')}</span><span class="shopping-item-info"><strong>${escapeHTML(item.name)}</strong><small>${item.sources.length > 1 ? `${item.sources.length} 道菜合并 · ` : ''}${sourceNames.map(escapeHTML).join('、')}</small></span><span class="shopping-amount">${ingredientQuantity(item)}</span></label>`;
  }

  function renderShoppingProgress() {
    const items = buildShoppingList();
    const checkedCount = items.filter(item => state.shopping.checked.includes(item.key)).length;
    const ratio = items.length ? Math.round(checkedCount / items.length * 100) : 0;
    $('#shopping-progress').innerHTML = state.draft.length ? `<span>已勾选 ${checkedCount} / ${items.length} 样</span><div class="shopping-progress-track" aria-hidden="true"><i style="transform:scaleX(${ratio / 100})"></i></div><small>${checkedCount === items.length ? '都齐了，可以提着菜篮子回家啦' : '买好的点一下，清单只记在当前菜单和人数下'}</small>` : '';
  }

  function renderShopping() {
    syncShoppingScope();
    const items = buildShoppingList();
    const measured = items.filter(item => item.quantity !== null);
    const flexible = items.filter(item => item.quantity === null);
    $('#shopping-summary').textContent = state.draft.length ? `${state.people} 人份 · 基准量为 2 人，按 ${formatQuantity(state.people / 2)} 倍换算 · ${state.draft.map(getDish).filter(Boolean).map(dish => dish.name).join('、')}` : '先选今晚想吃的菜，小八会在这里自动合并同类食材。';
    renderShoppingProgress();
    if (!items.length) {
      $('#shopping-content').innerHTML = `<div class="shopping-empty"><img src="assets/hachi-official.png" width="170" height="170" alt="开心的小八陪你等第一张菜单"><div><h3>菜篮里还没有一张小票</h3><p>先回菜单点几道想吃的，系统才会生成真实采购量。买到一半换菜或改人数，也会重新请你确认。</p><button class="button button-primary dialog-close" type="button">回去点菜 ${icon('arrow')}</button></div></div>`;
    } else {
      const groups = CATEGORIES.map(category => {
        const categoryItems = measured.filter(item => item.category === category.id);
        if (!categoryItems.length) return '';
        return `<section class="shopping-category"><h3>${icon(category.id === 'protein' ? 'pot' : category.id === 'pantry' ? 'note' : 'leaf')}${category.label}<span>${categoryItems.length}</span></h3><div class="shopping-items">${categoryItems.map(shoppingItemMarkup).join('')}</div></section>`;
      }).join('');
      const flexibleGroup = flexible.length ? `<section class="shopping-category adaptive-category"><h3>${icon('note')}按口味 · 看库存<span>${flexible.length}</span></h3><p class="adaptive-note">以下食材没有可靠的统一克数，保留「适量」，不参与数量合计；按当天口味和家中库存准备。</p><div class="shopping-items">${flexible.map(shoppingItemMarkup).join('')}</div></section>` : '';
      $('#shopping-content').innerHTML = `<div class="measured-note">${icon('basket')}可计量食材已按 ${state.people} 人份换算，菜名下可以看到合并来源。</div>${groups}${flexibleGroup}`;
    }
    $('#copy-shopping').disabled = items.length === 0;
    $('#shopping-copy-feedback').textContent = '';
    $('#shopping-copy-manual').hidden = true;
    $('#shopping-copy-fallback').value = '';
  }

  function shoppingText() {
    const items = buildShoppingList();
    const lines = [`小八的采购清单｜${state.people} 人份`, `菜单：${state.draft.map(getDish).filter(Boolean).map(dish => dish.name).join('、')}`, `换算：每道菜以 2 人份为基准，本次按 ${formatQuantity(state.people / 2)} 倍计算；同名、同类、同单位已合并。`, ''];
    CATEGORIES.forEach(category => {
      const categoryItems = items.filter(item => item.category === category.id && item.quantity !== null);
      if (!categoryItems.length) return;
      lines.push(`【${category.label}】`);
      categoryItems.forEach(item => lines.push(`${state.shopping.checked.includes(item.key) ? '[已买]' : '[待买]'} ${item.name} ${ingredientQuantity(item)}（${item.sources.map(source => source.dishName).join('、')}）`));
      lines.push('');
    });
    const flexible = items.filter(item => item.quantity === null);
    if (flexible.length) {
      lines.push('【按口味与家中库存】');
      flexible.forEach(item => lines.push(`${state.shopping.checked.includes(item.key) ? '[已备]' : '[待备]'} ${item.name} ${ingredientQuantity(item)}（${item.sources.map(source => source.dishName).join('、')}）`));
      lines.push('');
    }
    lines.push('说明：适量食材不做不可靠的克数估算，请按口味与库存购买。本清单数据仅保存在当前浏览器。');
    return lines.join('\n');
  }

  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.readOnly = true;
    textarea.setAttribute('aria-hidden', 'true');
    textarea.className = 'clipboard-helper';
    document.body.append(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    let copied = false;
    try {
      copied = typeof document.execCommand === 'function' && document.execCommand('copy') === true;
    } catch (error) {
      copied = false;
    }
    textarea.remove();
    return copied;
  }

  async function copyShoppingList() {
    const text = shoppingText();
    if (!buildShoppingList().length) return;
    const button = $('#copy-shopping');
    const label = button.querySelector('span');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = '正在复制…';
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) copied = legacyCopy(text);
    $('#shopping-copy-feedback').className = `copy-feedback ${copied ? 'is-success' : 'is-failure'}`;
    if (copied) {
      $('#shopping-copy-feedback').textContent = '复制好了，可以贴给家人或放进备忘录。';
      showToast('购物清单已复制，小八把菜篮子交给你啦');
    } else {
      $('#shopping-copy-feedback').textContent = '自动复制不可用，没有假装成功；请手动复制下面已选中的完整清单。';
      $('#shopping-copy-manual').hidden = false;
      const fallback = $('#shopping-copy-fallback');
      fallback.value = text;
      fallback.focus();
      fallback.select();
      fallback.setSelectionRange(0, text.length);
    }
    button.disabled = false;
    button.removeAttribute('aria-busy');
    label.textContent = copied ? '再复制一份' : '重新尝试复制';
  }

  function renderKitchen() {
    const activeOrders = state.orders.filter(order => order.status !== 'done');
    const newOrders = activeOrders.filter(order => order.status === 'new');
    const cookingOrders = activeOrders.filter(order => order.status === 'accepted');
    const pendingCount = activeOrders.length;
    $('#pending-order-count').hidden = pendingCount === 0;
    $('#pending-order-count').textContent = pendingCount;

    const orderMarkup = order => {
      const dishes = order.dishes.map(getDish).filter(Boolean);
      const isNew = order.status === 'new';
      return `<article class="order-card" data-order-card="${escapeHTML(order.id)}"><div class="order-card-top"><span class="order-number">#${escapeHTML(order.id.slice(-7).toUpperCase())}</span><time class="order-time">${formatDateTime(order.createdAt)}</time></div><h4>${isNew ? '一张新的小票' : '小八正在做'}</h4><span class="order-people">${clampPeople(order.people)} 位吃饭 · ${dishes.length} 道菜</span><ul class="order-dishes">${dishes.map(dish => `<li>${dish.name}</li>`).join('')}</ul>${typeof order.note === 'string' && order.note ? `<p class="order-note"><strong>小纸条：</strong>${escapeHTML(order.note)}</p>` : '<p class="order-note">这张小票没有额外备注。</p>'}<button class="button button-small ${isNew ? 'button-primary' : 'button-peach'} button-submit" type="button" data-order-action="${isNew ? 'accept' : 'complete'}" data-order-id="${escapeHTML(order.id)}">${icon(isNew ? 'check' : 'bowl')}${isNew ? '收到，今晚来做' : '端上桌，完成这餐'}</button></article>`;
    };

    const columnMarkup = (orders, type) => {
      if (orders.length) return orders.map(orderMarkup).join('');
      return type === 'new'
        ? `<div class="kitchen-empty">${icon('ticket')}<p>暂时没有新小票</p><small>去菜单挑几道想吃的吧</small></div>`
        : `<div class="kitchen-empty">${icon('pot')}<p>炉灶暂时歇一歇</p><small>接过小票后，会在这里等你完成</small></div>`;
    };

    $('#kitchen-orders').innerHTML = `<section class="kitchen-column"><h3>${icon('note')}新到的小票 <span>${newOrders.length}</span></h3>${columnMarkup(newOrders, 'new')}</section><section class="kitchen-column"><h3>${icon('pot')}正在做 <span>${cookingOrders.length}</span></h3>${columnMarkup(cookingOrders, 'accepted')}</section>`;
  }

  function mealsForMonth() {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    return state.meals.filter(meal => {
      const date = new Date(meal.completedAt);
      return date.getFullYear() === year && date.getMonth() === month;
    }).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  }

  function monthSummary(monthMeals) {
    const counts = new Map();
    monthMeals.forEach(meal => meal.dishes.forEach(id => counts.set(id, (counts.get(id) || 0) + 1)));
    let favourite = '等第一顿饭';
    let highestCount = 0;
    RECIPES.forEach(dish => {
      if ((counts.get(dish.id) || 0) > highestCount) {
        highestCount = counts.get(dish.id);
        favourite = dish.name;
      }
    });
    const rated = monthMeals.filter(meal => Number(meal.rating) > 0);
    const average = rated.length ? (rated.reduce((sum, meal) => sum + Number(meal.rating), 0) / rated.length).toFixed(1) : null;
    const dayCount = new Set(monthMeals.map(meal => dateKey(meal.completedAt))).size;
    return `<dl class="summary-list"><div class="summary-row"><dt>完成餐数</dt><dd>${monthMeals.length} <small>顿饭</small></dd></div><div class="summary-row"><dt>有记录的天数</dt><dd>${dayCount} <small>天</small></dd></div><div class="summary-row"><dt>出场最多</dt><dd>${favourite}${highestCount ? ` <small>${highestCount} 次</small>` : ''}</dd></div><div class="summary-row"><dt>平均小星星</dt><dd>${average ? `${average} <small>/ 5</small>` : '还没有评分'}</dd></div></dl>`;
  }

  function mealCard(meal) {
    const dishes = meal.dishes.map(getDish).filter(Boolean);
    const firstDish = dishes[0] || DISHES[0];
    const rating = Math.max(0, Math.min(5, Number(meal.rating) || 0));
    const photo = typeof meal.photo === 'string' && meal.photo.startsWith('data:image/') ? meal.photo : null;
    return `<article class="meal-card"><div class="meal-photo">${photo ? `<img src="${photo}" alt="${escapeHTML(formatDateTime(meal.completedAt, true))}的家庭餐后照片">` : `<div class="meal-photo-placeholder">${dishImage(firstDish)}</div>`}</div><div class="meal-info"><time class="meal-date">${formatDateTime(meal.completedAt, true)}</time><h3>${dishes.map(dish => dish.name).join('、') || '这一餐的菜名待补充'}</h3><span class="meal-meta">${clampPeople(meal.people)} 位吃饭${typeof meal.note === 'string' && meal.note ? ` · ${escapeHTML(meal.note)}` : ''}</span><div class="meal-rating ${rating ? '' : 'no-rating'}">${rating ? Array.from({ length: rating }, () => icon('star')).join('') + `<span class="visually-hidden">评分 ${rating} 分，满分 5 分</span>` : '这一餐还没有评分'}</div>${meal.review ? `<p class="meal-review">“${escapeHTML(meal.review)}”</p>` : ''}<button class="text-link meal-rate-button" type="button" data-rate-meal="${escapeHTML(meal.id)}">${icon(rating ? 'note' : 'star')}${rating ? '修改评分和照片' : '给这餐补个评分'}</button></div></article>`;
  }

  function renderHistory() {
    const monthMeals = mealsForMonth();
    const shownMeals = selectedDate ? monthMeals.filter(meal => dateKey(meal.completedAt) === selectedDate) : monthMeals;
    $('#history-title').textContent = selectedDate ? `${Number(selectedDate.split('-')[1])} 月 ${Number(selectedDate.split('-')[2])} 日吃过的饭` : '这个月吃过的饭';
    $('#clear-date-filter').hidden = !selectedDate;
    if (!shownMeals.length) {
      $('#history-list').innerHTML = `<div class="empty-history"><img src="assets/dishes/rice.svg" width="160" height="120" alt="一碗等待被填满的手绘米饭"><h3>${selectedDate ? '这一天没有菜单记录' : '还没有菜单记录'}</h3><p>${selectedDate ? '换一天查看，或返回点菜。' : '完成的菜单会显示在这里。'}</p><button class="button button-primary view-link" type="button" data-view-target="menu">去挑今晚的菜${icon('arrow')}</button></div>`;
    } else {
      $('#history-list').innerHTML = `<div class="history-grid">${shownMeals.map(mealCard).join('')}</div>`;
    }
  }

  function renderCalendar() {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const monthMeals = mealsForMonth();
    $('#calendar-year').textContent = `${year} · OUR TABLE`;
    $('#calendar-month').textContent = `${month + 1} 月的饭桌`;
    $('#month-summary').innerHTML = monthSummary(monthMeals);

    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const todayKey = dateKey(new Date());
    const cells = [];
    for (let index = 0; index < 42; index += 1) {
      const day = new Date(year, month, index - firstWeekday + 1);
      const key = dateKey(day);
      const mealCount = state.meals.filter(meal => dateKey(meal.completedAt) === key).length;
      const otherMonth = day.getMonth() !== month;
      const isToday = key === todayKey;
      const isSelected = key === selectedDate;
      const label = `${day.getMonth() + 1}月${day.getDate()}日，${mealCount ? `有 ${mealCount} 餐记录` : '没有用餐记录'}${isToday ? '，今天' : ''}`;
      cells.push(`<button class="calendar-day ${otherMonth ? 'is-other-month' : ''} ${isToday ? 'is-today' : ''} ${mealCount ? 'has-meals' : ''} ${isSelected ? 'is-selected' : ''}" type="button" data-calendar-date="${key}" aria-label="${label}" aria-pressed="${isSelected}"><span class="calendar-day-number">${day.getDate()}</span>${mealCount ? `<span class="calendar-meal-mark"><i class="legend-dot"></i><span class="meal-mark-word">${mealCount} 餐</span></span>` : ''}</button>`);
    }
    $('#calendar-grid').innerHTML = cells.join('');
    renderHistory();
  }

  function renderAll() {
    renderMenu();
    renderReceipt();
    if (!isDrawing) renderRandom();
    renderKitchen();
    renderCalendar();
  }

  const dishFlights = new Set();

  function captureDishMotion(trigger, index = 0) {
    const card = trigger?.closest('.dish-card, .random-dish') || $(`[data-random-index="${index}"]`);
    const element = card?.querySelector('img, .dish-name-art');
    const rect = element?.getBoundingClientRect();
    if (!element || !rect || rect.width < 1 || rect.height < 1) return null;
    return { element, rect };
  }

  function animateDishToReceipt(snapshot) {
    if (reducedMotion.matches || !snapshot || document.hidden) return;
    const id = snapshot.id;
    if (!state.draft.includes(id)) return;
    const target = $(`[data-receipt-dish="${CSS.escape(id)}"]`) || $('#header-draft-count');
    const targetRect = target?.getBoundingClientRect();
    if (!targetRect) return;
    const { element, rect } = snapshot;
    if (dishFlights.size >= 3) dishFlights.values().next().value.remove();
    const flight = element.cloneNode(true);
    flight.setAttribute('aria-hidden', 'true');
    flight.classList.add('dish-flight');
    const width = Math.min(rect.width, 104);
    flight.style.left = `${rect.left}px`;
    flight.style.top = `${rect.top}px`;
    flight.style.width = `${width}px`;
    const height = rect.height * width / rect.width;
    flight.style.height = `${height}px`;
    const x = Math.min(window.innerWidth - 24, Math.max(24, targetRect.left + targetRect.width / 2)) - rect.left - width / 2;
    const y = Math.min(window.innerHeight - 36, Math.max(36, targetRect.top + targetRect.height / 2)) - rect.top - height / 2;
    flight.style.setProperty('--flight-x', `${x - rect.left - width / 2}px`);
    flight.style.setProperty('--flight-y', `${y - rect.top - width / 2}px`);
    dishFlights.add(flight);
    document.body.append(flight);
    requestAnimationFrame(() => requestAnimationFrame(() => flight.classList.add('is-flying')));
    const cleanup = () => {
      if (!dishFlights.delete(flight)) return;
      flight.remove();
      target.classList.remove('has-bump');
    };
    flight.addEventListener('transitionend', cleanup, { once: true });
    window.setTimeout(cleanup, 760);
    window.setTimeout(() => {
      if (dishFlights.has(flight)) target.classList.add('has-bump');
    }, 470);
  }

  function captureRandomMotion(id) {
    return { ...captureDishMotion(null, randomPicks.indexOf(id)), id };
  }

  function toggleDish(id, trigger) {
    if (!VALID_RECIPE_IDS.has(id)) return;
    const dish = getDish(id);
    const adding = !state.draft.includes(id);
    const snapshot = adding ? { ...captureDishMotion(trigger), id } : null;
    state.draft = adding ? [...state.draft, id] : state.draft.filter(dishId => dishId !== id);
    if (adding) lastAddedDishId = id;
    syncShoppingScope(true);
    saveState();
    renderMenu();
    renderReceipt();
    if (!isDrawing) renderRandom();
    if (adding) {
      animateDishToReceipt(snapshot);
      showToast(`小八把「${dish.name}」别在小票上啦`);
    } else {
      showToast(`已从今晚小票拿走「${dish.name}」`);
    }
  }

  function addRandomDishes(trigger) {
    const hotpotMode = randomMode === 'hotpot';
    if (randomPicks.length !== (hotpotMode ? 1 : 2)) return;
    const previous = new Set(state.draft);
    const accepted = randomPicks.filter(id => VALID_RECIPE_IDS.has(id));
    state.draft = [...new Set([...state.draft, ...accepted])];
    const newNames = accepted.filter(id => !previous.has(id)).map(id => getDish(id).name);
    if (!newNames.length) {
      showToast(hotpotMode ? '这种火锅已经在小票里啦，不会重复添加' : '这两道小菜已经在小票里啦，不会重复添加');
      return;
    }
    const motions = accepted.filter(id => !previous.has(id)).map(captureRandomMotion);
    lastAddedDishId = randomPicks[randomPicks.length - 1];
    syncShoppingScope(true);
    saveState();
    renderMenu();
    renderReceipt();
    renderRandom();
    motions.forEach((snapshot, index) => {
      window.setTimeout(() => animateDishToReceipt(snapshot), index * 110);
    });
    showToast(`${hotpotMode ? '一种火锅' : '两道小菜'}已确认，新增：${newNames.join('、')}；已有项目没有重复计入`);
  }

  function shuffledDishes(pool) {
    const shuffled = [...pool];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }
    return shuffled;
  }

  function pickRandomDishes(mode = randomMode) {
    randomMode = mode === 'hotpot' ? 'hotpot' : 'dishes';
    clearRandom();
    const hotpotMode = randomMode === 'hotpot';
    const pool = hotpotMode ? HOTPOTS : DISHES;
    const count = hotpotMode ? 1 : 2;
    if (pool.length < count) {
      randomPicks = [];
      randomMessage = hotpotMode ? '火锅数据暂时不完整，无法抽取一种火锅。' : '非汤小菜不足两道，无法抽出两道不同小菜。';
      renderRandom();
      return;
    }
    isDrawing = true;
    const token = ++randomToken;
    randomPicks = shuffledDishes(pool).slice(0, count).map(dish => dish.id);
    randomFortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    renderRandom();
    $('#random-results').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
    const finish = () => {
      if (token !== randomToken) return;
      isDrawing = false;
      renderRandom();
    };
    if (reducedMotion.matches) finish();
    else window.setTimeout(finish, 790);
  }

  function swapRandomDish(index) {
    if (isDrawing || !Number.isInteger(index) || index < 0 || index >= randomPicks.length) return;
    const hotpotMode = randomMode === 'hotpot';
    const pool = hotpotMode ? HOTPOTS : DISHES;
    const otherIds = randomPicks.filter((id, position) => position !== index);
    const candidates = pool.filter(dish => !otherIds.includes(dish.id) && dish.id !== randomPicks[index]);
    if (!candidates.length) {
      showToast(hotpotMode ? '没有其他火锅能换了' : '没有其他小菜能换了');
      return;
    }
    randomPicks[index] = candidates[Math.floor(Math.random() * candidates.length)].id;
    renderRandom();
    const card = $(`[data-random-index="${index}"]`);
    if (card && !reducedMotion.matches) card.classList.add('is-swapped');
    showToast(hotpotMode
      ? `火锅单独换成「${getDish(randomPicks[index]).name}」，没有附带其他餐品`
      : `小菜单独换成「${getDish(randomPicks[index]).name}」，另一道小菜不变`);
  }

  function clearRandom() {
    randomToken += 1;
    isDrawing = false;
    randomMessage = '';
  }

  function switchCategory(category) {
    if (!CATALOG_FILTERS.some(filter => filter.id === category)) return;
    currentCategory = category;
    currentSearch = '';
    currentMenuPage = 1;
    showAllRecipes = false;
    $('#searchDishes').value = '';
    clearRandom();
    randomPicks = [];
    renderMenu();
    renderRandom();
  }

  function updateSearch(value) {
    currentSearch = value;
    currentMenuPage = 1;
    showAllRecipes = false;
    clearRandom();
    randomPicks = [];
    renderMenu();
    renderRandom();
  }

  function changeMenuPage(delta) {
    if (showAllRecipes) return;
    const visibleCount = SHARED_RECIPES.filter(dish => filterMatches(dish, activeCatalogFilter()) && searchMatches(dish, currentSearch)).length;
    const totalPages = Math.max(1, Math.ceil(visibleCount / MENU_PAGE_SIZE));
    currentMenuPage = Math.max(1, Math.min(totalPages, currentMenuPage + delta));
    renderMenu();
    $('#menu-grid').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function switchView(target, preserveScroll = false) {
    const isMenu = target === 'menu';
    $('#view-menu').hidden = !isMenu;
    $('#view-calendar').hidden = isMenu;
    $$('.nav-link').forEach(button => {
      const active = button.dataset.viewTarget === target;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    document.title = isMenu ? '小八，开饭啦！' : '吃饭记录｜小八的家庭食堂';
    if (!preserveScroll) window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  function showToast(message) {
    const toast = $('#toast');
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function openDialog(id, trigger) {
    const dialog = document.getElementById(id);
    if (!dialog) return;
    $$('dialog[open]').forEach(open => open.close());
    dialogTriggers.set(dialog, trigger || document.activeElement);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function openShopping(trigger) {
    renderShopping();
    openDialog('shopping-dialog', trigger);
  }

  function openRating(mealId, trigger) {
    const meal = state.meals.find(item => item.id === mealId);
    if (!meal) return;
    ratingMealId = mealId;
    ratingValue = Math.max(0, Math.min(5, Number(meal.rating) || 0));
    ratingPhoto = typeof meal.photo === 'string' ? meal.photo : null;
    $('#rating-meal-name').textContent = meal.dishes.map(getDish).filter(Boolean).map(dish => dish.name).join('、');
    $('#rating-review').value = typeof meal.review === 'string' ? meal.review : '';
    $('#meal-photo').value = '';
    renderRatingStars();
    renderPhotoPreview();
    openDialog('rating-dialog', trigger);
  }

  function renderRatingStars() {
    $('#rating-star-buttons').innerHTML = Array.from({ length: 5 }, (_, index) => {
      const value = index + 1;
      return `<button class="rating-star ${value <= ratingValue ? 'is-active' : ''}" type="button" data-rating="${value}" aria-label="${value} 星，满分 5 星" aria-pressed="${value === ratingValue}">${icon('star')}</button>`;
    }).join('');
    $('#rating-label').textContent = RATING_TEXT[ratingValue];
  }

  function renderPhotoPreview() {
    const preview = $('#photo-preview');
    if (!ratingPhoto || !ratingPhoto.startsWith('data:image/')) {
      preview.hidden = true;
      preview.innerHTML = '';
      return;
    }
    preview.hidden = false;
    preview.innerHTML = `<img src="${ratingPhoto}" alt="待保存的这餐照片预览"><button class="icon-button" type="button" id="remove-photo" aria-label="移除这张餐后照片">${icon('close')}</button>`;
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('照片读取失败'));
      reader.readAsDataURL(file);
    });
  }

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('照片格式暂时无法识别'));
      image.src = source;
    });
  }

  async function preparePhoto(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('请选择一张图片文件');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      showToast('照片有点大，请选择 12MB 以内的图片');
      return;
    }
    const label = $('.photo-upload > span');
    const original = label.innerHTML;
    label.textContent = '小八正在把照片收好…';
    try {
      const source = await readFileAsDataURL(file);
      const image = await loadImage(source);
      const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fffaf0';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      ratingPhoto = canvas.toDataURL('image/jpeg', .82);
      renderPhotoPreview();
      showToast('照片好了，保存评分后就会留在饭桌日历里');
    } catch (error) {
      console.warn(error);
      showToast('这张照片暂时读不出来，换一张试试吧');
    } finally {
      label.innerHTML = original;
    }
  }

  function localId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  let cloudClient = null;
  let cloudOrders = [];
  let cloudPhase = 'unlinked';
  let cloudErrorMessage = '';
  let cloudBusy = false;
  let cloudLastUpdated = null;
  let lastSubmissionWasCloud = false;
  const cloudGroupLabels = { vegetable: '蔬菜 · 水果 · 菌菇', protein: '肉禽 · 水产 · 蛋豆', staple: '米面 · 乳品', pantry: '粮油 · 调味' };

  function resolveCloudRecipe(id) {
    const recipe = getDish(id);
    if (!recipe) return null;
    return {
      id: recipe.id,
      name: recipe.name,
      minutes: recipe.minutes,
      description: recipe.description,
      kind: recipe.kind === 'hotpot' ? 'hotpot' : 'dish',
      ingredients: recipe.ingredients.map(ingredient => {
        const amount = Number.isFinite(ingredient.baseQuantity) ? ingredient.baseQuantity : (Number.isFinite(ingredient.amount) ? ingredient.amount : null);
        return {
          name: String(ingredient.name),
          amount,
          baseAmount: amount,
          unit: String(ingredient.unit || (amount === null ? '适量' : '份')),
          group: String(ingredient.group || ingredient.category || 'pantry')
        };
      })
    };
  }

  function cloudIsPaired() {
    if (!cloudClient) return false;
    const status = typeof cloudClient.getStatus === 'function' ? cloudClient.getStatus() : null;
    if (status) return Boolean(status.configured || (status.paired && cloudClient.familyId));
    return typeof cloudClient.isLinked === 'function' && cloudClient.isLinked();
  }

  function cloudOrderRows(value) {
    if (Array.isArray(value)) return value;
    return value && Array.isArray(value.orders) ? value.orders : null;
  }

  function cloudErrorText(error) {
    const status = Number(error?.status || error?.statusCode);
    if (status === 401 || status === 403) {
      const evidence = error?.authEvidence;
      if (evidence?.present === 'true') return `邀请密钥未通过验证，请使用最新邀请链接重新配对。诊断：长度 ${evidence.length}，指纹 ${evidence.fingerprint || '不可用'}。`;
      if (evidence?.present === 'false') return '订单接口没有收到配对密钥。请把这张截图发给我，不要重填菜单。';
      return '邀请密钥未通过验证，请使用最新邀请链接重新配对。若仍然失败，请把这张截图发给我，接口未返回配对诊断。';
    }
    if (status === 404) return '订单服务或这张订单不存在，请核对部署地址。';
    const message = String(error?.message || error || '').trim();
    if (!message || /failed to fetch|networkerror|load failed/i.test(message)) return '网络或订单服务暂时不可用。';
    return message.slice(0, 120);
  }

  function renderSubmitState(dishCount = state.draft.length) {
    const linked = cloudIsPaired();
    const button = $('#submit-order');
    button.disabled = dishCount === 0 || cloudBusy;
    button.setAttribute('aria-busy', String(cloudBusy));
    button.innerHTML = `${cloudBusy ? '正在等待云端确认…' : linked ? '发送云订单给对方' : '提交菜单'}${icon('arrow')}`;
    $('#receipt-cloud-note').innerHTML = linked
      ? '已配对：提交只走云订单，收到服务器确认才算发送成功<br>评分和照片始终只留本机，不上传'
      : '未连接时只送到本机的厨房接单台<br>餐后评分和照片始终只留本机，不上传';
  }

  function cloudAmountText(amount, unit) {
    if (!Number.isFinite(amount)) return '适量';
    const rounded = Math.round(amount * 100) / 100;
    return `${new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(rounded)}${unit || ''}`;
  }

  function cloudRole(order) {
    return order?.role === 'chef' || order?.sourceRole === 'chef' ? 'chef' : 'guest';
  }

  function cloudRoleName(role) {
    return role === 'chef' ? '小八（做饭的人）' : '她（点菜的人）';
  }

  function cloudIngredients(recipe, people) {
    return (Array.isArray(recipe?.ingredients) ? recipe.ingredients : []).map(ingredient => {
      const base = Number.isFinite(ingredient?.baseAmount) ? ingredient.baseAmount : (Number.isFinite(ingredient?.amount) ? ingredient.amount : null);
      return {
        name: String(ingredient?.name || '未名食材'),
        amount: base === null ? null : base * people / 2,
        unit: String(ingredient?.unit || (base === null ? '适量' : '份')),
        group: String(ingredient?.group || 'pantry')
      };
    });
  }

  function cloudShopping(order) {
    const groups = new Map();
    (Array.isArray(order?.items) ? order.items : []).forEach(recipe => {
      cloudIngredients(recipe, clampPeople(order.people)).forEach(ingredient => {
        const key = `${ingredient.name}\u0000${ingredient.unit}\u0000${ingredient.group}`;
        if (!groups.has(key)) groups.set(key, { ...ingredient, amount: 0, flexible: false, sources: [] });
        const group = groups.get(key);
        if (ingredient.amount === null) group.flexible = true;
        else group.amount += ingredient.amount;
        if (!group.sources.includes(recipe.name)) group.sources.push(String(recipe.name || '未名菜谱'));
      });
    });
    return [...groups.values()];
  }

  function renderCloudStatus() {
    const linked = cloudIsPaired();
    const role = cloudClient?.role === 'chef' ? 'chef' : 'guest';
    const active = cloudOrders.filter(order => order && order.status !== 'done');
    const incoming = active.filter(order => cloudRole(order) !== role);
    $('#cloud-entry-count').hidden = incoming.length === 0 || cloudPhase !== 'online';
    $('#cloud-entry-count').textContent = incoming.length;
    $('#kitchen-cloud-count').textContent = active.length;
    $('#cloud-role-label').textContent = `本机身份：${cloudRoleName(role)}（${role}）。发送者只按提交身份区分，不做机器识别。`;
    const entryStatus = {
      unlinked: '未连接 · 查看配对说明与本机演示',
      loading: '正在连接并读取云订单…',
      online: `已连接 · ${incoming.length} 张对方待处理菜单`,
      error: '连接失败 · 菜单草稿仍保留，可重试'
    };
    $('#cloud-entry-status').textContent = entryStatus[cloudPhase] || entryStatus.unlinked;
    const status = $('#cloud-connection-status');
    status.dataset.state = cloudPhase;
    if (!linked || cloudPhase === 'unlinked') {
      status.textContent = '未连接：尚未配置订单服务，或尚未从家庭邀请链接配对。现在只能使用本机演示，不能确认对方是否有新菜单。';
    } else if (cloudPhase === 'loading') {
      status.textContent = '正在读取云订单；完成前不能确认对方是否有新菜单。';
    } else if (cloudPhase === 'error') {
      status.textContent = `云订单连接失败，不能确认对方是否有新单；菜单与备注仍保留。${cloudErrorMessage} 请点“重新刷新”或重试提交。`;
    } else {
      status.textContent = `已连接并收到服务器订单列表，共 ${cloudOrders.length} 张（${active.length} 张待处理）；同身份与本机订单也已明确标出。`;
    }
    $('#refresh-cloud-orders').hidden = !linked;
    $('#refresh-cloud-orders').disabled = cloudPhase === 'loading';
    $('#refresh-cloud-orders').setAttribute('aria-busy', String(cloudPhase === 'loading'));
    renderSubmitState();
  }

  function cloudOrderText(order) {
    const people = clampPeople(order.people);
    const lines = [
      `${cloudRoleName(cloudRole(order))}发来的云菜单`,
      `${people} 人吃饭 · ${cloudStatusText(order.status)} · ${formatDateTime(order.createdAt, true)}`,
      order.note ? `备注：${order.note}` : '备注：无',
      ''
    ];
    (Array.isArray(order.items) ? order.items : []).forEach((recipe, index) => {
      lines.push(`${index + 1}. ${recipe.name}${recipe.minutes ? `（约 ${Number(recipe.minutes)} 分钟）` : ''}`);
      if (recipe.description) lines.push(String(recipe.description));
      cloudIngredients(recipe, people).forEach(ingredient => {
        lines.push(`- ${ingredient.name}：${cloudAmountText(ingredient.amount, ingredient.unit)}｜${cloudGroupLabels[ingredient.group] || ingredient.group}`);
      });
      lines.push('');
    });
    lines.push('合并采购清单（同名、同类、同单位合并）：');
    cloudShopping(order).forEach(group => {
      const quantity = group.flexible && group.amount === 0 ? '适量' : `${cloudAmountText(group.amount, group.unit)}${group.flexible ? '，另加适量' : ''}`;
      lines.push(`- ${group.name}：${quantity}｜来自 ${group.sources.join('、')}`);
    });
    lines.push('食材基准：每道菜原始数据为 2 人份，按订单人数缩放；餐后照片和评分不在云端。');
    return lines.join('\n');
  }

  function cloudStatusText(status) {
    return status === 'accepted' ? '做饭中' : status === 'done' ? '已完成' : '待接收';
  }

  function renderCloudOrders() {
    renderCloudStatus();
    if (cloudPhase !== 'online') {
      $('#cloud-order-list').innerHTML = `<div class="cloud-orders-empty">${icon('ticket')}<p>${cloudPhase === 'loading' ? '正在等服务器返回订单…' : '没有可确认的云订单内容'}</p><small>这里不会把本机演示订单当成对方发送的新单。</small></div>`;
      return;
    }
    if (!cloudOrders.length) {
      $('#cloud-order-list').innerHTML = `<div class="cloud-orders-empty">${icon('ticket')}<p>云端还没有订单</p><small>从已配对的另一台设备提交后，可在这里重新刷新查看。</small></div>`;
      return;
    }
    const role = cloudClient?.role === 'chef' ? 'chef' : 'guest';
    $('#cloud-order-list').innerHTML = cloudOrders.map((order, orderIndex) => {
      const sourceRole = cloudRole(order);
      const fromOther = sourceRole !== role;
      const people = clampPeople(order.people);
      const heading = fromOther ? `${cloudRoleName(sourceRole)}发来的菜单` : `本机以${cloudRoleName(sourceRole)}身份发送的菜单`;
      const items = Array.isArray(order.items) ? order.items : [];
      const recipes = items.map((recipe, recipeIndex) => `<details class="cloud-recipe" ${orderIndex === 0 && recipeIndex === 0 ? 'open' : ''}>
        <summary><span><strong>${escapeHTML(recipe.name)}</strong><small>${(recipe.kind || getDish(recipe.recipeId)?.kind) === 'hotpot' ? '火锅' : '小菜'}${Number(recipe.minutes) > 0 ? ` · 约 ${Number(recipe.minutes)} 分钟` : ''}</small></span><span>逐道食材</span></summary>
        <p>${escapeHTML(recipe.description || '这道菜没有补充简介。')}</p>
        <ul>${cloudIngredients(recipe, people).map(ingredient => `<li><span>${escapeHTML(ingredient.name)}<small>${escapeHTML(cloudGroupLabels[ingredient.group] || ingredient.group)}</small></span><strong>${escapeHTML(cloudAmountText(ingredient.amount, ingredient.unit))}</strong></li>`).join('')}</ul>
      </details>`).join('');
      const shopping = cloudShopping(order).map(group => {
        const quantity = group.flexible && group.amount === 0 ? '适量' : `${cloudAmountText(group.amount, group.unit)}${group.flexible ? '，另加适量' : ''}`;
        return `<li><span><strong>${escapeHTML(group.name)}</strong><small>${escapeHTML(cloudGroupLabels[group.group] || group.group)} · 来自 ${escapeHTML(group.sources.join('、'))}</small></span><b>${escapeHTML(quantity)}</b></li>`;
      }).join('');
      const nextStatus = order.status === 'new' ? 'accepted' : order.status === 'accepted' ? 'done' : null;
      return `<article class="cloud-order-card" data-cloud-order="${escapeHTML(order.id)}">
        <div class="cloud-order-heading"><div><span class="cloud-source-role">${fromOther ? '对方菜单' : '本机同身份'} · ${escapeHTML(cloudRoleName(sourceRole))}</span><h3>${escapeHTML(heading)}</h3></div><span class="cloud-order-status is-${escapeHTML(order.status)}">${cloudStatusText(order.status)}</span></div>
        <p class="cloud-order-meta"><time>${formatDateTime(order.createdAt, true)}</time> · ${people} 人吃饭 · ${items.length} 项</p>
        <p class="cloud-order-note"><strong>口味备注：</strong>${escapeHTML(order.note || '这单没有特别备注')}</p>
        <div class="cloud-recipe-list">${recipes || '<p>这张订单没有可显示的菜谱。</p>'}</div>
        <details class="cloud-shopping" ${orderIndex === 0 ? 'open' : ''}><summary>整单合并采购清单 <span>不改写正在编辑的小票</span></summary><p>以每道菜 2 人份为基准 × ${people / 2}；同名、同类、同单位合并。</p><ul>${shopping}</ul></details>
        <div class="cloud-order-actions"><button class="button button-small button-quiet" type="button" data-cloud-copy="${escapeHTML(order.id)}">${icon('copy')}复制贴微信文字</button>${nextStatus ? `<button class="button button-small button-primary" type="button" data-cloud-action="${nextStatus}" data-cloud-id="${escapeHTML(order.id)}">${nextStatus === 'accepted' ? '收到，开始准备' : '标记云端已完成'}</button>` : ''}</div>
      </article>`;
    }).join('');
  }

  function acceptCloudResponse(result) {
    if (!result || result.ok === false || !result.order || typeof result.order.id !== 'string') throw new Error('服务器没有确认这次云订单操作。');
    const rows = cloudOrderRows(result);
    if (rows) cloudOrders = rows;
    cloudPhase = 'online';
    cloudErrorMessage = '';
    cloudLastUpdated = new Date().toISOString();
    renderCloudOrders();
    return result;
  }

  async function refreshCloudOrders() {
    if (!cloudIsPaired()) {
      cloudPhase = 'unlinked';
      renderCloudOrders();
      return;
    }
    cloudPhase = 'loading';
    renderCloudOrders();
    try {
      const result = await cloudClient.list();
      const rows = cloudOrderRows(result);
      if (!rows) throw new Error('服务器返回的订单列表格式不完整。');
      cloudOrders = rows;
      cloudPhase = 'online';
      cloudErrorMessage = '';
      cloudLastUpdated = new Date().toISOString();
    } catch (error) {
      cloudPhase = 'error';
      cloudErrorMessage = cloudErrorText(error);
    }
    renderCloudOrders();
  }

  function switchKitchenTab(tab, refresh = true) {
    const cloud = tab === 'cloud';
    $$('[data-kitchen-tab]').forEach(button => {
      const selected = (button.dataset.kitchenTab === 'cloud') === cloud;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $('#kitchen-local-panel').hidden = cloud;
    $('#cloud-orders-panel').hidden = !cloud;
    if (cloud && refresh) refreshCloudOrders();
  }

  async function handleCloudAction(id, status, button) {
    if (!cloudClient || !['accepted', 'done'].includes(status)) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      acceptCloudResponse(await cloudClient.action(id, status));
      showToast(status === 'accepted' ? '云端已确认收到，开始准备这顿饭' : '云端已确认完成；本机评分和照片未改动');
    } catch (error) {
      cloudPhase = 'error';
      cloudErrorMessage = cloudErrorText(error);
      renderCloudOrders();
      showToast(`云状态没有更新：${cloudErrorMessage}`);
    }
  }

  async function copyCloudOrder(id) {
    const order = cloudOrders.find(item => item.id === id);
    if (!order) return;
    const text = cloudOrderText(order);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (copied) {
      showToast('云菜单与采购清单已复制，可以贴到微信');
      return;
    }
    const manual = $('#cloud-manual-copy');
    manual.hidden = false;
    manual.textContent = '浏览器未允许自动复制，请复制下面已选中的完整文字：';
    const textarea = document.createElement('textarea');
    textarea.rows = 8;
    textarea.readOnly = true;
    textarea.value = text;
    manual.append(textarea);
    textarea.focus();
    textarea.select();
    showToast('自动复制不可用，已展开完整手动复制文字');
  }

  function handleCloudSubscription(event) {
    const type = typeof event === 'string' ? event : event?.type;
    if (event instanceof Error || type === 'error') {
      cloudPhase = 'error';
      cloudErrorMessage = cloudErrorText(event?.error || event);
      renderCloudOrders();
      return;
    }
    const rows = cloudOrderRows(event) || cloudOrderRows(event?.orders) || cloudOrderRows(event?.detail);
    if (rows || type === 'change') {
      if (rows) cloudOrders = rows;
      cloudPhase = 'online';
      cloudErrorMessage = '';
      cloudLastUpdated = new Date().toISOString();
      renderCloudOrders();
    }
  }

  async function initCloudOrders() {
    if (!window.ShaheOrderSync || typeof window.ShaheOrderSync.connect !== 'function') {
      cloudPhase = 'unlinked';
      renderCloudOrders();
      return;
    }
    try {
      cloudClient = await window.ShaheOrderSync.connect({ resolveRecipe: resolveCloudRecipe });
      if (cloudClient && typeof cloudClient.subscribe === 'function') cloudClient.subscribe(handleCloudSubscription);
      cloudPhase = cloudIsPaired() ? 'loading' : 'unlinked';
      renderCloudOrders();
      if (cloudPhase === 'loading') await refreshCloudOrders();
    } catch (error) {
      cloudPhase = 'error';
      cloudErrorMessage = cloudErrorText(error);
      renderCloudOrders();
    }
  }

  function finishSubmissionAnimation(token) {
    if (token !== successTimer) return;
    $('#submission-scene').classList.remove('is-receiving');
    $('#success-title').textContent = '菜单已提交';
    $('#success-actions').hidden = false;
  }

  function submitLocalOrder() {
    if (!state.draft.length) return;
    lastSubmissionWasCloud = false;
    const now = new Date().toISOString();
    const dishes = [...state.draft];
    const order = {
      id: localId('hc'),
      dishes: shoppingEntry(dishes).dishIds,
      people: state.people,
      note: state.note.trim(),
      createdAt: now,
      status: 'new'
    };
    state.orders.unshift(order);
    state.draft = [];
    state.note = '';
    syncShoppingScope();
    saveState();
    clearTimeout(successTimer);
    successTimer = null;
    renderAll();
    $('#success-copy').textContent = `${dishes.length} 道菜、${order.people} 位吃饭。菜单已提交到本机厨房。`;
    $('#success-title').textContent = '菜单已提交';
    $('#submission-scene').classList.add('is-receiving');
    $('#success-actions').hidden = true;
    openDialog('success-dialog', $('#submit-order'));
    if (reducedMotion.matches) {
      finishSubmissionAnimation(null);
      $('#success-copy').textContent = `${dishes.length} 道菜、${order.people} 位吃饭。去厨房点一下「收到」，小八就正式开工。`;
    } else {
      successTimer = window.setTimeout(() => {
        const timer = successTimer;
        finishSubmissionAnimation(timer);
        $('#success-copy').textContent = `${dishes.length} 道菜、${order.people} 位吃饭。去厨房点一下「收到」，小八就正式开工。`;
      }, 1050);
    }
  }

  async function submitOrder() {
    if (!state.draft.length || cloudBusy) return;
    $('#order-cloud-feedback').hidden = true;
    if (!cloudIsPaired()) {
      submitLocalOrder();
      return;
    }
    const dishes = [...state.draft];
    const people = state.people;
    cloudBusy = true;
    renderSubmitState();
    try {
      const result = await cloudClient.submit({ ids: dishes, people, note: state.note.trim() });
      acceptCloudResponse(result);
      state.draft = [];
      state.note = '';
      syncShoppingScope();
      saveState();
      renderAll();
      lastSubmissionWasCloud = true;
      $('#success-copy').textContent = `${dishes.length} 道菜、${people} 位吃饭。云订单已发送并收到服务器确认，对方可在“云端订单”中刷新查看。`;
      $('#success-title').textContent = '云订单已发送并收到';
      $('#submission-scene').classList.remove('is-receiving');
      $('#success-actions').hidden = false;
      clearTimeout(successTimer);
      successTimer = null;
      openDialog('success-dialog', $('#submit-order'));
    } catch (error) {
      cloudPhase = 'error';
      cloudErrorMessage = cloudErrorText(error);
      const feedback = $('#order-cloud-feedback');
      feedback.textContent = `云订单未确认发送，菜单、人数和备注均保留。重试会沿用同一 clientId 做幂等处理，不会改写成本地新单。${cloudErrorMessage}`;
      feedback.hidden = false;
      renderCloudOrders();
      showToast('云订单未发送成功，已保留整张菜单，可重试');
    } finally {
      cloudBusy = false;
      renderSubmitState();
    }
  }

  function openFeast(mealId, trigger) {
    pendingFeastMealId = mealId;
    clearTimeout(feastTimer);
    const meal = state.meals.find(item => item.id === mealId);
    $('#feast-copy').textContent = `${meal.dishes.map(getDish).filter(Boolean).map(dish => dish.name).join('、')}已经收进真实饭桌记录。小八揭开碗盖，陪你给这顿饭留个小星星。`;
    if (reducedMotion.matches) {
      openRating(mealId, trigger);
      return;
    }
    openDialog('feast-dialog', trigger);
    feastTimer = window.setTimeout(() => {
      if ($('#feast-dialog').open && pendingFeastMealId === mealId) openRating(mealId, trigger);
    }, 1800);
  }

  function handleOrderAction(orderId, action, trigger) {
    const order = state.orders.find(item => item.id === orderId);
    if (!order) return;
    if (action === 'accept' && order.status === 'new') {
      order.status = 'accepted';
      order.acceptedAt = new Date().toISOString();
      saveState();
      renderKitchen();
      showToast('小八收到小票，开始准备今晚的菜啦');
    }
    if (action === 'complete' && order.status === 'accepted') {
      const completedAt = new Date().toISOString();
      order.status = 'done';
      order.completedAt = completedAt;
      const meal = {
        id: localId('meal'),
        orderId: order.id,
        dishes: [...order.dishes],
        people: order.people,
        note: order.note,
        completedAt,
        rating: 0,
        review: '',
        photo: null
      };
      state.meals.unshift(meal);
      saveState();
      renderAll();
      openFeast(meal.id, trigger);
      showToast('菜单已保存。');
    }
  }

  function changePeople(delta) {
    const next = clampPeople(state.people + delta);
    if (next === state.people) return;
    state.people = next;
    syncShoppingScope(true);
    saveState();
    renderReceipt();
  }

  function bindEvents() {
    document.addEventListener('click', event => {
      const viewButton = event.target.closest('[data-view-target]');
      if (viewButton) {
        switchView(viewButton.dataset.viewTarget);
        return;
      }
      const dialogButton = event.target.closest('[data-open-dialog]');
      if (dialogButton) {
        openDialog(dialogButton.dataset.openDialog, dialogButton);
        return;
      }
      const closeButton = event.target.closest('.dialog-close');
      if (closeButton) {
        closeButton.closest('dialog')?.close();
        return;
      }
      const addButton = event.target.closest('[data-add-dish]');
      if (addButton) {
        toggleDish(addButton.dataset.addDish, addButton);
        return;
      }
      const removeButton = event.target.closest('[data-remove-dish]');
      if (removeButton) {
        toggleDish(removeButton.dataset.removeDish, removeButton);
        return;
      }
      const orderButton = event.target.closest('[data-order-action]');
      if (orderButton) {
        handleOrderAction(orderButton.dataset.orderId, orderButton.dataset.orderAction, orderButton);
        return;
      }
      const swapButton = event.target.closest('[data-random-swap]');
      if (swapButton) {
        swapRandomDish(Number(swapButton.dataset.randomSwap));
        return;
      }
      const ratingButton = event.target.closest('[data-rating]');
      if (ratingButton) {
        ratingValue = Number(ratingButton.dataset.rating);
        renderRatingStars();
        return;
      }
      const rateMealButton = event.target.closest('[data-rate-meal]');
      if (rateMealButton) {
        openRating(rateMealButton.dataset.rateMeal, rateMealButton);
        return;
      }
      const calendarDay = event.target.closest('[data-calendar-date]');
      if (calendarDay) {
        selectedDate = calendarDay.dataset.calendarDate;
        const [year, month, day] = selectedDate.split('-').map(Number);
        calendarCursor = new Date(year, month - 1, day);
        renderCalendar();
        return;
      }
      if (event.target.closest('#remove-photo')) {
        ratingPhoto = null;
        $('#meal-photo').value = '';
        renderPhotoPreview();
      }
    });

    document.addEventListener('change', event => {
      const checkbox = event.target.closest('[data-purchase-key]');
      if (!checkbox) return;
      const key = checkbox.dataset.purchaseKey;
      if (!buildShoppingList().some(item => item.key === key)) return;
      const checked = new Set(state.shopping.checked);
      if (checkbox.checked) checked.add(key);
      else checked.delete(key);
      state.shopping.checked = [...checked];
      saveState();
      checkbox.closest('.shopping-item').classList.toggle('is-purchased', checkbox.checked);
      checkbox.setAttribute('aria-label', `${checkbox.checked ? '已购买' : '待购买'}${checkbox.closest('.shopping-item').querySelector('strong').textContent}`);
      renderShoppingProgress();
    });

    $('#category-bar').addEventListener('click', event => {
      const button = event.target.closest('[data-category]');
      if (button) switchCategory(button.dataset.category);
    });
    $('#searchDishes').addEventListener('input', event => updateSearch(event.target.value));
    $('#clear-search').addEventListener('click', () => {
      $('#searchDishes').value = '';
      updateSearch('');
      $('#searchDishes').focus();
    });
    $('#menu-grid').addEventListener('click', event => {
      if (!event.target.closest('#empty-reset')) return;
      switchCategory('all');
      $('#searchDishes').focus();
    });
    $('#page-previous').addEventListener('click', () => changeMenuPage(-1));
    $('#page-next').addEventListener('click', () => changeMenuPage(1));
    $('#menu-show-all').addEventListener('click', () => {
      showAllRecipes = !showAllRecipes;
      currentMenuPage = 1;
      renderMenu();
      if (!showAllRecipes) $('#menu-grid').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    });

    $('#random-pick-dishes').addEventListener('click', () => pickRandomDishes('dishes'));
    $('#random-pick-hotpot').addEventListener('click', () => pickRandomDishes('hotpot'));
    $('#random-results').addEventListener('click', event => {
      if (event.target.closest('#random-again')) pickRandomDishes();
      if (event.target.closest('#add-random-all')) addRandomDishes(event.target.closest('#add-random-all'));
      if (event.target.closest('#random-show-all')) switchCategory('all');
    });

    $('#people-minus').addEventListener('click', () => changePeople(-1));
    $('#people-plus').addEventListener('click', () => changePeople(1));
    $('#order-note').addEventListener('input', event => {
      state.note = event.target.value.slice(0, 160);
      $('#note-count').textContent = state.note.length;
      saveState();
    });
    $('#order-form').addEventListener('submit', event => {
      event.preventDefault();
      submitOrder();
    });
    $('#start-order').addEventListener('click', () => $('#ordering').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' }));
    $('#receipt-shortcut').addEventListener('click', () => {
      switchView('menu', true);
      $('#receipt').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
    });
    $('#open-shopping').addEventListener('click', event => openShopping(event.currentTarget));
    $('#copy-shopping').addEventListener('click', copyShoppingList);
    $('.kitchen-sync-tabs').addEventListener('click', event => {
      const button = event.target.closest('[data-kitchen-tab]');
      if (button) switchKitchenTab(button.dataset.kitchenTab);
    });
    $('#open-cloud-orders').addEventListener('click', event => {
      switchKitchenTab('cloud');
      openDialog('kitchen-dialog', event.currentTarget);
    });
    $('#refresh-cloud-orders').addEventListener('click', refreshCloudOrders);
    $('#cloud-orders-panel').addEventListener('click', event => {
      const action = event.target.closest('[data-cloud-action]');
      if (action) handleCloudAction(action.dataset.cloudId, action.dataset.cloudAction, action);
      const copy = event.target.closest('[data-cloud-copy]');
      if (copy) copyCloudOrder(copy.dataset.cloudCopy);
    });
    $('#success-open-kitchen').addEventListener('click', event => {
      switchKitchenTab(lastSubmissionWasCloud ? 'cloud' : 'local');
      openDialog('kitchen-dialog', event.currentTarget);
    });
    $('#feast-rate').addEventListener('click', event => {
      clearTimeout(feastTimer);
      openRating(pendingFeastMealId, event.currentTarget);
    });

    $('#previous-month').addEventListener('click', () => {
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
      selectedDate = null;
      renderCalendar();
    });
    $('#next-month').addEventListener('click', () => {
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
      selectedDate = null;
      renderCalendar();
    });
    $('#today-button').addEventListener('click', () => {
      calendarCursor = startOfMonth(new Date());
      selectedDate = null;
      renderCalendar();
    });
    $('#clear-date-filter').addEventListener('click', () => {
      selectedDate = null;
      calendarCursor = startOfMonth(calendarCursor);
      renderCalendar();
    });

    $('#meal-photo').addEventListener('change', event => preparePhoto(event.target.files[0]));
    $('#rating-form').addEventListener('submit', event => {
      event.preventDefault();
      const meal = state.meals.find(item => item.id === ratingMealId);
      if (!meal) return;
      if (!ratingValue) {
        showToast('先点一颗小星星，再收好这一餐吧');
        $('#rating-star-buttons button')?.focus();
        return;
      }
      meal.rating = ratingValue;
      meal.review = $('#rating-review').value.trim().slice(0, 240);
      meal.photo = ratingPhoto;
      meal.ratedAt = new Date().toISOString();
      const saved = saveState();
      renderAll();
      $('#rating-dialog').close();
      switchView('calendar');
      showToast(saved ? '评分已保存。' : '评分已更新，但浏览器没有可靠保存');
    });

    $$('dialog').forEach(dialog => {
      dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog.id === 'feast-dialog') clearTimeout(feastTimer);
        const trigger = dialogTriggers.get(dialog);
        if (trigger && trigger.isConnected && !document.querySelector('dialog[open]')) setTimeout(() => trigger.focus({ preventScroll: true }), 0);
      });
    });
  }

  function init() {
    window.CustomDishes?.load().forEach(acceptCustomRecipe);
    if (!CATALOG_FILTERS.some(filter => filter.id === 'custom')) CATALOG_FILTERS.push({ id: 'custom', label: '自己加的菜', kind: null, tags: ['custom'] });
    window.CustomDishes?.connect('cream', ({ duplicate, recipe }, addToDraft) => {
      acceptCustomRecipe(recipe);
      currentCategory = duplicate ? (recipe.kind === 'hotpot' ? 'hotpot' : 'all') : 'custom';
      currentSearch = recipe.name;
      currentMenuPage = 1;
      showAllRecipes = false;
      if (addToDraft && !state.draft.includes(recipe.id)) toggleDish(recipe.id, document.querySelector(`[data-add-dish="${recipe.id}"]`));
      else {
        renderMenu();
        showToast(duplicate ? '这道菜已经在菜谱里了，已帮你找到。' : '已存进自己的菜谱，点“想吃”即可加入。');
      }
      document.querySelector(`[data-dish-card="${recipe.id}"]`)?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
    });
    syncShoppingScope();
    bindEvents();
    renderAll();
    initCloudOrders();
    requestAnimationFrame(() => document.body.classList.add('is-ready'));
  }

  init();
})();
