"use strict";

const LEGACY_STORAGE_KEY = "shahe-xiaowo-journal-c-v1";
const STORAGE_KEY = "shahe-xiaowo-journal-c-v2";
const SHOPPING_CATEGORIES = ["蔬菜菌菇", "肉蛋豆水产", "米面主食", "粮油调味"];
const INGREDIENT_GROUPS = { vegetable: "蔬菜菌菇", protein: "肉蛋豆水产", staple: "米面主食", pantry: "粮油调味" };
const FILTER_PRESETS = {
  quick: { label: "快手菜", tag: "quick" },
  meat: { label: "肉类", tag: "meat" },
  vegetable: { label: "素菜", tag: "vegetable" },
  "egg-tofu": { label: "蛋与豆制品", tag: "egg-tofu" },
  seafood: { label: "海鲜", tag: "seafood" },
  staple: { label: "主食", tag: "staple" },
  regional: { label: "地方风味", tag: "regional" },
  spicy: { label: "辣味", tag: "spicy" }
};
const LEGACY_INGREDIENT_CATEGORIES = {
  "蔬菜": "蔬菜菌菇",
  "菌菇干货": "蔬菜菌菇",
  "肉蛋": "肉蛋豆水产",
  "水产": "肉蛋豆水产",
  "豆制品": "肉蛋豆水产",
  "米面杂粮": "米面主食",
  "粮油调味": "粮油调味"
};
const STAPLE_OPTIONS = {
  none: { label: "不另加" },
  rice: { label: "配米饭", name: "大米", amountPerPerson: 100, unit: "克" },
  noodles: { label: "配鲜面", name: "鲜面条", amountPerPerson: 125, unit: "克" }
};
const foods = (rows) => rows.map(([name, baseAmount, unit, category = "粮油调味"]) => ({ name, baseAmount, unit, category }));
const LEGACY_DISHES = [
  { id: "tomato-egg", name: "番茄炒蛋", category: "快手小炒", minutes: 15, description: "番茄炒出软软汤汁，裹住金黄鸡蛋，酸甜开胃。", ingredients: foods([
    ["番茄", 2, "个", "蔬菜"], ["鸡蛋", 3, "个", "肉蛋"], ["小葱", 1, "根", "蔬菜"], ["食用油", 10, "毫升"], ["盐", 2, "克"], ["白糖", 1, "克"]
  ]) },
  { id: "mushroom-greens", name: "香菇青菜", category: "快手小炒", minutes: 12, description: "香菇鲜、青菜脆，简单一炒就是清爽的一盘。", ingredients: foods([
    ["上海青", 300, "克", "蔬菜"], ["鲜香菇", 120, "克", "菌菇干货"], ["蒜", 2, "瓣", "蔬菜"], ["食用油", 10, "毫升"], ["盐", 2, "克"]
  ]) },
  { id: "pepper-pork", name: "青椒肉丝", category: "快手小炒", minutes: 25, description: "青椒的清香配上嫩滑肉丝，锅气十足又下饭。", ingredients: foods([
    ["猪里脊", 250, "克", "肉蛋"], ["青椒", 2, "个", "蔬菜"], ["蒜", 2, "瓣", "蔬菜"], ["生姜", 5, "克", "蔬菜"], ["食用油", 10, "毫升"], ["生抽", 10, "毫升"], ["料酒", 10, "毫升"], ["淀粉", 5, "克"], ["盐", 2, "克"]
  ]) },
  { id: "mapo-tofu", name: "家常麻婆豆腐", category: "快手小炒", minutes: 25, description: "豆腐在浓郁酱汁里咕嘟入味，辣度可按备注调整。", ingredients: foods([
    ["北豆腐", 400, "克", "豆制品"], ["牛肉末", 80, "克", "肉蛋"], ["蒜", 2, "瓣", "蔬菜"], ["生姜", 5, "克", "蔬菜"], ["小葱", 1, "根", "蔬菜"], ["郫县豆瓣酱", 20, "克"], ["生抽", 10, "毫升"], ["食用油", 10, "毫升"], ["淀粉", 5, "克"], ["花椒粉", null, "适量"], ["辣椒粉", null, "适量"]
  ]) },
  { id: "cucumber-shrimp", name: "黄瓜虾仁", category: "快手小炒", minutes: 20, description: "弹嫩虾仁配清脆黄瓜，颜色轻轻巧巧，口味清爽。", ingredients: foods([
    ["虾仁", 200, "克", "水产"], ["黄瓜", 1, "根", "蔬菜"], ["蒜", 2, "瓣", "蔬菜"], ["生姜", 5, "克", "蔬菜"], ["食用油", 10, "毫升"], ["料酒", 10, "毫升"], ["盐", 2, "克"], ["白胡椒粉", null, "适量"]
  ]) },
  { id: "garlic-broccoli", name: "蒜蓉西兰花", category: "快手小炒", minutes: 15, description: "翠绿的西兰花拌上蒜香，给今晚添一盘绿色。", ingredients: foods([
    ["西兰花", 350, "克", "蔬菜"], ["蒜", 5, "瓣", "蔬菜"], ["食用油", 10, "毫升"], ["盐", 2, "克"]
  ]) },
  { id: "potato-beef", name: "土豆炖牛肉", category: "家常炖菜", minutes: 55, description: "牛肉慢慢炖软，土豆吸饱汤汁，适合慢慢等一锅。", ingredients: foods([
    ["牛腩", 500, "克", "肉蛋"], ["土豆", 2, "个", "蔬菜"], ["胡萝卜", 1, "根", "蔬菜"], ["洋葱", 0.5, "个", "蔬菜"], ["生姜", 10, "克", "蔬菜"], ["大葱", 1, "段", "蔬菜"], ["食用油", 10, "毫升"], ["生抽", 15, "毫升"], ["老抽", 5, "毫升"], ["料酒", 15, "毫升"], ["冰糖", 8, "克"], ["八角", 1, "个"], ["香叶", 2, "片"], ["盐", null, "适量"]
  ]) },
  { id: "mushroom-chicken", name: "香菇焖鸡", category: "家常炖菜", minutes: 45, description: "鸡肉和香菇一起焖得浓香，连汤汁都不想剩下。", ingredients: foods([
    ["鸡腿", 400, "克", "肉蛋"], ["鲜香菇", 200, "克", "菌菇干货"], ["青椒", 1, "个", "蔬菜"], ["生姜", 10, "克", "蔬菜"], ["蒜", 3, "瓣", "蔬菜"], ["食用油", 10, "毫升"], ["生抽", 15, "毫升"], ["老抽", 5, "毫升"], ["料酒", 15, "毫升"], ["冰糖", 5, "克"], ["盐", null, "适量"]
  ]) },
  { id: "corn-ribs-soup", name: "玉米胡萝卜排骨汤", category: "暖汤粥", minutes: 60, description: "玉米和胡萝卜的自然清甜，溜进热乎乎的汤里。", ingredients: foods([
    ["排骨", 400, "克", "肉蛋"], ["玉米", 1, "根", "蔬菜"], ["胡萝卜", 1, "根", "蔬菜"], ["生姜", 10, "克", "蔬菜"], ["小葱", 1, "根", "蔬菜"], ["料酒", 10, "毫升"], ["盐", null, "适量"], ["白胡椒粉", null, "适量"]
  ]) },
  { id: "pumpkin-porridge", name: "南瓜小米粥", category: "暖汤粥", minutes: 35, description: "把南瓜和小米煮至绵软。", ingredients: foods([
    ["南瓜", 250, "克", "蔬菜"], ["小米", 80, "克", "米面杂粮"], ["清水", 1200, "毫升", "粮油调味"], ["冰糖", null, "适量"]
  ]) },
  { id: "scallion-noodles", name: "葱油拌面", category: "面食", minutes: 20, description: "葱油慢慢熬香，趁热拌开每一根面条，简单而满足。", ingredients: foods([
    ["鲜面条", 250, "克", "米面杂粮"], ["小葱", 60, "克", "蔬菜"], ["食用油", 45, "毫升"], ["生抽", 30, "毫升"], ["老抽", 10, "毫升"], ["白糖", 8, "克"]
  ]) },
  { id: "pork-dumplings", name: "白菜猪肉煎饺", category: "面食", minutes: 30, description: "底部煎得金黄酥脆，咬开是白菜猪肉的鲜美馅心。", ingredients: foods([
    ["饺子皮", 300, "克", "米面杂粮"], ["猪肉馅", 250, "克", "肉蛋"], ["大白菜", 300, "克", "蔬菜"], ["小葱", 2, "根", "蔬菜"], ["生姜", 8, "克", "蔬菜"], ["生抽", 15, "毫升"], ["香油", 10, "毫升"], ["食用油", 15, "毫升"], ["盐", null, "适量"], ["白胡椒粉", null, "适量"]
  ]) }
];
function normaliseIngredient(ingredient) {
  const rawAmount = ingredient?.amount ?? ingredient?.baseAmount;
  const amount = typeof rawAmount === "number" && Number.isFinite(rawAmount) ? rawAmount : null;
  const group = Object.hasOwn(INGREDIENT_GROUPS, ingredient?.group) ? ingredient.group : "pantry";
  const legacyCategory = LEGACY_INGREDIENT_CATEGORIES[ingredient?.category];
  const category = SHOPPING_CATEGORIES.includes(ingredient?.category) ? ingredient.category : legacyCategory || INGREDIENT_GROUPS[group];
  return {
    ...ingredient,
    name: String(ingredient?.name || "未名食材"),
    amount,
    baseAmount: amount,
    unit: String(ingredient?.unit || (amount === null ? "适量" : "份")),
    group,
    category
  };
}

function normaliseRecipe(recipe) {
  if (!recipe || typeof recipe.id !== "string" || !recipe.id || typeof recipe.name !== "string" || !recipe.name) return null;
  const aliases = [recipe.aliases, recipe.alias, recipe.alternateNames, recipe.searchTerms].flatMap((value) => Array.isArray(value) ? value : value ? [value] : []).map(String);
  return {
    ...recipe,
    id: recipe.id,
    name: recipe.name,
    kind: recipe.kind === "hotpot" ? "hotpot" : "dish",
    category: String(recipe.category || "家常菜"),
    categoryName: String(recipe.categoryName || recipe.category || "家常菜"),
    minutes: Number.isFinite(Number(recipe.minutes)) ? Number(recipe.minutes) : 0,
    description: String(recipe.description || "今晚想吃点家常味道。"),
    image: typeof recipe.image === "string" ? recipe.image : "",
    aliases,
    tags: Array.isArray(recipe.tags) ? recipe.tags.map(String) : [],
    ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients.map(normaliseIngredient) : []
  };
}

function sharedRecipeRows() {
  if (Array.isArray(window.HOME_RECIPES) && window.HOME_RECIPES.length) return window.HOME_RECIPES;
  const sections = [window.HOME_DISHES, window.HOME_HOTPOTS].filter(Array.isArray).flat();
  if (sections.length) return sections;
  return window.HOME_RECIPE_BY_ID instanceof Map ? [...window.HOME_RECIPE_BY_ID.values()] : [];
}

const seenRecipeIds = new Set();
const CURRENT_DISHES = sharedRecipeRows().map(normaliseRecipe).filter((recipe) => {
  if (!recipe || seenRecipeIds.has(recipe.id)) return false;
  seenRecipeIds.add(recipe.id);
  return true;
});
const NORMALISED_LEGACY_DISHES = LEGACY_DISHES.map(normaliseRecipe).filter(Boolean);
const DISHES = CURRENT_DISHES.length ? CURRENT_DISHES : NORMALISED_LEGACY_DISHES.filter((dish) => dish.category !== "暖汤粥");
const CURRENT_BY_ID = new Map(DISHES.map((dish) => [dish.id, dish]));
const LEGACY_BY_ID = new Map(NORMALISED_LEGACY_DISHES.map((dish) => [dish.id, dish]));
const normalizeSearchText = (value) => String(value ?? "").normalize("NFKC").toLocaleLowerCase("zh-CN").replace(/\s+/g, "");
const isSoupDish = (dish) => dish.kind === "dish" && (/(汤|粥)/.test(`${dish.name}${dish.category}${dish.categoryName}`) || dish.tags.some((tag) => ["soup", "汤", "汤菜", "暖汤粥"].includes(tag)));

function normaliseFilter(raw, index) {
  const source = typeof raw === "string" ? { id: raw, label: raw } : raw && typeof raw === "object" ? raw : {};
  const criteria = {
    ...source,
    ...(source.criteria && typeof source.criteria === "object" ? source.criteria : {}),
    ...(source.match && typeof source.match === "object" ? source.match : {})
  };
  const candidate = String(criteria.id ?? criteria.key ?? criteria.value ?? `filter-${index}`);
  const label = String(source.label ?? source.name ?? source.title ?? FILTER_PRESETS[candidate]?.label ?? candidate);
  const isAll = ["all", "全部", "全部菜谱", "*"].includes(candidate) || ["全部", "全部菜谱"].includes(label);
  const id = isAll ? "all" : candidate;
  const asStrings = (value) => (Array.isArray(value) ? value : value !== undefined && value !== null ? [value] : []).filter((item) => typeof item === "string" || typeof item === "number").map(String);
  const tags = asStrings(criteria.tags ?? criteria.tag);
  const categories = asStrings(criteria.categories ?? criteria.category ?? criteria.categoryName);
  let kind = ["dish", "hotpot"].includes(criteria.kind) ? criteria.kind : null;
  if (["hotpot", "hotpots", "火锅"].includes(id)) kind = "hotpot";
  if (["dish", "dishes", "non-soup", "小菜", "非汤小菜"].includes(id)) kind = "dish";
  if (criteria.type === "kind" && ["dish", "hotpot"].includes(criteria.value)) kind = criteria.value;
  if (criteria.type === "tag") tags.push(...asStrings(criteria.value));
  if (criteria.type === "category") categories.push(...asStrings(criteria.value));
  if (typeof source.match === "string") {
    const [prefix, ...rest] = source.match.split(":");
    if (prefix === "kind" && ["dish", "hotpot"].includes(rest.join(":"))) kind = rest.join(":");
    else if (prefix === "tag" && rest.length) tags.push(rest.join(":"));
    else if (prefix === "category" && rest.length) categories.push(rest.join(":"));
    else tags.push(source.match);
  }
  if (!tags.length && !categories.length && FILTER_PRESETS[id]) tags.push(FILTER_PRESETS[id].tag);
  return {
    id,
    label: isAll ? "全部菜谱" : label,
    kind,
    tags: [...new Set(tags)],
    categories: [...new Set(categories)],
    nonSoup: Boolean(criteria.nonSoup) || ["dish", "dishes", "non-soup", "小菜", "非汤小菜"].includes(id)
  };
}

function buildMenuFilters() {
  const sharedFilters = Array.isArray(window.HOME_FILTERS) ? window.HOME_FILTERS : [];
  if (sharedFilters.length) {
    const filters = sharedFilters.map(normaliseFilter).filter((filter) => filter.id);
    const unique = [...new Map(filters.map((filter) => [filter.id, filter])).values()];
    if (!unique.some((filter) => filter.id === "all")) unique.unshift(normaliseFilter("all", 0));
    return unique;
  }
  const filters = [normaliseFilter("all", 0), normaliseFilter({ id: "dish", label: "非汤小菜" }, 1), normaliseFilter({ id: "hotpot", label: "火锅" }, 2)];
  const availableTags = new Set(DISHES.flatMap((dish) => dish.tags));
  Object.entries(FILTER_PRESETS).forEach(([id, preset]) => {
    if (availableTags.has(preset.tag)) filters.push(normaliseFilter({ id, label: preset.label, tag: preset.tag }, filters.length));
  });
  if (!availableTags.size) {
    const categories = [...new Set(DISHES.filter((dish) => dish.kind === "dish").map((dish) => dish.categoryName || dish.category).filter(Boolean))];
    categories.forEach((category) => filters.push(normaliseFilter({ id: `category:${category}`, label: category, category }, filters.length)));
  }
  return filters;
}

const MENU_FILTERS = buildMenuFilters();
const MENU_SEARCH_INDEX = new Map(DISHES.map((dish) => {
  const tagLabels = dish.tags.flatMap((tag) => {
    const filter = MENU_FILTERS.find((item) => item.tags.includes(tag));
    return [tag, filter?.id || "", filter?.label || FILTER_PRESETS[tag]?.label || ""];
  });
  const searchable = [dish.name, ...dish.aliases, dish.category, dish.categoryName, dish.description, ...dish.tags, ...tagLabels, ...dish.ingredients.map((ingredient) => ingredient.name)];
  return [dish.id, normalizeSearchText(searchable.join(" "))];
}));
const FORTUNES = ["随机选择已生成，可换一批或加入菜单。"];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const $ = (id) => document.getElementById(id);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character]));
const icon = (name, className = "") => `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const uid = () => window.crypto && typeof window.crypto.randomUUID === "function" ? window.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const dateFromISO = (iso) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};
const formatDate = (date) => `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
const shortDate = (iso) => {
  const date = dateFromISO(iso);
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日`;
};
const timeText = (iso) => dateFromISO(iso).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
const dishById = (id) => CURRENT_BY_ID.get(id) || LEGACY_BY_ID.get(id);
const kindLabel = (dish) => dish.kind === "hotpot" ? "火锅" : "小菜";
const summarizeItems = (ids) => {
  const dishes = ids.filter((id) => dishById(id)?.kind === "dish").length;
  const hotpots = ids.filter((id) => dishById(id)?.kind === "hotpot").length;
  return `${dishes} 小菜 + ${hotpots} 火锅`;
};

let activeCategory = "all";
let searchQuery = "";
let menuPage = 1;
let menuPageSize = 18;
let luckyIds = [];
let luckyMode = "dishes";
let luckyRevealed = [];
let luckyDrawToken = 0;
let luckyFortune = "";
let calendarCursor = new Date();
let currentMealId = null;
let toastTimer = null;
let orderPerformanceTimer = null;
let celebrationTimer = null;
let lastAddedIds = [];
let copyInProgress = false;
const lastFocused = new WeakMap();
let state = loadState();

function loadState() {
  const fallback = { version: 2, draft: [], people: 2, note: "", staple: "rice", orders: [], meals: [], shoppingChecks: {} };
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    const stored = JSON.parse(current === null ? localStorage.getItem(LEGACY_STORAGE_KEY) || "null" : current);
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return fallback;
    const draft = Array.isArray(stored.draft) ? [...new Set(stored.draft.filter((id) => dishById(id)))] : [];
    const people = Number.isFinite(Number(stored.people)) ? clamp(Math.round(Number(stored.people)), 1, 8) : 2;
    const orders = Array.isArray(stored.orders) ? stored.orders.filter((order) => order && typeof order.id === "string" && Array.isArray(order.dishes) && ["pending", "accepted"].includes(order.status)).map((order) => ({
      ...order,
      dishes: order.dishes.filter((id) => dishById(id)),
      people: clamp(Number(order.people) || 2, 1, 8),
      note: String(order.note || ""),
      createdAt: order.createdAt || new Date().toISOString()
    })).filter((order) => order.dishes.length) : [];
    const meals = Array.isArray(stored.meals) ? stored.meals.filter((meal) => meal && typeof meal.id === "string" && Array.isArray(meal.dishes) && meal.dishes.some((id) => dishById(id))).map((meal) => ({
      ...meal,
      dishes: meal.dishes.filter((id) => dishById(id)),
      note: String(meal.note || ""),
      completedAt: meal.completedAt || new Date().toISOString(),
      rating: clamp(Number(meal.rating) || 0, 0, 5),
      photo: meal.photo && typeof meal.photo.src === "string" && /^data:image\/(jpeg|png|webp);base64,/i.test(meal.photo.src) ? meal.photo : null
    })) : [];
    const rawChecks = stored.shoppingChecks && typeof stored.shoppingChecks === "object" && !Array.isArray(stored.shoppingChecks) ? stored.shoppingChecks : {};
    const shoppingChecks = Object.fromEntries(Object.entries(rawChecks).filter(([key, checked]) => typeof key === "string" && checked === true));
    const staple = Object.hasOwn(STAPLE_OPTIONS, stored.staple) ? stored.staple : "rice";
    return { version: 2, draft, people, note: String(stored.note || "").slice(0, 160), staple, orders, meals, shoppingChecks };
  } catch (error) {
    return fallback;
  }
}

function saveState(showError = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    if (showError) showToast("浏览器存储空间不够了，这次修改未能保存。可以换一张更小的照片再试。", 5500);
    return false;
  }
}

function ingredientSourceKey(dishId, ingredient) {
  return `${dishId}::${ingredient.name}::${ingredient.unit}::${ingredient.category}`;
}

function shoppingSources() {
  const sources = state.draft.flatMap((dishId) => {
    const dish = dishById(dishId);
    return dish ? dish.ingredients.map((ingredient) => ({
      ...ingredient,
      key: ingredientSourceKey(dishId, ingredient),
      dishId,
      dishName: dish.name,
      amount: ingredient.baseAmount === null ? null : ingredient.baseAmount * state.people / 2
    })) : [];
  });
  const staple = STAPLE_OPTIONS[state.staple];
  if (sources.length && state.staple !== "none") {
    sources.push({
      name: staple.name,
      unit: staple.unit,
      category: "米面主食",
      key: `staple::${state.staple}`,
      dishId: `staple-${state.staple}`,
      dishName: staple.label,
      amount: staple.amountPerPerson * state.people
    });
  }
  return sources;
}

function shoppingGroups() {
  const groups = new Map();
  shoppingSources().forEach((source) => {
    const key = `${source.name}::${source.unit}::${source.category}`;
    if (!groups.has(key)) groups.set(key, { key, name: source.name, unit: source.unit, category: source.category, amount: 0, sources: [] });
    const group = groups.get(key);
    group.sources.push(source);
    if (source.amount !== null) group.amount += source.amount;
  });
  return [...groups.values()].map((group) => ({ ...group, checked: group.sources.every((source) => state.shoppingChecks[source.key] === true) })).sort((a, b) => SHOPPING_CATEGORIES.indexOf(a.category) - SHOPPING_CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name, "zh-CN"));
}

function reconcileShoppingChecks(reset = false) {
  const activeKeys = new Set(shoppingSources().map((source) => source.key));
  const previousKeys = Object.keys(state.shoppingChecks);
  state.shoppingChecks = Object.fromEntries(reset ? [] : Object.entries(state.shoppingChecks).filter(([key, checked]) => checked === true && activeKeys.has(key)));
  return reset ? previousKeys.length > 0 : previousKeys.length !== Object.keys(state.shoppingChecks).length;
}

function formatAmount(amount) {
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1 }).format(Math.round(amount * 10) / 10);
}

function quantityText(group) {
  return group.unit === "适量" ? "适量" : `${formatAmount(group.amount)} ${group.unit}`;
}

function renderShopping() {
  const groups = shoppingGroups();
  const done = groups.filter((group) => group.checked).length;
  $("shoppingSummary").textContent = state.draft.length ? `${state.people} 人份 · ${groups.length} 项 · 已勾 ${done} 项` : "选菜后，自动算好食材和主食分量";
  $("shoppingIntro").innerHTML = state.draft.length ? `本次为 <strong>${summarizeItems(state.draft)}</strong>，共 <strong>${state.people} 人</strong>吃饭。小菜和火锅均按 2 人基准 × ${formatAmount(state.people / 2)}；同名、同类、同单位食材合并。` : "选菜后，这里会把小菜、火锅的食材按人数合并换算；米饭或鲜面也可以另行加购。";
  $("shoppingStaples").hidden = state.draft.length === 0;
  $("shoppingStaples").querySelectorAll("[data-staple]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.staple === state.staple));
  });
  $("stapleAmountNote").textContent = state.staple === "none" ? "不额外添加主食，锅内与菜式自带的食材仍会照人数计算。" : `${STAPLE_OPTIONS[state.staple].label}：每人 ${STAPLE_OPTIONS[state.staple].amountPerPerson} ${STAPLE_OPTIONS[state.staple].unit}，本次 ${STAPLE_OPTIONS[state.staple].amountPerPerson * state.people} ${STAPLE_OPTIONS[state.staple].unit}。`;
  $("shoppingProgress").hidden = groups.length === 0;
  $("shoppingProgress").innerHTML = groups.length ? `<span><strong>${done} / ${groups.length}</strong> 项已放进菜篮</span><progress max="${groups.length}" value="${done}" aria-label="采购勾选进度"></progress>` : "";
  $("shoppingEmpty").hidden = groups.length > 0;
  $("copyShopping").disabled = groups.length === 0 || copyInProgress;
  if (!groups.length) $("shoppingList").innerHTML = "";
  const quantified = groups.filter((group) => group.unit !== "适量");
  const flexible = groups.filter((group) => group.unit === "适量");
  const groupMarkup = (group) => `<li class="shopping-item ${group.checked ? "is-bought" : ""}">
    <label><input type="checkbox" data-shopping-group="${escapeHTML(group.key)}" ${group.checked ? "checked" : ""} aria-label="${group.checked ? "取消已购买" : "标记已购买"}：${escapeHTML(group.name)}，${escapeHTML(quantityText(group))}"><span class="shopping-check" aria-hidden="true">${icon("check")}</span><span class="shopping-item-copy"><strong>${escapeHTML(group.name)}</strong><small>来自${group.sources.map((source) => `${escapeHTML(source.dishName)} ${source.amount === null ? "适量" : `${formatAmount(source.amount)}${source.unit}`}`).join("、")}</small></span><span class="shopping-quantity">${escapeHTML(quantityText(group))}</span></label>
  </li>`;
  const categoryMarkup = SHOPPING_CATEGORIES.map((category) => {
    const categoryGroups = quantified.filter((group) => group.category === category);
    if (!categoryGroups.length) return "";
    return `<section class="shopping-category"><h3>${icon("basket")}${category}<span>${categoryGroups.length} 项 · 采购参考</span></h3><ul>${categoryGroups.map(groupMarkup).join("")}</ul></section>`;
  }).join("");
  $("shoppingList").innerHTML = `${categoryMarkup}${flexible.length ? `<section class="shopping-category flexible-seasonings"><h3>${icon("note")}随口味添加<span>${flexible.length} 项</span></h3><p>这些不做克数硬换算：按家人熟悉的口味和家中库存取用，买回来也不会勉强用完。</p><ul>${flexible.map(groupMarkup).join("")}</ul></section>` : ""}`;
}

function shoppingFeedback(message, isError = false) {
  $("shoppingCopyStatus").textContent = message;
  $("shoppingCopyStatus").classList.toggle("is-error", isError);
  showToast(message, isError ? 4800 : 3100);
}

function shoppingText() {
  const groups = shoppingGroups();
  const lines = [
    `小八的纸胶带采购单（${state.people} 人份）`,
    `今晚：${state.draft.map((id) => dishById(id)?.name).filter(Boolean).join("、")}`, 
    `小菜和火锅食材按 2 人基准 × ${formatAmount(state.people / 2)}；额外主食：${STAPLE_OPTIONS[state.staple].label}。`,
    "同名、同类、同单位已合并，适量食材不硬凑克数。", ""
  ];
  SHOPPING_CATEGORIES.forEach((category) => {
    const categoryGroups = groups.filter((group) => group.category === category && group.unit !== "适量");
    if (!categoryGroups.length) return;
    lines.push(`【${category}】`);
    categoryGroups.forEach((group) => lines.push(`${group.checked ? "[已购]" : "[ ]"} ${group.name} ${quantityText(group)}（来自${group.sources.map((source) => source.dishName).join("、")}）`));
    lines.push("");
  });
  const flexible = groups.filter((group) => group.unit === "适量");
  if (flexible.length) {
    lines.push("【随口味与家中库存取用 · 不硬凑克数】");
    flexible.forEach((group) => lines.push(`${group.checked ? "[已备]" : "[ ]"} ${group.name} 适量（来自${group.sources.map((source) => source.dishName).join("、")}）`));
  }
  return lines.join("\n");
}

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const scratch = document.createElement("textarea");
  scratch.value = text;
  scratch.setAttribute("readonly", "");
  scratch.setAttribute("aria-hidden", "true");
  Object.assign(scratch.style, { position: "fixed", left: "0", top: "0", width: "1px", height: "1px", opacity: "0" });
  $("shoppingDialog").append(scratch);
  try {
    scratch.focus({ preventScroll: true });
    scratch.select();
    scratch.setSelectionRange(0, scratch.value.length);
    return typeof document.execCommand === "function" && document.execCommand("copy");
  } catch (error) {
    return false;
  } finally {
    scratch.remove();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  }
}

async function copyShoppingList() {
  if (copyInProgress) return;
  if (!state.draft.length) {
    shoppingFeedback("先选几道菜，才有可以带走的采购单。", true);
    return;
  }
  const text = shoppingText();
  copyInProgress = true;
  $("copyShopping").disabled = true;
  $("shoppingCopyStatus").textContent = "正在把清单放到剪贴板……";
  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        $("manualCopy").hidden = true;
        shoppingFeedback("采购清单复制好了，去贴给家人吧。");
        return;
      } catch (error) {
        if (!legacyCopy(text)) throw error;
        $("manualCopy").hidden = true;
        shoppingFeedback("已用浏览器兼容方式复制采购清单。");
        return;
      }
    }
    if (legacyCopy(text)) {
      $("manualCopy").hidden = true;
      shoppingFeedback("已用浏览器兼容方式复制采购清单。");
    } else {
      $("manualCopyText").value = text;
      $("manualCopy").hidden = false;
      $("manualCopyText").focus({ preventScroll: true });
      $("manualCopyText").select();
      shoppingFeedback("自动复制未完成，请手动复制已经选好的清单文字。", true);
    }
  } catch (error) {
    $("manualCopyText").value = text;
    $("manualCopy").hidden = false;
    $("manualCopyText").focus({ preventScroll: true });
    $("manualCopyText").select();
    shoppingFeedback("剪贴板权限没有开放，请手动复制已经选好的清单文字。", true);
  } finally {
    copyInProgress = false;
    $("copyShopping").disabled = state.draft.length === 0;
  }
}

function openShoppingDialog() {
  renderShopping();
  $("shoppingCopyStatus").textContent = "";
  $("shoppingCopyStatus").classList.remove("is-error");
  $("manualCopy").hidden = true;
  openModal($("shoppingDialog"));
}

function showToast(message, duration = 3100) {
  clearTimeout(toastTimer);
  $("toast").textContent = message;
  $("toast").classList.add("is-visible");
  toastTimer = setTimeout(() => $("toast").classList.remove("is-visible"), duration);
}

const DISH_PHOTOS = {
  "tomato-egg": ["tomato-egg.webp", "番茄炒蛋实拍"],
  "mushroom-greens": ["mushroom-greens.webp", "香菇青菜实拍"],
  "pepper-pork": ["pepper-pork.webp", "青椒肉丝实拍"],
  "mapo-tofu": ["mapo-tofu.webp", "麻婆豆腐实拍"],
  "cucumber-shrimp": ["cucumber-shrimp.webp", "虾仁与黄瓜食材实拍"],
  "garlic-broccoli": ["broccoli.webp", "西兰花与蒜末食材实拍"],
  "potato-beef": ["tomato-beef.webp", "土豆炖牛肉与蔬菜实拍"],
  "mushroom-chicken": ["cream-chicken.webp", "鸡肉口蘑奶油酱实拍"],
  "corn-ribs-soup": ["corn-rib-soup.webp", "甜玉米食材实拍"],
  "pumpkin-porridge": ["pumpkin-porridge.webp", "金黄色小米粥实拍"],
  "scallion-noodles": ["scallion-noodles.webp", "葱油拌面实拍"],
  "pork-dumplings": ["fried-dumplings.webp", "金黄煎饺实拍"]
};

function dishArt(dish, small = false) {
  if (dish.image) {
    const alt = dish.imageAlt || (dish.image.endsWith("hotpot-ingredients.webp") ? `火锅食材与涮锅场景参考图，用于${dish.name}` : `${dish.name}菜品参考图`);
    return `<img class="${small ? "lucky-art" : "dish-art"} dish-photo" src="${escapeHTML(dish.image)}" width="1200" height="900" loading="lazy" decoding="async" alt="${escapeHTML(alt)}">`;
  }
  const photo = DISH_PHOTOS[dish.id];
  if (photo) return `<img class="${small ? "lucky-art" : "dish-art"} dish-photo" src="assets/dishes/${photo[0]}" width="960" height="720" loading="lazy" decoding="async" alt="${photo[1]}：${escapeHTML(dish.name)}">`;
  const title = `${dish.name}的手绘菜品图`;
  const food = {
    "tomato-egg": `<path d="m42 46 13-14 14 9-4 17-16 4Z" fill="#db6f51"/><path d="m84 34 15-6 12 13-6 15-18-3Z" fill="#e47d52"/><path d="m41 62 12-5 12 10-4 13-17-3Z" fill="#cb5b49"/><path d="m56 37 12-11 12 7-4 11-16 2Zm17 24 10-12 15 9-7 17-15-4Z" fill="#f2ce72"/><path d="m48 53 11-5 8 9-12 9-10-5Zm44 4 8-4 9 9-7 7-10-4Z" fill="#ffe0a0"/><path d="m78 28 3-8 7-1-1 8" fill="#72936b"/>`,
    "mushroom-greens": `<path d="M42 61q-12-8-3-15 11-2 14 9-5 10-11 6Zm44-3q-13-10-4-17 14-2 16 12-6 9-12 5Z" fill="#7da660"/><path d="m54 58 14-8 7 26-9 3Zm16-18 9-6 12 36-9 3Z" fill="#a8c879"/><path d="M41 39q-1-13 15-13t17 13Z" fill="#9c7356"/><path d="m51 38 4 16h8l2-16" fill="#d5b987"/><path d="M79 66q-1-10 12-10t13 10Z" fill="#ae7d57"/><path d="m88 65 3 13h6l1-13" fill="#dcc39b"/>`,
    "pepper-pork": `<path d="m39 53 29-18 5 8-28 19Zm29 21 31-23 5 6-30 23Z" fill="#7f9d59"/><path d="m41 65 21-22 5 5-21 22Zm35-20 24-10 4 8-25 9Z" fill="#a8bb66"/><path d="m53 62 17-8 6 6-16 9Zm20-24 17 1 1 6-17 1Zm1 35 12-15 6 4-11 16Z" fill="#ba8262"/><path d="m50 47 8-5m-5 31 20-6m15-21 10 3m-20 28 8-8" stroke="#e8ad82" fill="none"/>`,
    "mapo-tofu": `<path d="M32 42q14-17 37-14t40 18q-3 28-39 32T32 42Z" fill="#b76849"/><path d="m43 38 15-3 5 14-15 5Zm25-8 13 3-1 16-14-2Zm18 16 14-4 6 15-16 5ZM36 60l16-4 6 15-16 2Zm28 1 16-2 3 15-17 4Z" fill="#f3dfb4"/><path d="m50 40 2 4m25-7 1 4m14 11 4 1m-51 14 5 1m25-1 3 1" stroke="#fff0cc"/>`,
    "cucumber-shrimp": `<path d="m37 46 13-5 4 11-13 5Zm48 13 14-5 4 11-15 5Zm4-27 11-2 2 11-12 2Z" fill="#b7cb72"/><path d="m45 65q-9-13 3-18 17-3 22 15l-8 5q-4-11-10-10l-1 8q4 6 11 2l4 7q-13 7-20-9Z" fill="#eaaa83"/><path d="M72 47q-5-13 8-17 17-1 18 16l-8 3q-2-10-9-9l1 8q5 4 11-1l3 7q-13 8-24-6Z" fill="#efb592"/><path d="m43 48 5 7m28-21 6 7M52 72l8-2" stroke="#f9d5b7" fill="none"/>`,
    "garlic-broccoli": `<path d="m65 50 10-1 6 29-15 2Z" fill="#b0c978"/><path d="M63 56Q37 57 39 41q2-9 11-7 1-13 15-12 12 0 14 11 14-1 16 11 3 14-19 15Z" fill="#6e9a62"/><path d="M41 39q6 5 12-3m3-10q5 7 11 2m-8 19q6 2 7-7m15-10q-2 8 5 11" fill="#83ae6a"/><path d="m44 66 7-2 3 5-7 2Zm52-5 6-1 1 5-6 1Zm-5 11 4-2 3 4-5 2Z" fill="#f2e2b2"/>`,
    "potato-beef": `<path d="M30 47q11-23 41-20t40 25q-6 28-41 28T30 47Z" fill="#a57551"/><path d="m39 44 18-8 9 14-16 9Zm31-13 17 3-1 17-17 2Zm-4 29 18-4 7 12-15 7Zm27-7 13-2 4 12-12 5Z" fill="#76503d"/><path d="m49 61 12-4 7 9-9 11-12-7Zm40-32 10-1 6 10-11 5Zm16 24 8-4 4 8-9 7Z" fill="#e6bc6d"/><path d="m66 46 9-3 4 7-10 4" fill="#d9824c"/>`,
    "mushroom-chicken": `<path d="M31 45q7-20 39-20t42 25q-5 28-41 28T31 45Z" fill="#c79562"/><path d="M42 65q5-24 24-30 8-3 10 3l-3 9q-12 12-13 26-13 6-18-8Z" fill="#e6be85"/><path d="M44 66q5 4 10 4l5-9" fill="#f2d29f"/><path d="M73 35q0-12 16-12t16 12Z" fill="#886047"/><path d="m84 34 1 16h9l3-16" fill="#d2b182"/><path d="m73 63 11-11 13 8-7 15-13-1Z" fill="#bb8053"/><path d="m33 48 10-4 4 9-9 5Z" fill="#a7ae68"/>`,
    "corn-ribs-soup": `<path d="M29 44q10-18 42-18t41 19q-7 31-42 32T29 44Z" fill="#eed693"/><g fill="#f2c55e"><ellipse cx="50" cy="38" rx="5" ry="4"/><ellipse cx="61" cy="37" rx="5" ry="4"/><ellipse cx="49" cy="48" rx="5" ry="4"/><ellipse cx="60" cy="47" rx="5" ry="4"/></g><path d="m38 58 15-5 8 10-10 10-12-6Z" fill="#e7e1c3"/><path d="m41 59 8-2m-3 10 8-3" stroke="#c1a589"/><path d="m83 42 11-4 8 12-9 7-10-7Z" fill="#dc8856"/><path d="m75 60 15-4 9 9-11 8-12-6Z" fill="#f1e0bd"/><path d="m79 62 9-2m-5 7 8-2" stroke="#c1a589"/>`,
    "pumpkin-porridge": `<path d="M27 44q10-19 44-19t43 21q-10 31-44 31T27 44Z" fill="#edcf75"/><g fill="#f7dda0"><circle cx="44" cy="38" r="2"/><circle cx="58" cy="32" r="2"/><circle cx="83" cy="37" r="2"/><circle cx="98" cy="47" r="2"/><circle cx="65" cy="64" r="2"/><circle cx="42" cy="57" r="2"/></g><path d="m58 44 13-4 7 10-6 10-14-4Z" fill="#e5a252"/><path d="m77 57 12-2 6 11-9 7-10-6Z" fill="#dfa04d"/><path d="M57 60q2 6 7 7" fill="none" stroke="#b59445"/>`,
    "scallion-noodles": `<path d="M31 43q12-17 39-17t40 19q-5 30-40 31T31 43Z" fill="#d6ad66"/><g fill="none" stroke="#f2d393" stroke-width="3"><path d="M35 40q18-13 31 3t28-3M32 48q14-11 25 2t29 0 19 1M39 58q12-13 26 1t28-1M45 66q15-9 29 1t22-1"/></g><path d="m40 32 9 5m24-8-5 9m29 1-10 4M58 57l8 5m23-3 6 4" stroke="#688455" stroke-width="4"/><path d="m60 35 11 9m-26 7 10 4m19 18 11-6" stroke="#8b5837" stroke-width="4"/>`,
    "pork-dumplings": `<path d="M27 67q-2-29 24-35 26 11 28 33-23 17-52 2Z" fill="#f1dab1"/><path d="M28 68q22 14 50-2" fill="#c89759"/><path d="M37 45l4 6m5-11 4 7m7-5 3 8m6-5 3 8" stroke="#c5aa7a" fill="none"/><path d="M62 59q-2-30 24-35 26 11 28 33-23 17-52 2Z" fill="#f5e2bd"/><path d="M63 60q22 14 50-2" fill="#d0a365"/><path d="M71 37l4 6m6-13 4 7m7-5 3 8m7-3 2 7" stroke="#c5aa7a" fill="none"/>`
  }[dish.id] || "";
  if (!food) return `<div class="${small ? "lucky-art" : "dish-art"} dish-art-fallback" role="img" aria-label="${escapeHTML(dish.name)}，暂无成品照片"><span>${escapeHTML(dish.name)}</span><small>暂无成品照</small></div>`;
  return `<svg class="${small ? "lucky-art" : "dish-art"}" viewBox="0 0 140 112" role="img" aria-label="${escapeHTML(title)}"><ellipse cx="70" cy="99" rx="42" ry="5" fill="#8e79501c"/><path d="M17 46h106q-3 45-47 51h-12Q20 92 17 46Z" fill="#f8f6e9" stroke="#8f8068" stroke-width="1.7"/><path d="M21 58q13 24 41 31" fill="none" stroke="#d3e0dc" stroke-width="4" stroke-linecap="round"/><ellipse cx="70" cy="45" rx="53" ry="24" fill="#fffaf0" stroke="#8f8068" stroke-width="1.7"/><g stroke="#8c705133" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">${food}</g><path d="M105 79q15-2 12-13-1-7-8-7" fill="none" stroke="#8f8068" stroke-width="2"/></svg>`;
}

function dishStats(id) {
  let count = 0;
  let latest = null;
  state.meals.forEach((meal) => {
    if (!meal.dishes.includes(id)) return;
    count += 1;
    if (!latest || dateFromISO(meal.completedAt) > dateFromISO(latest)) latest = meal.completedAt;
  });
  return { count, latest };
}

function filterMatches(dish, filter) {
  if (!filter || filter.id === "all") return true;
  if (filter.nonSoup && isSoupDish(dish)) return false;
  if (filter.kind && dish.kind !== filter.kind) return false;
  const tags = new Set(dish.tags.map(normalizeSearchText));
  Object.entries(FILTER_PRESETS).forEach(([id, preset]) => {
    if (dish.tags.includes(id) || dish.tags.includes(preset.label)) {
      tags.add(normalizeSearchText(id));
      tags.add(normalizeSearchText(preset.tag));
    }
  });
  const categories = [dish.category, dish.categoryName].map(normalizeSearchText).filter(Boolean);
  const categoryMatches = (needle) => {
    const query = normalizeSearchText(needle);
    return categories.some((category) => category === query || (query.length > 1 && category.includes(query)));
  };
  if (!filter.kind && !filter.tags.length && !filter.categories.length) {
    return [filter.id, filter.label].some((needle) => tags.has(normalizeSearchText(needle)) || categoryMatches(needle));
  }
  if (filter.tags.length && !filter.tags.some((tag) => tags.has(normalizeSearchText(tag)))) return false;
  if (filter.categories.length && !filter.categories.some(categoryMatches)) return false;
  return true;
}

function matchesMenuSearch(dish, query = searchQuery) {
  const terms = String(query).trim().split(/\s+/).map(normalizeSearchText).filter(Boolean);
  const index = MENU_SEARCH_INDEX.get(dish.id) || "";
  return terms.every((term) => index.includes(term));
}

function filteredMenuDishes(filterId = activeCategory, query = searchQuery) {
  const filter = MENU_FILTERS.find((item) => item.id === filterId) || MENU_FILTERS[0];
  return DISHES.filter((dish) => filterMatches(dish, filter) && matchesMenuSearch(dish, query));
}

function renderFilterButtons() {
  $("categoryFilters").innerHTML = MENU_FILTERS.map((filter) => `<button class="filter-button" type="button" data-category="${escapeHTML(filter.id)}" aria-pressed="${filter.id === activeCategory}">${escapeHTML(filter.label)}<span data-filter-count>${filteredMenuDishes(filter.id).length}</span></button>`).join("");
}

function renderMenu() {
  if (!MENU_FILTERS.some((filter) => filter.id === activeCategory)) activeCategory = "all";
  $("categoryFilters").querySelectorAll("[data-category]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
    const count = button.querySelector("[data-filter-count]");
    if (count) count.textContent = String(filteredMenuDishes(button.dataset.category).length);
  });
  const matching = filteredMenuDishes();
  const total = matching.length;
  const totalPages = menuPageSize === "all" ? 1 : Math.max(1, Math.ceil(total / menuPageSize));
  menuPage = clamp(menuPage, 1, totalPages);
  const start = menuPageSize === "all" ? 0 : (menuPage - 1) * menuPageSize;
  const visible = menuPageSize === "all" ? matching : matching.slice(start, start + menuPageSize);
  const dishTotal = matching.filter((dish) => dish.kind === "dish").length;
  const hotpotTotal = matching.filter((dish) => dish.kind === "hotpot").length;
  const range = total ? ` · 第 ${start + 1}–${start + visible.length} 道` : "";
  $("menuResultCount").textContent = `${searchQuery.trim() ? "找到" : "共"} ${total} 道（${dishTotal} 小菜 / ${hotpotTotal} 火锅）${range}`;
  $("clearMenuSearch").hidden = !searchQuery;
  $("menuEmpty").hidden = total > 0;
  $("menuEmptyTitle").textContent = searchQuery.trim() ? `没有找到“${searchQuery.trim()}”` : "这一分类暂时没有菜谱";
  $("menuEmptyText").textContent = searchQuery.trim() ? "换个食材或分类试试，也可以清除搜索接着挑。" : "看看全部菜谱，换一道今晚想吃的。";
  $("emptyClearSearch").textContent = searchQuery.trim() ? "清除搜索" : "查看全部菜谱";
  $("dishGrid").innerHTML = visible.map((dish) => {
    const added = state.draft.includes(dish.id);
    const stats = dishStats(dish.id);
    return `<article class="dish-card ${dish.kind === "hotpot" ? "is-hotpot" : ""}" data-dish="${escapeHTML(dish.id)}">
      ${dishArt(dish)}
      <div class="dish-info">
        <div class="dish-heading"><h3>${escapeHTML(dish.name)}</h3><span class="dish-category">${escapeHTML(dish.categoryName || dish.category || kindLabel(dish))}</span></div>
        <p class="dish-description">${escapeHTML(dish.description)}</p>
        <div class="dish-meta">${icon(dish.kind === "hotpot" ? "pot" : "clock")}<span>约 ${dish.minutes || "—"} 分钟</span></div>
      </div>
      <div class="dish-footer">
        <span class="dish-history">${stats.count ? `已做过 ${stats.count} 次<br>上次 ${shortDate(stats.latest)} ${timeText(stats.latest)}` : "还没做过 · 等你开第一笔"}</span>
        <button class="add-dish ${added ? "is-added" : ""}" type="button" data-add="${escapeHTML(dish.id)}" aria-pressed="${added}" aria-label="${added ? "从今晚菜单移除" : "加入今晚菜单"}：${escapeHTML(dish.name)}">${icon(added ? "check" : "plus")}<span>${added ? "已加入" : "想吃"}</span></button>
      </div>
    </article>`;
  }).join("");
  $("menuPagination").hidden = totalPages <= 1;
  $("menuPagination").innerHTML = totalPages <= 1 ? "" : `<button type="button" data-menu-page="${menuPage - 1}" ${menuPage === 1 ? "disabled" : ""} aria-label="上一页菜谱">${icon("arrow-left")}上一页</button><div>${Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => `<button type="button" data-menu-page="${page}" ${page === menuPage ? "aria-current=\"page\"" : ""} aria-label="第 ${page} 页">${page}</button>`).join("")}</div><button type="button" data-menu-page="${menuPage + 1}" ${menuPage === totalPages ? "disabled" : ""} aria-label="下一页菜谱">下一页${icon("arrow-right")}</button>`;
}

function clearMenuSearch(resetCategory = false) {
  searchQuery = "";
  if (resetCategory) activeCategory = "all";
  menuPage = 1;
  $("menuSearch").value = "";
  renderMenu();
  $("menuSearch").focus({ preventScroll: true });
}

function renderDraft() {
  const total = state.draft.length;
  $("draftCount").textContent = total ? summarizeItems(state.draft) : "0 项";
  $("draftEmpty").hidden = total > 0;
  renderSubmitState(total);
  $("draftList").innerHTML = state.draft.map((id) => {
    const dish = dishById(id);
    return `<li class="draft-item ${dish.kind === "hotpot" ? "is-hotpot" : ""} ${lastAddedIds.includes(id) ? "is-new" : ""}" data-draft-dish="${escapeHTML(dish.id)}"><div class="draft-item-name"><span><strong>${dish.name}</strong><small>${kindLabel(dish)} · 约 ${dish.minutes} 分钟</small></span></div><button class="remove-draft" type="button" data-remove="${dish.id}" aria-label="从今晚菜单移除${dish.name}">${icon("close")}</button></li>`;
  }).join("");
  $("peopleValue").textContent = `${state.people} 人`;
  $("peopleValue").value = `${state.people} 人`;
  $("peopleMinus").disabled = state.people <= 1;
  $("peoplePlus").disabled = state.people >= 8;
  if ($("orderNote").value !== state.note) $("orderNote").value = state.note;
}

function renderKitchen() {
  const activeOrders = state.orders.filter((order) => ["pending", "accepted"].includes(order.status));
  $("kitchenTabCount").hidden = activeOrders.length === 0;
  $("kitchenTabCount").textContent = String(activeOrders.length);
  $("kitchenOrderCount").textContent = `${activeOrders.length} 张`;
  if (!activeOrders.length) {
    $("kitchenOrders").innerHTML = `<div class="empty-note" style="grid-column:1/-1">${icon("pot")}<strong>冰箱上还没有新菜单</strong>去「今晚吃什么」选好几道菜，再把便签贴过来吧。<br><button class="text-button" type="button" data-switch-menu>去点菜 ${icon("arrow-right")}</button></div>`;
  } else {
    $("kitchenOrders").innerHTML = activeOrders.map((order) => {
      const accepted = order.status === "accepted";
      const reference = order.reference || `菜单第 ${order.id.slice(0, 4).toUpperCase()} 单`;
      return `<article class="order-ticket">
        <span class="washi-tape ${accepted ? "tape-blue" : "tape-pink"}" aria-hidden="true"></span>
        <div class="order-top"><h3>${escapeHTML(reference)}</h3><span class="order-status ${accepted ? "accepted" : ""}">${accepted ? "正在做" : "待接单"}</span></div>
        <p class="order-time">${shortDate(order.createdAt)} ${timeText(order.createdAt)} 写下 · ${order.people} 人吃饭</p>
        <ol class="order-dishes">${order.dishes.map((id) => `<li><span>${dishById(id).name}</span><small>${kindLabel(dishById(id))}</small></li>`).join("")}</ol>
        ${order.note ? `<p class="order-note"><strong>口味小字：</strong>${escapeHTML(order.note)}</p>` : `<p class="order-note"><strong>口味小字：</strong>这单没有特别备注</p>`}
        <div class="order-actions">
          ${accepted ? `<button class="order-action" type="button" data-order-action="complete" data-id="${escapeHTML(order.id)}">${icon("rice")}开饭啦 · 记入手帐</button>` : `<button class="order-action accept" type="button" data-order-action="accept" data-id="${escapeHTML(order.id)}">${icon("pot")}接下这单，开始做饭</button>`}
        </div>
      </article>`;
    }).join("");
  }
  const today = dateKey();
  const completedToday = state.meals.filter((meal) => dateKey(dateFromISO(meal.completedAt)) === today);
  $("completedOrders").innerHTML = completedToday.length ? completedToday.map((meal) => `<article class="completed-order"><p>${meal.dishes.map((id) => dishById(id).name).join("、")}<small>${timeText(meal.completedAt)} 已完成 · ${meal.rating ? `${meal.rating} 星` : "还没评分"} · ${meal.photo ? "已贴照片" : "还没照片"}</small></p><button class="text-button" type="button" data-open-meal="${meal.id}">翻开这餐 ${icon("arrow-right")}</button></article>`).join("") : `<p class="subtle-empty">今天还没有开饭记录，做完的饭会在这里出现。</p>`;
}

function renderLucky() {
  const hotpotMode = luckyMode === "hotpot";
  const expectedCount = hotpotMode ? 1 : 2;
  const picks = luckyIds.map((id) => CURRENT_BY_ID.get(id)).filter(Boolean);
  const isComplete = luckyIds.length === expectedCount && picks.length === expectedCount && new Set(luckyIds).size === expectedCount && picks.every((dish) => hotpotMode ? dish.kind === "hotpot" : dish.kind === "dish" && !isSoupDish(dish));
  const revealedCount = luckyRevealed.filter(Boolean).length;
  $("randomResults").hidden = luckyIds.length === 0;
  $("luckyTitle").textContent = hotpotMode ? "小八的火锅签" : "小八的两道小菜签";
  $("rerollButton").textContent = hotpotMode ? "再抽一种火锅" : "再抽两道小菜";
  $("luckyScope").textContent = `${revealedCount} / ${expectedCount} 项已揭晓 · ${hotpotMode ? "只抽 1 种火锅" : "2 道不同的非汤小菜"} · 全菜单，不受分类筛选限制`;
  $("luckyDishes").classList.toggle("is-single", hotpotMode);
  $("luckyDishes").innerHTML = luckyIds.map((id, index) => {
    const dish = CURRENT_BY_ID.get(id);
    const slotLabel = hotpotMode ? "今日火锅" : `非汤小菜 ${index + 1}`;
    const ariaReplacement = hotpotMode ? `只换${slotLabel}：${dish.name}` : `只换${slotLabel}：${dish.name}，另一道不变`;
    if (!luckyRevealed[index]) return `<button class="lucky-dish is-covered ${hotpotMode ? "is-hotpot" : ""}" type="button" data-lucky-reveal="${index}" aria-label="揭开${slotLabel}签" style="--draw-order:${index}"><span class="sticker-back">${icon(hotpotMode ? "pot" : "receipt")}<strong>${slotLabel}</strong><span>点一点，提前揭</span></span></button>`;
    return `<article class="lucky-dish is-revealed ${hotpotMode ? "is-hotpot" : ""}" data-lucky-kind="${dish.kind}" style="--draw-order:${index}"><span class="sticker-pin" aria-hidden="true"></span><span class="lucky-slot-label">${slotLabel}</span>${dishArt(dish, true)}<strong>${dish.name}</strong><span class="lucky-time">约 ${dish.minutes} 分钟${state.draft.includes(id) ? " · 已加入" : ""}</span><button class="swap-lucky" type="button" data-lucky-replace="${index}" aria-label="${ariaReplacement}">${icon("swap")}${hotpotMode ? "换种火锅" : "换道小菜"}</button></article>`;
  }).join("");
  $("luckyFortune").textContent = `${revealedCount === expectedCount ? "小八签语" : "小八正在理签"} · ${luckyFortune || (hotpotMode ? "一种火锅，马上揭晓……" : "两道小菜，马上排好……")}`;
  const allRevealed = isComplete && revealedCount === expectedCount;
  const allIncluded = allRevealed && luckyIds.every((id) => state.draft.includes(id));
  const addLabel = allIncluded
    ? hotpotMode ? "这种火锅已在今晚" : "两道小菜已在今晚"
    : allRevealed ? hotpotMode ? "把这种火锅加入今晚" : "把两道小菜加入今晚" : "揭晓后即可加入";
  $("addLuckyButton").disabled = !allRevealed || allIncluded;
  $("addLuckyButton").innerHTML = `${icon(allIncluded ? "check" : "plus")}${addLabel}`;
}

function shuffled(items) {
  const pool = [...items];
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const random = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[random]] = [pool[random], pool[index]];
  }
  return pool;
}

function chooseLuckyDishes(mode = luckyMode) {
  luckyMode = mode === "hotpot" ? "hotpot" : "dishes";
  luckyDrawToken += 1;
  const token = luckyDrawToken;
  const hotpotMode = luckyMode === "hotpot";
  const expectedCount = hotpotMode ? 1 : 2;
  const pool = shuffled(DISHES.filter((dish) => hotpotMode ? dish.kind === "hotpot" : dish.kind === "dish" && !isSoupDish(dish)));
  if (pool.length < expectedCount) {
    luckyIds = [];
    luckyRevealed = [];
    $("luckyGuidance").hidden = false;
    $("luckyGuidance").textContent = hotpotMode ? "菜单需要至少一种火锅才能抽签。" : "菜单需要至少两道不同的非汤小菜才能抽签。";
    renderLucky();
    return;
  }
  $("luckyGuidance").hidden = true;
  luckyIds = pool.slice(0, expectedCount).map((dish) => dish.id);
  luckyRevealed = Array(expectedCount).fill(motionPreference.matches);
  luckyFortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  renderLucky();
  if (motionPreference.matches) return;
  luckyIds.forEach((id, index) => {
    window.setTimeout(() => {
      if (token !== luckyDrawToken) return;
      luckyRevealed[index] = true;
      renderLucky();
    }, 240 + index * 430);
  });
  $("randomResults").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function revealLucky(index) {
  if (!luckyIds[index] || luckyRevealed[index]) return;
  luckyRevealed[index] = true;
  renderLucky();
  document.querySelector(`[data-lucky-reveal="${index}"], [data-lucky-replace="${index}"]`)?.focus({ preventScroll: true });
}

function replaceLuckyDish(index) {
  const current = CURRENT_BY_ID.get(luckyIds[index]);
  if (!current || !luckyRevealed[index]) return;
  const hotpotMode = luckyMode === "hotpot";
  const pool = DISHES.filter((dish) => (hotpotMode ? dish.kind === "hotpot" : dish.kind === "dish" && !isSoupDish(dish)) && !luckyIds.includes(dish.id));
  if (!pool.length) {
    showToast(`没有更多${kindLabel(current)}可换了。`);
    return;
  }
  const replacement = pool[Math.floor(Math.random() * pool.length)];
  luckyIds[index] = replacement.id;
  renderLucky();
  document.querySelector(`[data-lucky-replace="${index}"]`)?.focus({ preventScroll: true });
  showToast(hotpotMode ? `只把${current.name}换成${replacement.name}，没有附带其他餐品。` : `只把${current.name}换成${replacement.name}，另一道小菜不变，也没有重复。`);
}

function renderCalendar() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  $("calendarTitle").textContent = `${year} 年 ${month + 1} 月`;
  $("summaryMonth").textContent = `${year} / ${String(month + 1).padStart(2, "0")}`;
  const firstOfMonth = new Date(year, month, 1);
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
  const today = dateKey();
  const cells = [];
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(year, month, 1 - mondayOffset + index);
    const key = dateKey(date);
    const meals = state.meals.filter((meal) => dateKey(dateFromISO(meal.completedAt)) === key);
    const label = `${formatDate(date)}，${meals.length ? `${meals.length} 餐记录，点按查看` : "没有吃饭记录"}`;
    cells.push(`<div class="calendar-day ${date.getMonth() !== month ? "is-outside" : ""} ${key === today ? "is-today" : ""}"><button type="button" data-calendar-date="${key}" aria-label="${label}"><span class="day-number">${date.getDate()}</span>${meals.length ? `<span class="has-meal-mark">有饭吃${meals.length > 1 ? ` × ${meals.length}` : ""}</span>` : ""}</button></div>`);
  }
  $("calendarGrid").innerHTML = cells.join("");

  const monthlyMeals = state.meals.filter((meal) => {
    const date = dateFromISO(meal.completedAt);
    return date.getFullYear() === year && date.getMonth() === month;
  });
  const dishTotal = monthlyMeals.reduce((sum, meal) => sum + meal.dishes.length, 0);
  const ratings = monthlyMeals.filter((meal) => meal.rating > 0).map((meal) => meal.rating);
  const average = ratings.length ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) : null;
  $("summaryMeals").innerHTML = `${monthlyMeals.length}<small>餐</small>`;
  $("summaryDishes").innerHTML = `${dishTotal}<small>道</small>`;
  $("summaryStars").innerHTML = average ? `${average}<small>/ 5</small>` : "—";
  $("summaryNote").textContent = monthlyMeals.length ? `本月已记录 ${monthlyMeals.length} 餐、${dishTotal} 项菜品。` : "本月还没有完成的菜单。";
}

function mealTitle(meal) {
  return meal.dishes.map((id) => dishById(id)?.name).filter(Boolean).join("、");
}

function renderGallery() {
  const meals = [...state.meals].sort((a, b) => dateFromISO(b.completedAt) - dateFromISO(a.completedAt));
  if (!meals.length) {
    $("mealGallery").innerHTML = `<div class="empty-gallery"><svg viewBox="0 0 100 86" aria-hidden="true"><rect x="10" y="16" width="80" height="62" fill="#fffaf0" stroke="#998366"/><rect x="19" y="25" width="62" height="39" fill="#edf0df"/><circle cx="42" cy="40" r="8"/><path d="m20 62 22-15 15 11 13-9 10 13M43 5l6 12h13M15 7l7 10"/><path d="M48 72h11"/></svg><strong>还没有餐食照片</strong><p>完成菜单后，可以在这里评分并添加这餐的照片。</p><button class="text-button" type="button" data-switch-menu>去点菜 ${icon("arrow-right")}</button></div>`;
    return;
  }
  $("mealGallery").innerHTML = meals.map((meal, index) => {
    const tilt = ["-2.1deg", "1.7deg", "-1deg", "2.2deg"][index % 4];
    const tape = ["tape-blue", "tape-pink", "tape-yellow"][index % 3];
    return `<article class="gallery-item" style="--tilt:${tilt}"><button class="meal-polaroid" type="button" data-open-meal="${meal.id}" aria-label="查看${shortDate(meal.completedAt)}的餐食记录：${escapeHTML(mealTitle(meal))}"><span class="washi-tape ${tape}" aria-hidden="true"></span><div class="meal-photo-frame">${meal.photo ? `<img src="${escapeHTML(meal.photo.src)}" alt="${escapeHTML(mealTitle(meal))}的餐后照片" loading="lazy">` : `<div class="photo-placeholder">${icon("camera")}<span>还没贴照片<br>点开补一张</span></div>`}</div><div class="meal-polaroid-caption"><h3>${escapeHTML(mealTitle(meal))}</h3><p class="polaroid-meta"><span>${shortDate(meal.completedAt)} · 本地记录</span><span class="rating-text">${meal.rating ? `${meal.rating} / 5 星` : "还没评分"}</span></p></div></button></article>`;
  }).join("");
}

function renderMealDialog(mealId) {
  const meal = state.meals.find((item) => item.id === mealId);
  if (!meal) return;
  currentMealId = mealId;
  const completed = dateFromISO(meal.completedAt);
  $("mealDialogContent").innerHTML = `<article class="meal-detail">
    <p class="blue-pencil">餐食记录</p>
    <h2 id="mealDialogTitle">${completed.getMonth() + 1} 月 ${completed.getDate()} 日，开饭啦</h2>
    <p class="dialog-date">写下单子 ${shortDate(meal.createdAt)} · 吃完 ${timeText(meal.completedAt)}</p>
    <div class="dialog-dishes">${meal.dishes.map((id) => `<span>${dishById(id).name}</span>`).join("")}</div>
    <div class="dialog-facts">${icon("people")}<span>${meal.people || 2} 人吃饭</span><span>${meal.dishes.length} 项菜品</span></div>
    <p class="dialog-note"><strong>口味小字：</strong>${escapeHTML(meal.note || "这餐没有特别备注")}</p>
    <section class="rating-section" aria-labelledby="ratingTitle"><h3 id="ratingTitle">这顿打几颗星？</h3><p>不求专业点评，只记下自己吃饭的心情。</p><div class="rating-buttons" role="group" aria-label="餐后评分，一到五星">${[1, 2, 3, 4, 5].map((rating) => `<button class="rating-button ${rating <= meal.rating ? "is-selected" : ""}" type="button" data-rating="${rating}" aria-label="给这餐 ${rating} 颗星" aria-pressed="${rating === meal.rating}">${icon("star")}</button>`).join("")}</div><output class="rating-hint" aria-live="polite">${meal.rating ? `${meal.rating} / 5 · 已经记在这页手帐里` : "点一下星星，就能把评分留在这一天。"}</output></section>
    <section class="photo-upload-section" aria-labelledby="photoUploadTitle"><h3 id="photoUploadTitle">给这餐贴一张拍立得</h3><p>只在你的浏览器里处理与保存，不会上传到外部图床。</p>
      ${meal.photo ? `<figure class="current-photo"><span class="washi-tape tape-pink" aria-hidden="true"></span><img src="${escapeHTML(meal.photo.src)}" alt="${escapeHTML(mealTitle(meal))}的餐后照片"></figure>` : ""}
      <button class="upload-label" id="mealPhotoPicker" type="button" aria-describedby="photoUploadHelp">${icon("camera")}${meal.photo ? "换一张这餐的照片" : "选一张这餐的照片"}</button>
      <input class="hidden-file" id="mealPhotoInput" type="file" accept="image/jpeg,image/png,image/webp" tabindex="-1" aria-label="选择这餐的照片">
      <p id="photoUploadHelp">支持 JPG / PNG / WebP，单张不超过 15MB；会压缩后存入浏览器。</p>
      <p id="photoUploadStatus" role="status" aria-live="polite"></p>
    </section>
  </article>`;
}

function openModal(dialog) {
  lastFocused.set(dialog, document.activeElement);
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(() => dialog.querySelector("[data-close]")?.focus({ preventScroll: true }));
}

function openMealDialog(id) {
  if (!state.meals.some((meal) => meal.id === id)) return;
  if ($("dayDialog").open) $("dayDialog").close();
  renderMealDialog(id);
  openModal($("mealDialog"));
}

function openDayDialog(key) {
  const meals = state.meals.filter((meal) => dateKey(dateFromISO(meal.completedAt)) === key).sort((a, b) => dateFromISO(b.completedAt) - dateFromISO(a.completedAt));
  if (!meals.length) {
    showToast("这天还没有开饭记录，空白页也很好。");
    return;
  }
  const [year, month, day] = key.split("-").map(Number);
  $("dayDialogTitle").textContent = `${year} 年 ${month} 月 ${day} 日的饭`;
  $("dayMeals").innerHTML = meals.map((meal) => `<button class="day-meal-button" type="button" data-open-meal="${meal.id}"><span><strong>${escapeHTML(mealTitle(meal))}</strong><small>${timeText(meal.completedAt)} · ${meal.rating ? `${meal.rating} 星` : "还没评分"} · ${meal.photo ? "有拍立得" : "还没照片"}</small></span>${icon("arrow-right")}</button>`).join("");
  openModal($("dayDialog"));
}

function switchTab(name, moveFocus = false) {
  document.querySelectorAll("[role='tab'][data-tab]").forEach((button) => {
    const selected = button.dataset.tab === name;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    $(button.getAttribute("aria-controls")).hidden = !selected;
  });
  if (name === "history") {
    renderCalendar();
    renderGallery();
  }
  if (moveFocus) $(`tab-${name}`).focus({ preventScroll: true });
}

function renderAll() {
  renderMenu();
  renderDraft();
  renderKitchen();
  renderLucky();
  renderShopping();
  renderCalendar();
  renderGallery();
}

const draftFlights = new Set();

function captureDraftMotion(trigger, id, index = 0) {
  const card = trigger?.closest('.dish-card, .lucky-dish') || document.querySelector(`[data-lucky-replace="${index}"]`)?.closest('.lucky-dish');
  const element = card?.querySelector('img, svg.lucky-art, svg.dish-art, .dish-art-fallback');
  const rect = element?.getBoundingClientRect();
  if (!element || !rect || rect.width < 1 || rect.height < 1) return null;
  return { element, rect, id };
}

function animateDishToDraft(snapshot) {
  if (motionPreference.matches || !snapshot || document.hidden || !state.draft.includes(snapshot.id)) return;
  const target = $(`[data-draft-dish="${CSS.escape(snapshot.id)}"]`) || $('draftCount');
  const targetRect = target?.getBoundingClientRect();
  if (!targetRect) return;
  if (draftFlights.size >= 3) draftFlights.values().next().value.remove();
  const { element, rect } = snapshot;
  const flight = element.cloneNode(true);
  flight.setAttribute('aria-hidden', 'true');
  flight.classList.add('draft-flight');
  const width = Math.min(rect.width, 112);
  const height = rect.height * width / rect.width;
  flight.style.left = `${rect.left}px`;
  flight.style.top = `${rect.top}px`;
  flight.style.width = `${width}px`;
  flight.style.height = `${height}px`;
  const x = Math.min(window.innerWidth - 24, Math.max(24, targetRect.left + targetRect.width / 2)) - rect.left - width / 2;
  const y = Math.min(window.innerHeight - 36, Math.max(36, targetRect.top + targetRect.height / 2)) - rect.top - height / 2;
  flight.style.setProperty('--flight-x', `${x}px`);
  flight.style.setProperty('--flight-y', `${y}px`);
  draftFlights.add(flight);
  document.body.append(flight);
  requestAnimationFrame(() => requestAnimationFrame(() => flight.classList.add('is-flying')));
  const cleanup = () => {
    if (!draftFlights.delete(flight)) return;
    flight.remove();
    target.classList.remove('has-arrival');
  };
  flight.addEventListener('transitionend', cleanup, { once: true });
  window.setTimeout(cleanup, 780);
  window.setTimeout(() => {
    if (draftFlights.has(flight)) target.classList.add('has-arrival');
  }, 490);
}

function addOrRemoveDish(id, trigger = null, index = 0) {
  if (!dishById(id)) return;
  const adding = !state.draft.includes(id);
  const snapshot = adding ? captureDraftMotion(trigger, id, index) : null;
  if (state.draft.includes(id)) {
    state.draft = state.draft.filter((dishId) => dishId !== id);
    lastAddedIds = [];
    showToast(`已从今晚菜单拿掉${dishById(id).name}`);
  } else {
    state.draft.push(id);
    lastAddedIds = [id];
    showToast(`把${dishById(id).name}夹进今晚菜单了`);
  }
  $("orderError").hidden = true;
  reconcileShoppingChecks();
  saveState(true);
  renderAll();
  if (adding) animateDishToDraft(snapshot);
  document.querySelector(`[data-add="${id}"]`)?.focus({ preventScroll: true });
}

function changePeople(delta) {
  const next = clamp(state.people + delta, 1, 8);
  if (next === state.people) return;
  state.people = next;
  lastAddedIds = [];
  const hadChecks = reconcileShoppingChecks(true);
  saveState(true);
  renderDraft();
  renderShopping();
  $(delta < 0 ? "peopleMinus" : "peoplePlus").focus({ preventScroll: true });
  showToast(hadChecks ? `已换成 ${next} 人份；旧分量勾选已清空，买菜时再核对一次。` : `采购单已按 ${next} 人份重新换算。`);
}

let cloudClient = null;
let cloudOrders = [];
let cloudPhase = "unlinked";
let cloudErrorMessage = "";
let cloudBusy = false;
let cloudLastUpdated = null;
const cloudGroupLabels = { vegetable: "蔬菜菌菇", protein: "肉蛋豆水产", staple: "米面主食", pantry: "粮油调味" };

function resolveCloudRecipe(id) {
  const recipe = dishById(id);
  if (!recipe) return null;
  return {
    id: recipe.id,
    name: recipe.name,
    minutes: recipe.minutes,
    description: recipe.description,
    kind: recipe.kind === "hotpot" ? "hotpot" : "dish",
    ingredients: recipe.ingredients.map((ingredient) => {
      const amount = Number.isFinite(ingredient.baseAmount) ? ingredient.baseAmount : (Number.isFinite(ingredient.amount) ? ingredient.amount : null);
      return {
        name: String(ingredient.name),
        amount,
        baseAmount: amount,
        unit: String(ingredient.unit || (amount === null ? "适量" : "份")),
        group: String(ingredient.group || "pantry")
      };
    })
  };
}

function cloudIsPaired() {
  if (!cloudClient) return false;
  const status = typeof cloudClient.getStatus === "function" ? cloudClient.getStatus() : null;
  if (status) return Boolean(status.configured || (status.paired && cloudClient.familyId));
  return typeof cloudClient.isLinked === "function" && cloudClient.isLinked();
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
    if (evidence?.present === 'false') return "订单接口没有收到配对密钥。请把这张截图发给我，不要重填菜单。";
    return "邀请密钥未通过验证，请使用最新邀请链接重新配对。若仍然失败，请把这张截图发给我，接口未返回配对诊断。";
  }
  if (status === 404) return "订单服务或这张订单不存在，请核对部署地址。";
  const message = String(error?.message || error || "").trim();
  if (!message || /failed to fetch|networkerror|load failed/i.test(message)) return "网络或订单服务暂时不可用。";
  return message.slice(0, 120);
}

function cloudDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "时间未知";
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function renderSubmitState(dishCount = state.draft.length) {
  const linked = cloudIsPaired();
  const button = $("submitOrder");
  button.disabled = dishCount === 0 || cloudBusy;
  button.setAttribute("aria-busy", String(cloudBusy));
  button.innerHTML = `${cloudBusy ? `${icon("paperclip")}正在等待云端确认…` : linked ? `${icon("paperclip")}发送云订单给对方` : `${icon("paperclip")}贴到厨房便签`}<svg class="icon arrow" aria-hidden="true"><use href="#i-arrow-right"/></svg>`;
  $("orderLocalNote").textContent = linked
    ? "已配对：提交只走云订单，收到服务器确认才算成功。餐后评分和照片始终只留本机，不上传。"
    : "未连接时只保存在此浏览器中。餐后评分和照片始终只留本机，不上传。";
}

function cloudAmountText(amount, unit) {
  if (!Number.isFinite(amount)) return "适量";
  const rounded = Math.round(amount * 100) / 100;
  return `${new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(rounded)}${unit === "适量" ? "" : (unit || "")}`;
}

function cloudRole(order) {
  return order?.role === "chef" || order?.sourceRole === "chef" ? "chef" : "guest";
}

function cloudRoleName(role) {
  return role === "chef" ? "小八（做饭的人）" : "她（点菜的人）";
}

function cloudIngredients(recipe, people) {
  return (Array.isArray(recipe?.ingredients) ? recipe.ingredients : []).map((ingredient) => {
    const base = Number.isFinite(ingredient?.baseAmount) ? ingredient.baseAmount : (Number.isFinite(ingredient?.amount) ? ingredient.amount : null);
    return {
      name: String(ingredient?.name || "未名食材"),
      amount: base === null ? null : base * people / 2,
      unit: String(ingredient?.unit || (base === null ? "适量" : "份")),
      group: String(ingredient?.group || "pantry")
    };
  });
}

function cloudShopping(order) {
  const groups = new Map();
  const people = clamp(Number(order.people) || 2, 1, 8);
  (Array.isArray(order?.items) ? order.items : []).forEach((recipe) => {
    cloudIngredients(recipe, people).forEach((ingredient) => {
      const key = `${ingredient.name}\u0000${ingredient.unit}\u0000${ingredient.group}`;
      if (!groups.has(key)) groups.set(key, { ...ingredient, amount: 0, flexible: false, sources: [] });
      const group = groups.get(key);
      if (ingredient.amount === null) group.flexible = true;
      else group.amount += ingredient.amount;
      if (!group.sources.includes(recipe.name)) group.sources.push(String(recipe.name || "未名菜谱"));
    });
  });
  const stapleKey = typeof order.staple === "string" ? order.staple : "none";
  const staple = STAPLE_OPTIONS[stapleKey];
  if (staple?.amountPerPerson) {
    groups.set(`staple\u0000${stapleKey}`, {
      name: staple.name,
      amount: staple.amountPerPerson * people,
      unit: staple.unit,
      group: "staple",
      flexible: false,
      sources: [staple.label]
    });
  }
  return [...groups.values()];
}

function renderCloudStatus() {
  const linked = cloudIsPaired();
  const role = cloudClient?.role === "chef" ? "chef" : "guest";
  const active = cloudOrders.filter((order) => order && order.status !== "done");
  const incoming = active.filter((order) => cloudRole(order) !== role);
  $("cloudEntryCount").hidden = incoming.length === 0 || cloudPhase !== "online";
  $("cloudEntryCount").textContent = incoming.length;
  $("kitchenCloudCount").textContent = active.length;
  $("cloudRoleLabel").textContent = `本机身份：${cloudRoleName(role)}（${role}）。发送者只按提交身份区分，不做机器识别。`;
  const entryStatus = {
    unlinked: "未连接 · 查看配对说明与本机演示",
    loading: "正在连接并读取云订单…",
    online: `已连接 · ${incoming.length} 张对方待处理菜单`,
    error: "连接失败 · 菜单草稿仍保留，可重试"
  };
  $("cloudEntryStatus").textContent = entryStatus[cloudPhase] || entryStatus.unlinked;
  const status = $("cloudConnectionStatus");
  status.dataset.state = cloudPhase;
  if (!linked || cloudPhase === "unlinked") {
    status.textContent = "未连接：尚未配置订单服务，或尚未从家庭邀请链接配对。现在只能使用本机演示，不能确认对方是否有新菜单。";
  } else if (cloudPhase === "loading") {
    status.textContent = "正在读取云订单；完成前不能确认对方是否有新菜单。";
  } else if (cloudPhase === "error") {
    status.textContent = `云订单连接失败，不能确认对方是否有新单；菜单与备注仍保留。${cloudErrorMessage} 请点“重新刷新”或重试提交。`;
  } else {
    status.textContent = `已连接并收到服务器订单列表，共 ${cloudOrders.length} 张（${active.length} 张待处理）；同身份与本机订单也已明确标出。`;
  }
  $("refreshCloudOrders").hidden = !linked;
  $("refreshCloudOrders").disabled = cloudPhase === "loading";
  $("refreshCloudOrders").setAttribute("aria-busy", String(cloudPhase === "loading"));
  renderSubmitState();
}

function cloudStatusText(status) {
  return status === "accepted" ? "做饭中" : status === "done" ? "已完成" : "待接收";
}

function cloudOrderText(order) {
  const people = clamp(Number(order.people) || 2, 1, 8);
  const lines = [
    `${cloudRoleName(cloudRole(order))}发来的云菜单`,
    `${people} 人吃饭 · ${cloudStatusText(order.status)} · ${cloudDateTime(order.createdAt)}`,
    order.note ? `备注：${order.note}` : "备注：无",
    ""
  ];
  (Array.isArray(order.items) ? order.items : []).forEach((recipe, index) => {
    lines.push(`${index + 1}. ${recipe.name}${recipe.minutes ? `（约 ${Number(recipe.minutes)} 分钟）` : ""}`);
    if (recipe.description) lines.push(String(recipe.description));
    cloudIngredients(recipe, people).forEach((ingredient) => {
      lines.push(`- ${ingredient.name}：${cloudAmountText(ingredient.amount, ingredient.unit)}｜${cloudGroupLabels[ingredient.group] || ingredient.group}`);
    });
    lines.push("");
  });
  lines.push("合并采购清单（同名、同类、同单位合并）：");
  cloudShopping(order).forEach((group) => {
    const quantity = group.flexible && group.amount === 0 ? "适量" : `${cloudAmountText(group.amount, group.unit)}${group.flexible ? "，另加适量" : ""}`;
    lines.push(`- ${group.name}：${quantity}｜来自 ${group.sources.join("、")}`);
  });
  lines.push("食材基准：每道菜原始数据为 2 人份，按订单人数缩放；餐后照片和评分不在云端。");
  return lines.join("\n");
}

function renderCloudOrders() {
  renderCloudStatus();
  if (cloudPhase !== "online") {
    $("cloudOrderList").innerHTML = `<div class="cloud-orders-empty">${icon("receipt")}<p>${cloudPhase === "loading" ? "正在等服务器返回订单…" : "没有可确认的云订单内容"}</p><small>这里不会把本机演示订单当成对方发送的新单。</small></div>`;
    return;
  }
  if (!cloudOrders.length) {
    $("cloudOrderList").innerHTML = `<div class="cloud-orders-empty">${icon("receipt")}<p>云端还没有订单</p><small>从已配对的另一台设备提交后，可在这里重新刷新查看。</small></div>`;
    return;
  }
  const role = cloudClient?.role === "chef" ? "chef" : "guest";
  $("cloudOrderList").innerHTML = cloudOrders.map((order, orderIndex) => {
    const sourceRole = cloudRole(order);
    const fromOther = sourceRole !== role;
    const people = clamp(Number(order.people) || 2, 1, 8);
    const heading = fromOther ? `${cloudRoleName(sourceRole)}发来的菜单` : `本机以${cloudRoleName(sourceRole)}身份发送的菜单`;
    const items = Array.isArray(order.items) ? order.items : [];
    const recipes = items.map((recipe, recipeIndex) => `<details class="cloud-recipe" ${orderIndex === 0 && recipeIndex === 0 ? "open" : ""}>
      <summary><span><strong>${escapeHTML(recipe.name)}</strong><small>${(recipe.kind || dishById(recipe.recipeId)?.kind) === "hotpot" ? "火锅" : "小菜"}${Number(recipe.minutes) > 0 ? ` · 约 ${Number(recipe.minutes)} 分钟` : ""}</small></span><span>逐道食材</span></summary>
      <p>${escapeHTML(recipe.description || "这道菜没有补充简介。")}</p>
      <ul>${cloudIngredients(recipe, people).map((ingredient) => `<li><span>${escapeHTML(ingredient.name)}<small>${escapeHTML(cloudGroupLabels[ingredient.group] || ingredient.group)}</small></span><strong>${escapeHTML(cloudAmountText(ingredient.amount, ingredient.unit))}</strong></li>`).join("")}</ul>
    </details>`).join("");
    const shopping = cloudShopping(order).map((group) => {
      const quantity = group.flexible && group.amount === 0 ? "适量" : `${cloudAmountText(group.amount, group.unit)}${group.flexible ? "，另加适量" : ""}`;
      return `<li><span><strong>${escapeHTML(group.name)}</strong><small>${escapeHTML(cloudGroupLabels[group.group] || group.group)} · 来自 ${escapeHTML(group.sources.join("、"))}</small></span><b>${escapeHTML(quantity)}</b></li>`;
    }).join("");
    const nextStatus = order.status === "new" ? "accepted" : order.status === "accepted" ? "done" : null;
    const staple = typeof order.staple === "string" && order.staple !== "none" ? STAPLE_OPTIONS[order.staple]?.label : "";
    return `<article class="cloud-order-card" data-cloud-order="${escapeHTML(order.id)}">
      <div class="cloud-order-heading"><div><span class="cloud-source-role">${fromOther ? "对方菜单" : "本机同身份"} · ${escapeHTML(cloudRoleName(sourceRole))}</span><h3>${escapeHTML(heading)}</h3></div><span class="cloud-order-status is-${escapeHTML(order.status)}">${cloudStatusText(order.status)}</span></div>
      <p class="cloud-order-meta"><time>${cloudDateTime(order.createdAt)}</time> · ${people} 人吃饭 · ${items.length} 项${staple ? ` · ${escapeHTML(staple)}` : ""}</p>
      <p class="cloud-order-note"><strong>口味小字：</strong>${escapeHTML(order.note || "这单没有特别备注")}</p>
      <div class="cloud-recipe-list">${recipes || "<p>这张订单没有可显示的菜谱。</p>"}</div>
      <details class="cloud-shopping" ${orderIndex === 0 ? "open" : ""}><summary>整单合并采购清单 <span>不改写正在编辑的小票</span></summary><p>以每道菜 2 人份为基准 × ${people / 2}；同名、同类、同单位合并。</p><ul>${shopping}</ul></details>
      <div class="cloud-order-actions"><button class="outline-button" type="button" data-cloud-copy="${escapeHTML(order.id)}">${icon("copy")}复制贴微信文字</button>${nextStatus ? `<button class="blue-button" type="button" data-cloud-action="${nextStatus}" data-cloud-id="${escapeHTML(order.id)}">${nextStatus === "accepted" ? "收到，开始准备" : "标记云端已完成"}</button>` : ""}</div>
    </article>`;
  }).join("");
}

function acceptCloudResponse(result) {
  if (!result || result.ok === false || !result.order || typeof result.order.id !== "string") throw new Error("服务器没有确认这次云订单操作。");
  const rows = cloudOrderRows(result);
  if (rows) cloudOrders = rows;
  cloudPhase = "online";
  cloudErrorMessage = "";
  cloudLastUpdated = new Date().toISOString();
  renderCloudOrders();
  return result;
}

async function refreshCloudOrders() {
  if (!cloudIsPaired()) {
    cloudPhase = "unlinked";
    renderCloudOrders();
    return;
  }
  cloudPhase = "loading";
  renderCloudOrders();
  try {
    const result = await cloudClient.list();
    const rows = cloudOrderRows(result);
    if (!rows) throw new Error("服务器返回的订单列表格式不完整。");
    cloudOrders = rows;
    cloudPhase = "online";
    cloudErrorMessage = "";
    cloudLastUpdated = new Date().toISOString();
  } catch (error) {
    cloudPhase = "error";
    cloudErrorMessage = cloudErrorText(error);
  }
  renderCloudOrders();
}

function switchKitchenTab(tab, refresh = true) {
  const cloud = tab === "cloud";
  document.querySelectorAll("[data-kitchen-tab]").forEach((button) => {
    const selected = (button.dataset.kitchenTab === "cloud") === cloud;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  $("kitchenLocalPanel").hidden = cloud;
  $("cloudOrdersPanel").hidden = !cloud;
  if (cloud && refresh) refreshCloudOrders();
}

async function handleCloudAction(id, status, button) {
  if (!cloudClient || !["accepted", "done"].includes(status)) return;
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  try {
    acceptCloudResponse(await cloudClient.action(id, status));
    showToast(status === "accepted" ? "云端已确认收到，开始准备这顿饭" : "云端已确认完成；本机评分和照片未改动");
  } catch (error) {
    cloudPhase = "error";
    cloudErrorMessage = cloudErrorText(error);
    renderCloudOrders();
    showToast(`云状态没有更新：${cloudErrorMessage}`);
  }
}

async function copyCloudOrder(id) {
  const order = cloudOrders.find((item) => item.id === id);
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
    showToast("云菜单与采购清单已复制，可以贴到微信");
    return;
  }
  const manual = $("cloudManualCopy");
  manual.hidden = false;
  manual.textContent = "浏览器未允许自动复制，请复制下面已选中的完整文字：";
  const textarea = document.createElement("textarea");
  textarea.rows = 8;
  textarea.readOnly = true;
  textarea.value = text;
  manual.append(textarea);
  textarea.focus();
  textarea.select();
  showToast("自动复制不可用，已展开完整手动复制文字");
}

function handleCloudSubscription(event) {
  const type = typeof event === "string" ? event : event?.type;
  if (event instanceof Error || type === "error") {
    cloudPhase = "error";
    cloudErrorMessage = cloudErrorText(event?.error || event);
    renderCloudOrders();
    return;
  }
  const rows = cloudOrderRows(event) || cloudOrderRows(event?.orders) || cloudOrderRows(event?.detail);
  if (rows || type === "change") {
    if (rows) cloudOrders = rows;
    cloudPhase = "online";
    cloudErrorMessage = "";
    cloudLastUpdated = new Date().toISOString();
    renderCloudOrders();
  }
}

async function initCloudOrders() {
  if (!window.ShaheOrderSync || typeof window.ShaheOrderSync.connect !== "function") {
    cloudPhase = "unlinked";
    renderCloudOrders();
    return;
  }
  try {
    cloudClient = await window.ShaheOrderSync.connect({ resolveRecipe: resolveCloudRecipe });
    if (cloudClient && typeof cloudClient.subscribe === "function") cloudClient.subscribe(handleCloudSubscription);
    cloudPhase = cloudIsPaired() ? "loading" : "unlinked";
    renderCloudOrders();
    if (cloudPhase === "loading") await refreshCloudOrders();
  } catch (error) {
    cloudPhase = "error";
    cloudErrorMessage = cloudErrorText(error);
    renderCloudOrders();
  }
}

function playOrderPerformance() {
  if (motionPreference.matches) return;
  clearTimeout(orderPerformanceTimer);
  $("orderPerformance").hidden = true;
  requestAnimationFrame(() => {
    $("orderPerformance").hidden = false;
    orderPerformanceTimer = window.setTimeout(() => { $("orderPerformance").hidden = true; }, 1350);
  });
}

function playMealCelebration(meal) {
  if (motionPreference.matches) return;
  clearTimeout(celebrationTimer);
  $("celebrationCaption").textContent = meal.dishes.map((id) => dishById(id)?.name).filter(Boolean).join("、");
  $("mealDialog").append($("mealCelebration"));
  $("mealCelebration").hidden = true;
  requestAnimationFrame(() => {
    $("mealCelebration").hidden = false;
    celebrationTimer = window.setTimeout(() => { $("mealCelebration").hidden = true; }, 1900);
  });
}

function handleOrderAction(id, action) {
  const order = state.orders.find((item) => item.id === id);
  if (!order) return;
  if (action === "accept" && order.status === "pending") {
    order.status = "accepted";
    order.acceptedAt = new Date().toISOString();
    saveState(true);
    renderKitchen();
    playOrderPerformance();
    document.querySelector(`[data-order-action="complete"][data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
    showToast("已接单；可以开始准备菜单。");
    return;
  }
  if (action === "complete" && order.status === "accepted") {
    state.orders = state.orders.filter((item) => item.id !== id);
    const meal = {
      id: order.id,
      reference: order.reference,
      dishes: [...order.dishes],
      people: order.people,
      note: order.note,
      createdAt: order.createdAt,
      acceptedAt: order.acceptedAt || null,
      completedAt: new Date().toISOString(),
      rating: 0,
      photo: null
    };
    state.meals.unshift(meal);
    saveState(true);
    renderAll();
    openMealDialog(meal.id);
    playMealCelebration(meal);
    showToast("开饭啦！这一餐已经收进月历，来评分、贴一张照片吧。", 4200);
  }
}

function imageFromSource(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("无法读取这张图片"));
    image.src = source;
  });
}

async function compressPhoto(file) {
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("照片读取失败，请重新选择"));
    reader.readAsDataURL(file);
  });
  const image = await imageFromSource(source);
  const maxEdge = 1200;
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("浏览器暂时无法处理照片");
  context.fillStyle = "#fffdf6";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

async function uploadMealPhoto(input) {
  const file = input.files && input.files[0];
  if (!file || !currentMealId) return;
  const mealId = currentMealId;
  const status = $("photoUploadStatus");
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
    status.textContent = "请选择 JPG、PNG 或 WebP 照片。";
    input.value = "";
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    status.textContent = "照片超过 15MB，请换一张小一点的照片。";
    input.value = "";
    return;
  }
  status.textContent = "正在把照片洗成拍立得……";
  input.disabled = true;
  if ($("mealPhotoPicker")) $("mealPhotoPicker").disabled = true;
  try {
    const source = await compressPhoto(file);
    const meal = state.meals.find((item) => item.id === mealId);
    if (!meal) throw new Error("找不到这餐记录了");
    const previousPhoto = meal.photo;
    meal.photo = { src: source, addedAt: new Date().toISOString() };
    if (!saveState(false)) {
      meal.photo = previousPhoto;
      throw new Error("浏览器空间不足，照片没能保存。可以尝试释放浏览器存储空间后再贴。 ");
    }
    renderGallery();
    renderKitchen();
    if ($("mealDialog").open && currentMealId === mealId) {
      renderMealDialog(mealId);
      $("mealPhotoPicker")?.focus({ preventScroll: true });
    }
    showToast("照片洗好了，已经贴在这一餐的手帐页上。 ");
  } catch (error) {
    if ($("mealDialog").open && currentMealId === mealId) {
      const currentStatus = $("photoUploadStatus");
      if (currentStatus) currentStatus.textContent = error.message || "照片没有保存成功，请再试一次。";
    }
    showToast(error.message || "照片处理失败，请换一张再试。", 5000);
  } finally {
    if ($("mealPhotoInput")) $("mealPhotoInput").disabled = false;
    if ($("mealPhotoPicker")) $("mealPhotoPicker").disabled = false;
  }
}

function submitLocalOrder() {
  if (!state.draft.length) {
    $("orderError").textContent = "先选小菜或火锅，也可以用上方的抽签选项加入。";
    $("orderError").hidden = false;
    return;
  }
  const now = new Date();
  const order = {
    id: uid(),
    reference: `菜单 ${dateKey(now).replaceAll("-", "")} · ${String(state.orders.length + state.meals.length + 1).padStart(3, "0")}`,
    dishes: [...state.draft],
    people: state.people,
    note: state.note.trim(),
    createdAt: now.toISOString(),
    status: "pending",
    acceptedAt: null
  };
  state.orders.push(order);
  state.draft = [];
  state.note = "";
  state.shoppingChecks = {};
  lastAddedIds = [];
  saveState(true);
  renderAll();
  switchTab("kitchen", true);
  switchKitchenTab("local", false);
  playOrderPerformance();
  showToast("菜单已提交到本机厨房。");
}

async function submitOrder(event) {
  event.preventDefault();
  if (!state.draft.length) {
    $("orderError").textContent = "先选小菜或火锅，也可以用上方的抽签选项加入。";
    $("orderError").hidden = false;
    return;
  }
  if (cloudBusy) return;
  $("orderError").hidden = true;
  if (!cloudIsPaired()) {
    submitLocalOrder();
    return;
  }
  const dishes = [...state.draft];
  const people = state.people;
  cloudBusy = true;
  renderSubmitState();
  try {
    const result = await cloudClient.submit({ ids: dishes, people, note: state.note.trim(), staple: state.staple });
    acceptCloudResponse(result);
    state.draft = [];
    state.note = "";
    state.shoppingChecks = {};
    lastAddedIds = [];
    saveState(true);
    renderAll();
    switchTab("kitchen", true);
    switchKitchenTab("cloud");
    playOrderPerformance();
    showToast(`${dishes.length} 项云菜单已发送并收到服务器确认；对方刷新后可见。`, 4200);
  } catch (error) {
    cloudPhase = "error";
    cloudErrorMessage = cloudErrorText(error);
    $("orderError").textContent = `云订单未确认发送，菜单、人数、主食和备注均保留。重试沿用同一 clientId 做幂等处理，不改写成本地新单。${cloudErrorMessage}`;
    $("orderError").hidden = false;
    renderCloudOrders();
    showToast("云订单未发送成功，已保留整张菜单，可重试", 4800);
  } finally {
    cloudBusy = false;
    renderSubmitState();
  }
}

function bindEvents() {
  document.querySelector(".journal-tabs").addEventListener("click", (event) => {
    const button = event.target.closest("[data-tab]");
    if (button) switchTab(button.dataset.tab);
  });
  document.querySelector(".journal-tabs").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = [...document.querySelectorAll("[role='tab'][data-tab]")];
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0) return;
    event.preventDefault();
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    switchTab(tabs[nextIndex].dataset.tab, true);
  });
  $("menuSearchForm").addEventListener("submit", (event) => event.preventDefault());
  $("menuSearch").addEventListener("input", (event) => {
    searchQuery = event.target.value.slice(0, 60);
    menuPage = 1;
    renderMenu();
  });
  $("menuSearch").addEventListener("search", (event) => {
    searchQuery = event.target.value;
    menuPage = 1;
    renderMenu();
  });
  $("clearMenuSearch").addEventListener("click", () => clearMenuSearch());
  $("emptyClearSearch").addEventListener("click", () => clearMenuSearch(!searchQuery.trim()));
  $("categoryFilters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    menuPage = 1;
    renderMenu();
    document.querySelector(`[data-category="${CSS.escape(activeCategory)}"]`)?.focus({ preventScroll: true });
  });
  $("menuPageSize").addEventListener("change", (event) => {
    const value = event.target.value === "all" ? "all" : Number(event.target.value);
    if (![12, 18, "all"].includes(value)) return;
    menuPageSize = value;
    menuPage = 1;
    renderMenu();
    $("menuPageSize").focus({ preventScroll: true });
  });
  $("menuPagination").addEventListener("click", (event) => {
    const button = event.target.closest("[data-menu-page]");
    if (!button || button.disabled) return;
    menuPage = Number(button.dataset.menuPage);
    renderMenu();
    document.querySelector(`[data-menu-page="${menuPage}"]`)?.focus({ preventScroll: true });
    $("menuResultCount").scrollIntoView({ block: "nearest" });
  });
  $("dishGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addOrRemoveDish(button.dataset.add, button);
  });
  $("openShopping").addEventListener("click", openShoppingDialog);
  $("copyShopping").addEventListener("click", copyShoppingList);
  document.querySelector(".kitchen-sync-tabs").addEventListener("click", (event) => {
    const button = event.target.closest("[data-kitchen-tab]");
    if (button) switchKitchenTab(button.dataset.kitchenTab);
  });
  $("openCloudOrders").addEventListener("click", () => {
    switchTab("kitchen", true);
    switchKitchenTab("cloud");
  });
  $("refreshCloudOrders").addEventListener("click", refreshCloudOrders);
  $("cloudOrdersPanel").addEventListener("click", (event) => {
    const action = event.target.closest("[data-cloud-action]");
    if (action) handleCloudAction(action.dataset.cloudId, action.dataset.cloudAction, action);
    const copy = event.target.closest("[data-cloud-copy]");
    if (copy) copyCloudOrder(copy.dataset.cloudCopy);
  });
  $("shoppingStaples").addEventListener("click", (event) => {
    const button = event.target.closest("[data-staple]");
    if (!button || button.dataset.staple === state.staple || !Object.hasOwn(STAPLE_OPTIONS, button.dataset.staple)) return;
    state.staple = button.dataset.staple;
    reconcileShoppingChecks();
    saveState(true);
    renderShopping();
    document.querySelector(`[data-staple="${state.staple}"]`)?.focus({ preventScroll: true });
  });
  $("shoppingDialog").addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-shopping-group]");
    if (!checkbox) return;
    const group = shoppingGroups().find((item) => item.key === checkbox.dataset.shoppingGroup);
    if (!group) return;
    group.sources.forEach((source) => {
      if (checkbox.checked) state.shoppingChecks[source.key] = true;
      else delete state.shoppingChecks[source.key];
    });
    saveState(true);
    renderShopping();
    document.querySelector(`[data-shopping-group="${CSS.escape(group.key)}"]`)?.focus({ preventScroll: true });
  });
  $("draftList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    const id = button.dataset.remove;
    const index = state.draft.indexOf(id);
    addOrRemoveDish(id);
    const nextRemove = $("draftList").children[Math.max(0, Math.min(index, state.draft.length - 1))]?.querySelector("button");
    (nextRemove || $("randomButton")).focus({ preventScroll: true });
  });
  $("randomButton").addEventListener("click", () => chooseLuckyDishes("dishes"));
  $("randomHotpotButton").addEventListener("click", () => chooseLuckyDishes("hotpot"));
  $("rerollButton").addEventListener("click", () => chooseLuckyDishes());
  $("luckyGuidance").addEventListener("click", (event) => {
    if (!event.target.closest("[data-lucky-all]")) return;
    activeCategory = "all";
    renderMenu();
    chooseLuckyDishes();
  });
  $("luckyDishes").addEventListener("click", (event) => {
    const revealButton = event.target.closest("[data-lucky-reveal]");
    const replaceButton = event.target.closest("[data-lucky-replace]");
    if (revealButton) revealLucky(Number(revealButton.dataset.luckyReveal));
    if (replaceButton) replaceLuckyDish(Number(replaceButton.dataset.luckyReplace));
  });
  $("addLuckyButton").addEventListener("click", () => {
    const hotpotMode = luckyMode === "hotpot";
    const expectedCount = hotpotMode ? 1 : 2;
    if (luckyIds.length !== expectedCount || luckyRevealed.filter(Boolean).length !== expectedCount) return;
    const newDishes = luckyIds.filter((id) => !state.draft.includes(id));
    if (!newDishes.length) return;
    const motions = newDishes.map((id) => {
      const index = luckyIds.indexOf(id);
      return captureDraftMotion(null, id, index);
    });
    state.draft.push(...newDishes);
    lastAddedIds = newDishes;
    reconcileShoppingChecks();
    saveState(true);
    renderAll();
    motions.forEach((snapshot, index) => {
      window.setTimeout(() => animateDishToDraft(snapshot), index * 120);
    });
    if (window.innerWidth <= 900) $("draftTitle").focus();
    else $("addLuckyButton").focus({ preventScroll: true });
    showToast(hotpotMode ? "火锅已夹进今晚菜单，食材也已汇入采购单。" : `${newDishes.length} 道新小菜已加入，已有的没有重复添加。`);
  });
  $("peopleMinus").addEventListener("click", () => changePeople(-1));
  $("peoplePlus").addEventListener("click", () => changePeople(1));
  $("orderNote").addEventListener("input", (event) => {
    state.note = event.target.value;
    saveState();
  });
  $("orderForm").addEventListener("submit", submitOrder);
  $("kitchenOrders").addEventListener("click", (event) => {
    const button = event.target.closest("[data-order-action]");
    if (button) handleOrderAction(button.dataset.id, button.dataset.orderAction);
  });
  $("previousMonth").addEventListener("click", () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
    renderCalendar();
  });
  $("nextMonth").addEventListener("click", () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
    renderCalendar();
  });
  $("currentMonth").addEventListener("click", () => {
    calendarCursor = new Date();
    renderCalendar();
  });
  $("calendarGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-calendar-date]");
    if (button) openDayDialog(button.dataset.calendarDate);
  });
  $("goOrderFromHistory").addEventListener("click", () => switchTab("menu", true));
  document.addEventListener("click", (event) => {
    const menuButton = event.target.closest("[data-switch-menu]");
    if (menuButton) switchTab("menu", true);
    if (event.target.closest("#mealPhotoPicker")) $("mealPhotoInput")?.click();
    const mealButton = event.target.closest("[data-open-meal]");
    if (mealButton) openMealDialog(mealButton.dataset.openMeal);
    const closeButton = event.target.closest("[data-close]");
    if (closeButton) $(closeButton.dataset.close).close();
    const ratingButton = event.target.closest("[data-rating]");
    if (ratingButton && currentMealId) {
      const meal = state.meals.find((item) => item.id === currentMealId);
      const rating = Number(ratingButton.dataset.rating);
      if (!meal || rating < 1 || rating > 5) return;
      meal.rating = rating;
      meal.ratedAt = new Date().toISOString();
      saveState(true);
      renderMealDialog(meal.id);
      renderGallery();
      renderKitchen();
      document.querySelector(`[data-rating="${rating}"]`)?.focus({ preventScroll: true });
    }
  });
  $("mealDialogContent").addEventListener("change", (event) => {
    if (event.target.id === "mealPhotoInput") uploadMealPhoto(event.target);
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("close", () => {
      const previous = lastFocused.get(dialog);
      if (previous && previous !== document.body && previous.isConnected && previous.getClientRects().length) previous.focus({ preventScroll: true });
      else document.querySelector("[role='tab'][aria-selected='true']")?.focus({ preventScroll: true });
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
}

function acceptCustomRecipe(recipe) {
  const normalized = normaliseRecipe(recipe);
  if (!normalized || CURRENT_BY_ID.has(normalized.id)) return;
  CURRENT_DISHES.push(normalized);
  if (DISHES !== CURRENT_DISHES) DISHES.push(normalized);
  CURRENT_BY_ID.set(normalized.id, normalized);
  MENU_SEARCH_INDEX.set(normalized.id, normalizeSearchText([normalized.name, normalized.category, normalized.description, "自己加的菜", ...normalized.ingredients.map(item => item.name)].join(" ")));
  if (!MENU_FILTERS.some(filter => filter.id === "custom")) MENU_FILTERS.push({ id: "custom", label: "自己加的菜", kind: null, tags: ["custom"], categories: [], nonSoup: false });
  renderFilterButtons();
}

function init() {
  window.CustomDishes?.load().forEach(acceptCustomRecipe);
  window.CustomDishes?.connect("journal", ({ duplicate, recipe }, addToDraft) => {
    acceptCustomRecipe(recipe);
    activeCategory = duplicate ? (recipe.kind === "hotpot" ? "hotpot" : "all") : "custom";
    searchQuery = recipe.name;
    $("menuSearch").value = recipe.name;
    menuPage = 1;
    renderFilterButtons();
    if (addToDraft && !state.draft.includes(recipe.id)) addOrRemoveDish(recipe.id, document.querySelector(`[data-add="${recipe.id}"]`));
    else {
      renderMenu();
      showToast(duplicate ? "这道菜已经在菜谱里了，已帮你找到。" : "已存进自己的菜谱，点“想吃”即可加入。");
    }
    document.querySelector(`[data-dish="${recipe.id}"]`)?.scrollIntoView({ behavior: motionPreference.matches ? "auto" : "smooth", block: "center" });
  });
  const now = new Date();
  const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  $("todayStamp").textContent = `${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} / ${weekdays[now.getDay()]}`;
  calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  reconcileShoppingChecks();
  renderFilterButtons();
  renderAll();
  bindEvents();
  initCloudOrders();
}

init();
