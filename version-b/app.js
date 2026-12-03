"use strict";

const LEGACY_DISHES = [
  { id: "tomato-beef", name: "番茄土豆炖牛腩", category: "热菜", minutes: 75, tag: "慢慢炖，也值得", description: "番茄化成浓汤，土豆软糯，牛腩留着一点嚼头。适合早点把火开上。", art: "beef" },
  { id: "scallion-chicken-rice", name: "葱油鸡腿饭", category: "主食", minutes: 35, tag: "一碗就满足", description: "鸡腿煎出金黄脆皮，葱油慢慢浇上去。米饭要记得多添半碗。", art: "rice" },
  { id: "garlic-shrimp", name: "蒜香黄油虾", category: "热菜", minutes: 25, tag: "锅里滋滋响", description: "蒜末和黄油抱在一起，虾肉弹嫩。最后那点汤汁，留给米饭。", art: "shrimp" },
  { id: "mushroom-greens", name: "香菇扒菜心", category: "清爽", minutes: 15, tag: "今晚也有绿", description: "菜心脆嫩，香菇厚实，薄薄一层蚝油芡汁，简单但不敷衍。", art: "greens" },
  { id: "mapo-tofu", name: "麻婆豆腐", category: "热菜", minutes: 25, tag: "热气拌进饭里", description: "豆腐小块慢煨，麻辣咸香。想吃清淡些，也可以少放一点辣。", art: "tofu" },
  { id: "melon-meatball-soup", name: "冬瓜丸子汤", category: "汤羹", minutes: 35, tag: "先喝一口热汤", description: "手打肉丸软嫩，冬瓜煮到微微透明。清清淡淡，也很熨帖。", art: "meatball" },
  { id: "pepper-pork", name: "青椒肉丝", category: "热菜", minutes: 25, tag: "经典送饭菜", description: "青椒留着脆劲儿，肉丝滑嫩入味。大火快炒，锅气最重要。", art: "pepper" },
  { id: "teriyaki-salmon", name: "照烧三文鱼", category: "热菜", minutes: 30, tag: "偶尔换个口味", description: "鱼皮煎脆，照烧汁收到微亮。配一颗西兰花，就是完整一盘。", art: "salmon" },
  { id: "cabbage-dumplings", name: "白菜猪肉饺子", category: "主食", minutes: 45, tag: "一起包更有趣", description: "白菜清甜，肉馅多汁。可以边聊天边包，最后几只歪一点也没关系。", art: "dumpling" },
  { id: "potato-shreds", name: "酸辣土豆丝", category: "清爽", minutes: 20, tag: "脆口那一盘", description: "土豆丝洗去淀粉，大火快炒。一点酸、一点辣，专门负责开胃。", art: "potato" },
  { id: "corn-rib-soup", name: "玉米胡萝卜排骨汤", category: "汤羹", minutes: 60, tag: "汤在灶上咕嘟", description: "玉米甜、胡萝卜软，排骨慢慢煲出鲜味。回家的路上就能惦记。", art: "corn" },
  { id: "chicken-soba", name: "凉拌鸡丝荞麦面", category: "主食", minutes: 25, tag: "清爽也顶饱", description: "鸡丝、黄瓜和荞麦面拌在一起，芝麻酱香一点，夏天也很合适。", art: "noodles" }
];

const SHARED_RECIPES = Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : [];
const DISHES = SHARED_RECIPES.map(recipe => ({
  ...recipe,
  tag: recipe.kind === "hotpot" ? "两个人，围一锅" : "今晚加一道家常小菜"
}));
const ALL_KNOWN_DISHES = [
  ...DISHES,
  ...LEGACY_DISHES.filter(legacy => !DISHES.some(recipe => recipe.id === legacy.id))
];

const STORAGE_KEY = "shahe-supper-press:version-b:v2";
const LEGACY_STORAGE_KEY = "shahe-supper-press:version-b:v1";
const CATEGORIES = ["全部", "小菜", "火锅"];
const FORTUNES = [
  "今晚宜把手机放远一点，把热饭吃慢一点。",
  "第一筷先夹最想吃的，平凡日子也有优先席。",
  "今天的收尾工作：添一碗饭，留一点闲话。",
  "小八掐指一算，桌边的好心情比菜式更紧要。",
  "不用等特别的日子，热饭上桌就值得庆祝。"
];
const VIEW_COPY = {
  menu: { eyebrow: "THE SUPPER MENU · 今晚吃点什么", title: "今晚，想吃什么？", description: "不用想得太隆重。几道家常菜，两只碗，就是一天里很好的收尾。" },
  kitchen: { eyebrow: "KITCHEN TICKETS · 小厨请接单", title: "小票已到，开火吧。", description: "从待接单到热腾腾出餐，让每一顿心意都有着落。完成后记得留一颗星、一张照片。" },
  memories: { eyebrow: "DAYS WE ATE WELL · 好好吃饭记录", title: "有饭吃的日子。", description: "不必精修每一张照片。那些普通的晚饭，回头看，都是我们一起过生活的证据。" }
};
const RATING_COPY = ["把今天的心情，留在小票背面。", "今天有点凑合，下次再好好做。", "平平淡淡，也是一顿饱饭。", "味道不错，值得再做一次。", "很好吃，小厨偷偷得意一下。", "一桌都光盘，今天太幸福了！"];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = id => document.getElementById(id);
const getDish = id => ALL_KNOWN_DISHES.find(dish => dish.id === id);
const uid = prefix => `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
const escapeHTML = value => String(value ?? "").replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
const localDateKey = value => {
  const date = value instanceof Date ? value : new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const displayDate = value => new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(new Date(value));
const displayDateTime = value => new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(value));
const safePhoto = value => typeof value === "string" && /^data:image\/(jpeg|png|webp);base64,/i.test(value) ? value : "";

function blankState() {
  return {
    draft: { dishIds: [], diners: 2, taste: "按菜单原味", note: "" },
    orders: [],
    meals: [],
    shopping: { signature: "", checkedKeys: [] }
  };
}

function loadState() {
  const fallback = blankState();
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    const legacy = current === null ? localStorage.getItem(LEGACY_STORAGE_KEY) : null;
    const stored = JSON.parse(current === null ? legacy || "null" : current);
    if (!stored || typeof stored !== "object") return fallback;
    const validIds = (ids, limit = 50) => Array.isArray(ids) ? [...new Set(ids.filter(id => getDish(id)))].slice(0, limit) : [];
    fallback.draft.dishIds = validIds(stored.draft?.dishIds, DISHES.length);
    fallback.draft.diners = Math.min(6, Math.max(1, Number.isInteger(stored.draft?.diners) ? stored.draft.diners : 2));
    fallback.draft.taste = ["按菜单原味", "清淡一点", "少辣", "可以辣一点"].includes(stored.draft?.taste) ? stored.draft.taste : "按菜单原味";
    fallback.draft.note = typeof stored.draft?.note === "string" ? stored.draft.note.slice(0, 120) : "";
    const storedSignature = typeof stored.shopping?.signature === "string" ? stored.shopping.signature : "";
    const currentSignature = makeDraftSignature(fallback.draft);
    fallback.shopping = {
      signature: currentSignature,
      checkedKeys: storedSignature === currentSignature && Array.isArray(stored.shopping?.checkedKeys)
        ? [...new Set(stored.shopping.checkedKeys.filter(key => typeof key === "string"))].slice(0, 500)
        : []
    };
    fallback.orders = Array.isArray(stored.orders) ? stored.orders.filter(order => order && typeof order.id === "string" && Array.isArray(order.dishIds) && ["pending", "accepted", "completed"].includes(order.status) && !Number.isNaN(new Date(order.createdAt).getTime())).slice(0, 200).map(order => ({
      id: order.id,
      number: typeof order.number === "string" ? order.number.slice(0, 24) : "S---",
      createdAt: order.createdAt,
      acceptedAt: order.acceptedAt || null,
      completedAt: order.completedAt || null,
      diners: Math.min(6, Math.max(1, Number(order.diners) || 2)),
      taste: typeof order.taste === "string" ? order.taste.slice(0, 20) : "按菜单原味",
      note: typeof order.note === "string" ? order.note.slice(0, 120) : "",
      dishIds: validIds(order.dishIds),
      status: order.status
    })) : [];
    const orderIds = new Set(fallback.orders.map(order => order.id));
    fallback.meals = Array.isArray(stored.meals) ? stored.meals.filter(meal => meal && typeof meal.id === "string" && orderIds.has(meal.orderId) && !Number.isNaN(new Date(meal.completedAt).getTime())).slice(0, 200).map(meal => {
      const order = fallback.orders.find(item => item.id === meal.orderId);
      return {
        id: meal.id,
        orderId: meal.orderId,
        completedAt: meal.completedAt,
        dishIds: validIds(meal.dishIds?.length ? meal.dishIds : order.dishIds),
        rating: Math.min(5, Math.max(0, Number.isInteger(meal.rating) ? meal.rating : 0)),
        note: typeof meal.note === "string" ? meal.note.slice(0, 160) : "",
        photo: safePhoto(meal.photo)
      };
    }) : [];
    return fallback;
  } catch (error) {
    console.warn("本地记录读取失败，已使用空白账本。", error);
    return fallback;
  }
}

let state = loadState();
let currentView = "menu";
let currentFilter = "全部";
let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let randomIds = [];
let randomPhase = "idle";
let drawTimers = [];
let reviewOrderId = null;
let reviewRating = 0;
let reviewPhoto = "";
let toastTimer = null;
let storageWarningShown = false;
let newlyAddedIds = new Set();
let addedFeedbackTimer = null;
let newOrderId = null;
let orderPerformanceTimer = null;
let currentShoppingText = "";
const focusOrigins = new WeakMap();
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageWarningShown = false;
    return true;
  } catch (error) {
    console.warn("本地记录保存失败。", error);
    if (!storageWarningShown) {
      showToast("浏览器存储空间不足。可以先删掉过大的照片，再继续保存。", 5000);
      storageWarningShown = true;
    }
    return false;
  }
}

function showToast(message, duration = 2800) {
  const toast = byId("toast");
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), duration);
}

function openDialog(dialog, preserveParent = false) {
  if (!dialog || dialog.open) return;
  if (!preserveParent) {
    $$('dialog[open]').forEach(open => {
      if (open !== dialog) open.close();
    });
  }
  focusOrigins.set(dialog, document.activeElement);
  dialog.showModal();
  requestAnimationFrame(() => {
    const target = $("[data-initial-focus]", dialog) || $("[data-close-dialog]", dialog) || $("button, input, select, textarea", dialog);
    target?.focus({ preventScroll: true });
  });
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

const DISH_PHOTOS = {
  "tomato-beef": ["tomato-beef.webp", "番茄炖牛肉与蔬菜实拍"],
  "scallion-chicken-rice": ["teriyaki-chicken-rice.webp", "鸡腿与米饭实拍"],
  "garlic-shrimp": ["garlic-shrimp.webp", "蒜香煎虾实拍"],
  "mushroom-greens": ["mushroom-greens.webp", "香菇青菜实拍"],
  "mapo-tofu": ["mapo-tofu.webp", "麻婆豆腐实拍"],
  "melon-meatball-soup": ["melon-meatball-soup.webp", "冬瓜蔬菜汤食材实拍"],
  "pepper-pork": ["pepper-pork.webp", "青椒肉丝实拍"],
  "teriyaki-salmon": ["teriyaki-salmon.webp", "照烧三文鱼与西兰花实拍"],
  "cabbage-dumplings": ["dumplings.webp", "饺子实拍"],
  "potato-shreds": ["potato-shreds.webp", "酸辣土豆丝与凉菜实拍"],
  "corn-rib-soup": ["corn-rib-soup.webp", "甜玉米食材实拍"],
  "chicken-soba": ["chicken-soba.webp", "荞麦面与蔬菜实拍"]
};

function dishArt(dish, compact = false) {
  if (dish.image && DISHES.some(recipe => recipe.id === dish.id)) {
    const genericHotpotPhoto = dish.image.endsWith("hotpot-ingredients.webp");
    const alt = genericHotpotPhoto
      ? `桌上摆放生菜、菌菇、肉片与火锅的食材实拍，作为${dish.name}的配菜参考`
      : `${dish.name}的实物菜图`;
    return `<img class="dish-photo${compact ? " dish-photo-compact" : ""}" src="${dish.image}" width="1200" height="800" loading="lazy" alt="${escapeHTML(alt)}">`;
  }
  const photo = DISH_PHOTOS[dish.id];
  if (photo) return `<img class="dish-photo${compact ? " dish-photo-compact" : ""}" src="assets/dishes/${photo[0]}" width="960" height="720" loading="lazy" alt="${photo[1]}：${escapeHTML(dish.name)}">`;
  const commonStart = `<svg viewBox="0 0 240 155" role="img" aria-label="${escapeHTML(dish.name)}的手绘菜品插画" xmlns="http://www.w3.org/2000/svg"><title>${escapeHTML(dish.name)}手绘插画</title><g stroke="#604938" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`;
  const plate = `<ellipse cx="121" cy="126" rx="91" ry="12" fill="#8e6e4b" opacity=".12" stroke="none"/><ellipse cx="119" cy="78" rx="91" ry="56" fill="#f5efdf"/><ellipse cx="119" cy="78" rx="77" ry="44" fill="#e4d6bc"/><path d="M34 94q81 53 170 0" fill="none" opacity=".28"/><path d="m24 55-7 55M17 55h13M215 56l8 59M214 56v18M220 56v18M226 56v18" fill="none" opacity=".7"/>`;
  const bowl = `<ellipse cx="120" cy="126" rx="82" ry="12" fill="#8e6e4b" opacity=".13" stroke="none"/><path d="M45 69h151q-5 60-75 60T45 69Z" fill="#f4eddd"/><ellipse cx="120" cy="69" rx="76" ry="35" fill="#d6bb88"/><path d="M84 133h72" fill="none"/>`;
  const art = {
    beef: `${plate}<path d="M52 79q12-40 65-40t68 38q-5 38-63 43T52 79" fill="#bc6248"/><g fill="#a85837"><path d="m70 62 31-11 20 22-17 22-31-7z"/><path d="m124 87 27-16 26 17-13 24-34-3z"/><path d="m91 94 25-5 13 20-27 10-18-10z"/></g><g fill="#e8b864"><path d="m120 48 23-5 12 18-18 15-21-10z"/><path d="m64 88 17-9 17 17-10 17-24-6z"/><path d="m154 62 14-3 12 12-11 13-17-5z"/></g><g fill="#7a8865" stroke="#53634a"><path d="m102 63 4-19 10 14-3 11M128 60l12-19 2 20-8 7M97 103l-17 9 5-17 12-1"/></g><path d="m76 68 20-8M136 88l15-8" stroke="#d99b73"/>`,
    rice: `${bowl}<path d="M52 63q8-47 68-45 58 0 70 45-57 33-138 0" fill="#faf4df"/><path d="m84 51 12-4M104 33l8 2M140 29l8 5M157 48l12 1M115 57l9-3" stroke="#c7b999"/><path d="M81 52q6-25 29-21l19 6 23 1q17 9 13 31-14 20-43 14-32 5-41-31" fill="#dca15d"/><path d="M98 40q-8 19 6 33M121 39q-6 20 9 35M144 45q-3 13 7 22" fill="none" stroke="#9b6439"/><g stroke="#586c4c" stroke-width="3"><path d="m76 33 21 20M86 26l21 18M144 24l-8 24M155 28l-12 25M120 24l5 19"/></g><circle cx="159" cy="76" r="11" fill="#e8be60"/><circle cx="159" cy="76" r="6" fill="#e3a84d"/>`,
    shrimp: `${plate}<path d="M58 88q12-38 64-39 52-1 65 39-9 34-62 35-54 0-67-35" fill="#e5cc9c"/><g fill="none" stroke="#d77f5e" stroke-width="15"><path d="M76 72q-3-23 18-22 19 1 13 20-3 10-15 14"/><path d="M116 82q-3-23 18-22 19 1 13 20-3 10-15 14"/><path d="M91 104q-3-20 16-20"/></g><g fill="#b96149"><path d="m69 88-14 10 19 2M103 96l-9 15 18-5M123 114l-2 13 14-11"/></g><g fill="#f4e2aa" stroke="#a98442"><path d="m113 57 8-5 5 6-8 6zM147 62l8-4 5 6-8 5zM72 103l8-5 5 6-8 5zM116 99l7-4 5 5-7 5z"/></g><g fill="#788765"><path d="m85 49 8-11 2 14M146 100l18-4-9 12M103 88l-16-2 10-8"/></g>`,
    greens: `${plate}<ellipse cx="118" cy="85" rx="64" ry="31" fill="#c2b77c"/><g fill="#77875f" stroke="#536449"><path d="M117 104Q72 99 72 53q37 1 48 42M116 100q-16-43 3-70 32 28 9 66M126 103q5-49 44-52-1 44-38 57M106 108q-43 4-52-31 34-15 53 21M128 105q26-37 49-22-9 30-43 29"/></g><g fill="#ece0b3" stroke="#83906c"><path d="m115 96 3 26M104 78l11 41M127 76l-1 41M95 81l20 38M144 83l-20 34" stroke-width="5"/></g><g fill="#866343"><path d="M61 68q-4-16 13-18 18-1 22 16zM143 61q0-18 19-17 18 2 16 18z"/></g><path d="M73 68v15M156 62v17" stroke="#d9c6a2" stroke-width="7"/>`,
    tofu: `${bowl}<ellipse cx="120" cy="69" rx="66" ry="29" fill="#a9513d"/><g fill="#efe1b5" stroke="#a77654"><path d="m75 52 24-7 15 15-12 18-26-5z"/><path d="m112 45 24 3 4 22-23 8-12-18z"/><path d="m145 65 25-4 9 17-22 13-17-9z"/><path d="m95 76 24-2 15 19-20 13-24-12z"/></g><g fill="#75865f" stroke="none"><path d="m83 45 4-14 4 14-4 4zM137 38l4-13 3 15-4 3zM158 94l13-4-6 10-7 1zM121 83l7-13 3 14-6 4z"/></g><path d="m72 87 10 4M142 51l11 3M107 62l8 3" stroke="#be7251"/>`,
    meatball: `${bowl}<ellipse cx="120" cy="68" rx="66" ry="28" fill="#e7d9a8"/><g fill="#d7c29b" stroke="#8d7555"><circle cx="91" cy="65" r="18"/><circle cx="132" cy="78" r="19"/><circle cx="147" cy="51" r="15"/></g><g fill="#e9e0b9" stroke="#a9aa7c"><path d="m68 71 15-9 10 13-7 16-17-3zM107 45l18-8 9 11-7 14-18-2zM152 77l17-4 7 12-11 13-15-6z"/></g><g fill="#7d8e65" stroke="none"><path d="m94 53 5-16 5 16-5 5zM120 63l-13-9 3 16 9 1zM155 58l15-8-5 15-9 1zM105 86l-10 11 2-15 8-3z"/></g><path d="M70 97q52 18 103-3" fill="none" stroke="#c2ad79"/>`,
    pepper: `${plate}<path d="M51 85q17-43 69-42 53-1 70 41-10 36-68 38-57 0-71-37" fill="#d9c49b"/><g fill="none" stroke="#8b5c3f" stroke-width="7"><path d="m77 56 63 45M93 47l62 38M63 79l51 34M104 47l-20 56M139 47l-25 63M162 59l-22 48"/></g><g fill="none" stroke="#6b8357" stroke-width="10"><path d="M68 88q15-40 34-32M103 98q14-48 37-49M133 103q19-43 36-38M81 108q16-30 33-22"/></g><g fill="#bfd08b" stroke="none"><path d="m91 48 9-5 4 6-10 5zM139 45l10-4 3 6-10 5zM163 57l10-1 1 7-10 2z"/></g><path d="m146 80 18 8" stroke="#a44f3d" stroke-width="5"/>`,
    salmon: `${plate}<path d="M54 97q12-52 60-54 58-4 73 44-5 33-60 38-56 3-73-28" fill="#c5b788"/><path d="m77 65 46-30 48 34-23 44-55-7z" fill="#db8965"/><path d="m89 66 40-23M95 79l46-28M104 94l49-31M121 104l41-29" stroke="#f1bd8f" stroke-width="4"/><path d="m77 65 16 41 55 7 23-44" fill="none" stroke="#8c573e"/><g fill="#6e855c" stroke="#4f6949"><path d="M62 107q-20-25-2-37 15-2 19 14 13-17 28-5 4 22-20 32zM154 41q-1-20 15-21 8 4 8 14 13-8 19 5-2 16-24 17z"/></g><circle cx="166" cy="87" r="13" fill="#e6c46e"/><path d="M166 75v24M154 87h24" stroke="#f3df9f"/>`,
    dumpling: `${plate}<path d="M52 89q11-45 68-47 58 0 70 45-9 35-67 37-59-1-71-35" fill="#e0cba3"/><g fill="#f0dfb5" stroke="#8b7354"><path d="M57 78q8-38 40-25 26 13 5 36-27 6-45-11Z"/><path d="M99 60q17-40 46-18 22 21-4 39-28-2-42-21Z"/><path d="M124 91q21-39 49-13 17 24-11 37-26-6-38-24Z"/><path d="M72 103q16-29 42-10 17 19-5 31-24-2-37-21Z"/></g><g fill="none" stroke="#a18a65" stroke-width="1.5"><path d="m68 61 5 10 6-12 5 11 7-9M112 45l5 12 8-10 4 12 8-6M141 80l4 11 8-8 3 11 9-4M86 99l6 9 6-9 6 11"/></g><path d="M44 53q-9-17 6-25 16-5 23 10" fill="#a3b183"/>`,
    potato: `${plate}<path d="M53 87q12-43 68-44 55 0 68 42-10 35-65 37-57-1-71-35" fill="#ddc793"/><g fill="none" stroke="#e7c66f" stroke-width="6"><path d="m72 54 58 53M84 48l63 51M66 66l47 44M98 45l69 40M59 85l63-28M76 105l80-41M92 112l78-39M115 113l60-35M61 74l78-20M82 57l80 33"/></g><g stroke="#aa513d" stroke-width="4"><path d="m77 88 13-12M138 61l13 10M117 100l15-11"/></g><g fill="#73815e" stroke="none"><path d="m89 44 8-9 2 12-6 3zM147 107l12-5-4 10-7 1zM72 69l-11-6 5 12 7-1z"/></g>`,
    corn: `${bowl}<ellipse cx="120" cy="69" rx="66" ry="28" fill="#e9cd83"/><g fill="#e5b94f" stroke="#9f7839"><circle cx="91" cy="57" r="21"/><circle cx="149" cy="75" r="20"/></g><g fill="#f5d779" stroke="none"><circle cx="84" cy="49" r="4"/><circle cx="95" cy="48" r="4"/><circle cx="82" cy="60" r="4"/><circle cx="96" cy="60" r="4"/><circle cx="90" cy="69" r="4"/><circle cx="143" cy="66" r="4"/><circle cx="155" cy="65" r="4"/><circle cx="141" cy="78" r="4"/><circle cx="154" cy="79" r="4"/></g><g fill="#dfb18c" stroke="#86664f"><path d="m108 75 13-18 16 2 4 17-15 13zM111 38l10-12 15 4 2 13-15 9z"/></g><path d="m67 79 23-7M149 42l18 7" stroke="#cd784c" stroke-width="9"/><path d="m85 91 12 5M127 43l4-12" stroke="#75855d" stroke-width="4"/>`,
    noodles: `${bowl}<ellipse cx="120" cy="67" rx="65" ry="29" fill="#d8bd83"/><g fill="none" stroke="#ae8c51" stroke-width="3"><path d="M60 62q20-24 39 0t40 0 40 0M57 72q20-24 39 0t40 0 42 0M67 82q20-24 39 0t40 0 31 0M72 50q20-20 37 1t39 0 27 0M78 92q20-20 37 0t30 0"/></g><g fill="#e7d0b0" stroke="#977859"><path d="m85 37 8-18 10 3-4 22M102 39l8-22 10 3-4 22M121 38l8-21 10 4-5 21"/></g><g fill="none" stroke="#64815a" stroke-width="5"><path d="m74 79 21-40M88 83l24-43M134 83l20-38M145 80l21-32"/></g><g fill="#f0e2b6" stroke="none"><circle cx="105" cy="53" r="2"/><circle cx="129" cy="64" r="2"/><circle cx="114" cy="79" r="2"/><circle cx="150" cy="50" r="2"/></g><path d="m151 89 19-11" stroke="#a54f3b" stroke-width="5"/>`
  };
  return `${commonStart}${compact ? "" : `<path d="M19 131h200" stroke="#b9a385" stroke-dasharray="2 5"/>`}${art[dish.art] || plate}</g></svg>`;
}

function icon(name, extraClass = "") {
  return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function starIcons(rating, compact = false) {
  return Array.from({ length: 5 }, (_, index) => `<svg class="icon${index < rating ? " is-lit" : ""}" aria-hidden="true" style="width:${compact ? 13 : 22}px;height:${compact ? 13 : 22}px;stroke-width:1.4;fill:${index < rating ? "currentColor" : "none"}"><use href="#i-star"/></svg>`).join("");
}

function summarizeSelection(dishIds) {
  const counts = { dish: 0, hotpot: 0, legacy: 0 };
  dishIds.forEach(id => {
    const kind = getDish(id)?.kind;
    counts[kind === "dish" || kind === "hotpot" ? kind : "legacy"] += 1;
  });
  return [
    counts.dish ? `${counts.dish} 道小菜` : "",
    counts.hotpot ? `${counts.hotpot} 种火锅` : "",
    counts.legacy ? `${counts.legacy} 道旧菜` : ""
  ].filter(Boolean).join(" + ") || "0 项";
}

function makeDraftSignature(draft) {
  return JSON.stringify({ dishIds: [...draft.dishIds].sort(), diners: draft.diners });
}

function ensureShoppingChecks(notify = false) {
  const signature = makeDraftSignature(state.draft);
  if (!state.shopping || typeof state.shopping !== "object") {
    state.shopping = { signature, checkedKeys: [] };
    return false;
  }
  if (state.shopping.signature === signature && Array.isArray(state.shopping.checkedKeys)) return false;
  const hadChecks = Array.isArray(state.shopping.checkedKeys) && state.shopping.checkedKeys.length > 0;
  state.shopping = { signature, checkedKeys: [] };
  if (notify && hadChecks) showToast("菜单或人数变了，旧采购勾选已清空，避免买错。", 3600);
  return hadChecks;
}

function getShoppingPlan(dishIds = state.draft.dishIds, diners = state.draft.diners) {
  const merged = new Map();
  const scale = diners / 2;
  const groupLabels = { vegetable: "蔬菜", protein: "肉蛋水产豆制品", staple: "米面主食", pantry: "粮油调味" };
  dishIds.forEach(id => {
    const dish = getDish(id);
    if (!dish) return;
    const sharedIngredients = DISHES.some(recipe => recipe.id === id) && Array.isArray(dish.ingredients);
    const ingredients = sharedIngredients
      ? dish.ingredients.map(item => ({
          name: item.name,
          quantity: item.amount,
          unit: item.amount === null ? "适量" : item.unit,
          category: groupLabels[item.group] || "其他"
        }))
      : DISH_INGREDIENTS[id] || [];
    ingredients.forEach(item => {
      const category = sharedIngredients ? item.category : SHOPPING_CATEGORY_ORDER.includes(item.category) ? item.category : "其他";
      const name = item.name.trim().replace(/\s+/g, " ");
      const unit = item.unit.trim();
      const key = `${category}|${name}|${unit}`;
      if (!merged.has(key)) merged.set(key, { key, name, unit, category, quantity: null, sources: new Set() });
      const target = merged.get(key);
      if (typeof item.quantity === "number" && Number.isFinite(item.quantity)) {
        target.quantity = (target.quantity || 0) + item.quantity * scale;
      }
      target.sources.add(dish.name);
    });
  });
  const items = [...merged.values()].map(item => ({ ...item, sources: [...item.sources] }));
  const categoryOrder = ["蔬菜", "肉蛋水产豆制品", "肉蛋", "水产", "豆制品", "米面主食", "粮油调味", "其他"];
  const groups = categoryOrder.map(category => ({
    category,
    items: items.filter(item => item.category === category)
  })).filter(group => group.items.length);
  return { items, groups };
}

function formatNumber(value) {
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(value);
}

function formatIngredientAmount(item) {
  if (item.quantity === null) return "适量";
  if (item.unit === "克" && item.quantity >= 1000) return `${formatNumber(item.quantity / 1000)} 千克`;
  return `${formatNumber(item.quantity)} ${item.unit}`;
}

function buildShoppingText(plan = getShoppingPlan()) {
  const checked = new Set(state.shopping.checkedKeys);
  const lines = [
    "沙河晚间食堂｜商店购物单",
    `${summarizeSelection(state.draft.dishIds)} · ${state.draft.diners} 人吃饭 · 2 人基准 × ${formatNumber(state.draft.diners / 2)}`,
    state.draft.dishIds.map(id => getDish(id)?.name).filter(Boolean).join("、"),
    ""
  ];
  plan.groups.forEach(group => {
    lines.push(`【${group.category}】`);
    group.items.forEach(item => {
      const source = item.sources.join("、");
      lines.push(`${checked.has(item.key) ? "[x]" : "[ ]"} ${item.name}｜${formatIngredientAmount(item)}｜用于：${source}`);
    });
    lines.push("");
  });
  lines.push("说明：数字为采购参考；「适量」按口味与家中库存取用，不作精确克数换算。");
  return lines.join("\n");
}

function renderShoppingProgress(plan = getShoppingPlan()) {
  const keys = new Set(plan.items.map(item => item.key));
  const checked = new Set(state.shopping.checkedKeys.filter(key => keys.has(key)));
  const total = plan.items.length;
  byId("shopping-progress-text").textContent = `${checked.size} / ${total}`;
  byId("shopping-progress-bar").max = total;
  byId("shopping-progress-bar").value = checked.size;
  byId("shopping-progress-bar").textContent = `${checked.size} / ${total}`;
  byId("clear-shopping-checks").disabled = checked.size === 0;
}

function renderShoppingList() {
  ensureShoppingChecks();
  const plan = getShoppingPlan();
  const validKeys = new Set(plan.items.map(item => item.key));
  const checked = new Set(state.shopping.checkedKeys.filter(key => validKeys.has(key)));
  state.shopping.checkedKeys = [...checked];
  const dishCount = state.draft.dishIds.length;
  byId("shopping-dish-summary").textContent = `${summarizeSelection(state.draft.dishIds)} · ${state.draft.diners} 人`;
  byId("shopping-inline-meta").textContent = dishCount ? `按 ${state.draft.diners} 人份换算 · ${plan.items.length} 项食材` : "先选菜，再生成商店购物单";
  $$('[data-shopping-preview-meta]').forEach(element => {
    element.textContent = dishCount ? `${state.draft.diners} 人份 · ${plan.items.length} 项食材已汇总` : "先选菜，自动汇总采购单";
  });
  byId("shopping-empty").hidden = dishCount > 0;
  byId("shopping-groups").hidden = dishCount === 0;
  byId("copy-shopping").disabled = dishCount === 0;
  byId("shopping-groups").innerHTML = plan.groups.map(group => `<section class="shopping-group" aria-labelledby="shopping-group-${escapeHTML(group.category)}"><h3 id="shopping-group-${escapeHTML(group.category)}"><span>${escapeHTML(group.category)}</span><small>${group.items.length} 项</small></h3><div class="shopping-group-items">${group.items.map(item => {
    const isChecked = checked.has(item.key);
    const tasteNote = item.quantity === null ? `<small class="taste-only">按口味 / 家中库存</small>` : "";
    return `<label class="shopping-item${isChecked ? " is-checked" : ""}" data-shopping-row="${escapeHTML(item.key)}"><input type="checkbox" data-shopping-check="${escapeHTML(item.key)}" ${isChecked ? "checked" : ""}><span class="shopping-checkmark">${icon("check")}</span><span class="shopping-item-name"><strong>${escapeHTML(item.name)}</strong><small>用于：${escapeHTML(item.sources.join("、"))}</small></span><span class="shopping-amount">${formatIngredientAmount(item)}${tasteNote}</span></label>`;
  }).join("")}</div></section>`).join("");
  renderShoppingProgress(plan);
  currentShoppingText = buildShoppingText(plan);
}

function openShopping() {
  renderShoppingList();
  byId("shopping-copy-status").textContent = "";
  byId("shopping-copy-fallback").hidden = true;
  byId("shopping-fallback-label").hidden = true;
  openDialog(byId("shopping-dialog"), byId("planner-dialog").open);
}

function changeShoppingCheck(input) {
  const key = input.dataset.shoppingCheck;
  if (!getShoppingPlan().items.some(item => item.key === key)) return;
  const checked = new Set(state.shopping.checkedKeys);
  if (input.checked) checked.add(key);
  else checked.delete(key);
  state.shopping.checkedKeys = [...checked];
  input.closest(".shopping-item")?.classList.toggle("is-checked", input.checked);
  saveState();
  renderShoppingProgress();
  currentShoppingText = buildShoppingText();
}

function legacyCopyText(text) {
  const dialog = byId("shopping-dialog");
  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("aria-label", "临时购物清单复制框");
  textarea.className = "clipboard-proxy";
  $(".dialog-paper", dialog).append(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);
  let copied = false;
  try {
    copied = Boolean(document.execCommand?.("copy"));
  } catch (error) {
    console.warn("兼容复制不可用，改为手动选择。", error);
  }
  textarea.remove();
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  return copied;
}

async function copyShoppingList() {
  if (!state.draft.dishIds.length) {
    showToast("先选几道菜，才有可以复制的购物单。");
    return;
  }
  currentShoppingText = buildShoppingText();
  let copied = false;
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(currentShoppingText);
      copied = true;
    } catch (error) {
      console.warn("安全剪贴板不可用，尝试兼容复制。", error);
    }
  }
  if (!copied) copied = legacyCopyText(currentShoppingText);
  const status = byId("shopping-copy-status");
  if (copied) {
    status.textContent = "复制成功：分类、数量与勾选标记都已放进剪贴板。";
    status.classList.remove("is-error");
    byId("shopping-copy-fallback").hidden = true;
    byId("shopping-fallback-label").hidden = true;
    showToast("购物清单复制好了，可以发给一起买菜的人。");
    return;
  }
  const fallback = byId("shopping-copy-fallback");
  fallback.value = currentShoppingText;
  fallback.hidden = false;
  byId("shopping-fallback-label").hidden = false;
  fallback.focus();
  fallback.select();
  fallback.setSelectionRange(0, fallback.value.length);
  status.textContent = "没有自动复制成功。清单文字已在下方展开并选中，请按 Ctrl+C（Mac 为 Command+C）手动复制。";
  status.classList.add("is-error");
  showToast("浏览器拦住了自动复制，已改为手动选择清单。", 4200);
}

function getDishStats() {
  const stats = new Map(DISHES.map(dish => [dish.id, { count: 0, last: null }]));
  state.meals.forEach(meal => {
    meal.dishIds.forEach(id => {
      const item = stats.get(id);
      if (!item) return;
      item.count += 1;
      if (!item.last || new Date(meal.completedAt) > new Date(item.last)) item.last = meal.completedAt;
    });
  });
  return stats;
}

function renderCounts() {
  $$('[data-draft-count]').forEach(element => { element.textContent = state.draft.dishIds.length; });
  const activeOrders = state.orders.filter(order => order.status !== "completed").length;
  $$('[data-order-dot]').forEach(element => { element.hidden = activeOrders === 0; });
  $$('[data-kitchen-count]').forEach(element => {
    element.hidden = activeOrders === 0;
    element.textContent = activeOrders;
  });
}

function renderMenu() {
  const stats = getDishStats();
  const dishes = currentFilter === "全部"
    ? DISHES
    : DISHES.filter(dish => currentFilter === "火锅" ? dish.kind === "hotpot" : dish.kind === "dish");
  byId("results-count").textContent = `${dishes.length} 道候选`;
  byId("dish-grid").innerHTML = dishes.map(dish => {
    const selected = state.draft.dishIds.includes(dish.id);
    const dishStats = stats.get(dish.id);
    const history = dishStats.count
      ? `在家做过 <strong>${dishStats.count}</strong> 次 · 上次 ${displayDateTime(dishStats.last)}`
      : `还没有在家做过 · 等一个第一次`;
    return `<article class="dish-card${selected ? " is-selected" : ""}${newlyAddedIds.has(dish.id) ? " just-added" : ""}" data-dish-card="${dish.id}">
      <div class="dish-card-top"><span>${dish.kind === "hotpot" ? "HOTPOT" : "DISH"} / ${String(DISHES.indexOf(dish) + 1).padStart(2, "0")}</span><span class="dish-category">${dish.kind === "hotpot" ? "火锅 · " : "小菜 · "}${dish.category}</span></div>
      <div class="dish-art">${dishArt(dish)}</div>
      <div class="dish-info"><h3>${dish.name}</h3><p class="dish-description">${dish.description}</p></div>
      <div class="dish-meta"><span class="dish-time">${icon("clock")}约 ${dish.minutes} 分钟</span><span class="dish-tag">${dish.tag}</span></div>
      <p class="dish-history">${history}</p>
      <div class="dish-actions"><button class="add-dish" type="button" data-dish-action="${dish.id}" aria-pressed="${selected}" aria-label="${selected ? "从今晚菜单移除" : "把"}${dish.name}${selected ? "" : "加入今晚菜单"}">${icon(selected ? "check" : "plus")}<span>${selected ? "已放进今晚，点按移除" : "今晚想吃"}</span></button></div>
    </article>`;
  }).join("");
}

function renderPlannerPreview() {
  byId("planner-preview-list").innerHTML = state.draft.dishIds.length
    ? state.draft.dishIds.map((id, index) => {
      const dish = getDish(id);
      return `<div class="preview-item"><span><small>${String(index + 1).padStart(2, "0")}.</small> ${dish.name}</span><small>${dish.minutes} min</small></div>`;
    }).join("")
    : `<p class="preview-empty">还没有盖下想吃的章。<br>先从左边的菜牌里挑几道吧。</p>`;
}

function renderPlanner() {
  const draft = state.draft;
  byId("planner-items").innerHTML = draft.dishIds.length
    ? draft.dishIds.map(id => {
      const dish = getDish(id);
      return `<div class="planner-item${newlyAddedIds.has(dish.id) ? " just-added" : ""}" data-planner-dish="${dish.id}"><div class="planner-item-art">${dishArt(dish, true)}</div><div><h3>${dish.name}</h3><small>${dish.category} · 约 ${dish.minutes} 分钟</small></div><button class="icon-button" type="button" data-remove-dish="${dish.id}" aria-label="移除${dish.name}">${icon("trash")}</button></div>`;
    }).join("")
    : `<div class="planner-empty"><img src="assets/hachi-official.png" width="84" height="79" alt="等小票的小八官方角色照片"><h3>小票还是空白的</h3><p>先回去盖几个“今晚想吃”的章。</p><button class="button button-outline" type="button" data-browse-menu>回去看看菜牌${icon("arrow")}</button></div>`;
  const disabled = draft.dishIds.length === 0;
  byId("planner-settings").classList.toggle("is-disabled", disabled);
  byId("fewer-diners").disabled = disabled || draft.diners <= 1;
  byId("more-diners").disabled = disabled || draft.diners >= 6;
  byId("submit-order").disabled = disabled;
  byId("diner-count").textContent = `${draft.diners} 人`;
  byId("taste-select").value = draft.taste;
  byId("order-note").value = draft.note;
  byId("note-count").textContent = `${draft.note.length} / 120`;
  byId("planner-total").textContent = `${summarizeSelection(draft.dishIds)} · ${draft.diners} 人`;
}

function renderOrders() {
  const orders = [...state.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const pending = state.orders.filter(order => order.status === "pending").length;
  const accepted = state.orders.filter(order => order.status === "accepted").length;
  byId("kitchen-status-summary").textContent = pending + accepted ? `${pending} 张待接单 · ${accepted} 张正在灶上` : "现在没有等待出餐的小票";
  if (!orders.length) {
    byId("orders-list").innerHTML = `<div class="empty-state"><img src="assets/hachi-official.png" width="104" height="98" alt="等厨房开单的小八官方角色照片"><h3>灶上还没有小票</h3><p>今晚的菜单递过来以后，这里会出现一张厨房订单。接单、出餐，都在这台设备上完成。</p><button class="button button-primary" type="button" data-go-view="menu">去写第一张饭票${icon("arrow")}</button></div>`;
    return;
  }
  const statusCopy = { pending: "待接单", accepted: "灶上进行中", completed: "已出餐" };
  byId("orders-list").innerHTML = orders.map(order => {
    const meal = state.meals.find(item => item.orderId === order.id);
    const names = order.dishIds.map(getDish).filter(Boolean);
    const action = order.status === "pending"
      ? `<button class="button button-primary" type="button" data-order-action="accepted" data-order-id="${order.id}">小厨接单${icon("kitchen")}</button>`
      : order.status === "accepted"
        ? `<button class="button button-primary" type="button" data-order-action="completed" data-order-id="${order.id}">完成出餐${icon("check")}</button>`
        : `<button class="button button-outline" type="button" data-review-id="${order.id}">${meal?.rating || meal?.photo || meal?.note ? "看看餐后小记" : "补评分和照片"}${icon(meal?.photo ? "photo" : "star")}</button>`;
    return `<article class="order-ticket${order.status === "completed" ? " is-completed" : ""}${order.id === newOrderId ? " just-submitted" : ""}" data-order-card="${order.id}">
      <div class="ticket-top"><div><span class="ticket-kicker">SHAHE HOME KITCHEN</span><strong class="order-number">#${escapeHTML(order.number)}</strong></div><span class="order-status status-${order.status}">${statusCopy[order.status]}</span></div>
      <time class="ticket-time" datetime="${order.createdAt}">下单 ${displayDateTime(order.createdAt)}</time>
      <ul class="ticket-items">${names.map(dish => `<li><span>${dish.name}</span><small>× 1</small></li>`).join("")}</ul>
      <div class="order-meta"><span>${order.diners} 人吃饭</span><span>${escapeHTML(order.taste)}</span></div>
      <div class="ticket-note"><strong>大厨注：</strong>${order.note ? escapeHTML(order.note) : "没有额外留言，按家里的老习惯来。"}</div>
      ${meal ? `<div class="ticket-record">${meal.rating ? starIcons(meal.rating, true) : icon("star")}<span>${meal.rating ? `${meal.rating} 星` : "还没评分"} · 出餐 ${displayDateTime(meal.completedAt)}</span></div>` : ""}
      <div class="ticket-actions">${action}</div>
      ${order.status === "completed" ? `<span class="ticket-watermark">好好吃饭</span>` : ""}
    </article>`;
  }).join("");
}

function getMonthMeals() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  return state.meals.filter(meal => {
    const date = new Date(meal.completedAt);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

function renderCalendar() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  byId("calendar-title").textContent = `${year}年 ${month + 1}月`;
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const today = localDateKey(new Date());
  const cells = [];
  for (let index = 0; index < cellCount; index += 1) {
    const day = index - firstWeekday + 1;
    if (day < 1 || day > daysInMonth) {
      cells.push(`<div class="calendar-day is-empty" role="gridcell" aria-hidden="true"></div>`);
      continue;
    }
    const date = new Date(year, month, day);
    const key = localDateKey(date);
    const count = state.meals.filter(meal => localDateKey(meal.completedAt) === key).length;
    const classes = ["calendar-day", key === today ? "is-today" : "", count ? "has-meal" : ""].filter(Boolean).join(" ");
    cells.push(`<div class="${classes}" role="gridcell"><button type="button" ${count ? `data-day="${key}"` : "disabled"} aria-label="${month + 1}月${day}日，${count ? `${count} 顿吃饭记录` : "没有吃饭记录"}${key === today ? "，今天" : ""}"><span>${day}</span>${count ? `<span class="meal-count">${icon("bowl")} ${count} 顿</span>` : ""}</button></div>`);
  }
  byId("calendar-grid").innerHTML = cells.join("");
}

function renderMonthlySummary() {
  const meals = getMonthMeals();
  const dayCount = new Set(meals.map(meal => localDateKey(meal.completedAt))).size;
  const counts = new Map();
  meals.forEach(meal => meal.dishIds.forEach(id => counts.set(id, (counts.get(id) || 0) + 1)));
  const favoriteId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const favorite = favoriteId ? getDish(favoriteId) : null;
  const rated = meals.filter(meal => meal.rating > 0);
  const average = rated.length ? (rated.reduce((sum, meal) => sum + meal.rating, 0) / rated.length).toFixed(1) : null;
  byId("monthly-summary").innerHTML = `<p class="eyebrow">A LETTER FROM THIS MONTH</p><h3>${calendarCursor.getMonth() + 1}月吃饭小结</h3><strong class="monthly-number">${meals.length}</strong><span class="monthly-number-label">${meals.length ? "顿认真吃完的饭" : "顿饭，暂时没有记录"}</span><div class="monthly-detail">${meals.length ? `有 <strong>${dayCount}</strong> 个日子留下了吃饭的小蓝印。<br>${favorite ? `最常出现的是「<strong>${favorite.name}</strong>」。<br>` : ""}${average ? `认真评过的饭，平均 <strong>${average} 星</strong>。` : "评一颗星，就能留下这顿饭的心情。"}` : "过去不需要预写。第一顿饭完成后，这里会自然长出属于你们的小结。"}</div><p class="monthly-hand">${meals.length ? "不是什么大日子，也值得记得。" : "等第一顿晚饭，落一枚小印章。"}</p>`;
}

function renderRecentMemories() {
  const meals = [...state.meals].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 6);
  if (!meals.length) {
    byId("recent-memory-list").innerHTML = `<div class="empty-state"><h3>这里以后会有一面饭桌照片墙</h3><p>不需要精致摆盘。一盘热菜、两只碗，甚至吃了一半才想起来拍，都很好。</p><button class="button button-outline" type="button" data-go-view="menu">去安排第一顿饭${icon("arrow")}</button></div>`;
    return;
  }
  byId("recent-memory-list").innerHTML = meals.map(meal => {
    const names = meal.dishIds.map(getDish).filter(Boolean).map(dish => dish.name).join("、");
    const photo = safePhoto(meal.photo);
    return `<article class="memory-card">${photo ? `<img class="memory-photo" src="${photo}" alt="${displayDate(meal.completedAt)}的晚餐照片" loading="lazy">` : `<div class="memory-photo" role="img" aria-label="这顿饭没有上传照片">${icon("photo")}</div>`}<div><time datetime="${meal.completedAt}">${displayDate(meal.completedAt)}</time><h4>${escapeHTML(names)}</h4>${meal.rating ? `<div class="mini-rating" aria-label="评分${meal.rating}星">${starIcons(meal.rating, true)}</div>` : ""}<p>${meal.note ? escapeHTML(meal.note) : "那一天也有好好吃饭。"}</p><button class="text-button" type="button" data-day="${localDateKey(meal.completedAt)}">看这一天${icon("arrow")}</button></div></article>`;
  }).join("");
}

function renderMemories() {
  renderCalendar();
  renderMonthlySummary();
  renderRecentMemories();
}

function renderAll() {
  renderCounts();
  renderMenu();
  renderPlannerPreview();
  renderPlanner();
  renderShoppingList();
  renderOrders();
  renderMemories();
}

function markAddedFeedback(ids) {
  newlyAddedIds = new Set(ids);
  clearTimeout(addedFeedbackTimer);
  addedFeedbackTimer = setTimeout(() => {
    newlyAddedIds.clear();
    $$(".just-added").forEach(element => element.classList.remove("just-added"));
  }, reducedMotion() ? 0 : 850);
}

function toggleDish(id, forceAdd = false) {
  const dish = getDish(id);
  if (!dish) return;
  const selected = state.draft.dishIds.includes(id);
  const adding = !selected;
  if (selected && !forceAdd) {
    state.draft.dishIds = state.draft.dishIds.filter(dishId => dishId !== id);
    showToast(`已把「${dish.name}」从今晚菜单拿走`);
  } else if (!selected) {
    state.draft.dishIds.push(id);
    showToast(`「${dish.name}」盖章，放进今晚了`);
  }
  ensureShoppingChecks(true);
  saveState();
  if (adding) markAddedFeedback([id]);
  renderAll();
}

function switchView(view, shouldScroll = true) {
  if (!VIEW_COPY[view]) return;
  currentView = view;
  Object.entries(VIEW_COPY).forEach(([name, copy]) => {
    const tab = byId(`tab-${name}`);
    const panel = byId(`panel-${name}`);
    const active = name === view;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
    if (active) {
      byId("view-eyebrow").textContent = copy.eyebrow;
      byId("workspace-title").textContent = copy.title;
      byId("view-description").textContent = copy.description;
    }
  });
  $$('[data-go-view]').forEach(button => button.classList.toggle("is-active", button.dataset.goView === view));
  if (view === "kitchen") renderOrders();
  if (view === "memories") renderMemories();
  if (shouldScroll) byId("workspace").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function getRandomPool(kind) {
  return DISHES.filter(dish => dish.kind === kind);
}

function clearDrawTimers() {
  drawTimers.forEach(clearTimeout);
  drawTimers = [];
}

function sampleTwoDishesAndHotpot() {
  const dishes = [...getRandomPool("dish")];
  const pickedDishes = [];
  while (pickedDishes.length < 2 && dishes.length) {
    const index = Math.floor(Math.random() * dishes.length);
    pickedDishes.push(dishes.splice(index, 1)[0].id);
  }
  const hotpots = getRandomPool("hotpot");
  const hotpot = hotpots[Math.floor(Math.random() * hotpots.length)];
  return hotpot && pickedDishes.length === 2 ? [...pickedDishes, hotpot.id] : [];
}

function updateRandomControls() {
  const drawing = randomPhase === "drawing";
  const ready = randomPhase === "ready";
  byId("start-draw").disabled = drawing;
  byId("reroll-dishes").disabled = !ready;
  byId("add-random-dishes").disabled = !ready;
  byId("start-draw").innerHTML = drawing ? `${icon("refresh")}小八正在揭签…` : `${icon("stick")}摇一摇，抽 2 菜 1 锅`;
  byId("draw-ceremony").classList.toggle("is-shaking", drawing && !reducedMotion());
  $$('[data-replace-random]').forEach(button => { button.disabled = drawing; });
}

function renderRandomCards(revealCount = 3, revealingIndex = -1, replacementIndex = -1) {
  const numerals = ["壹", "贰", "叁"];
  byId("random-dishes").innerHTML = randomIds.map((id, index) => {
    if (index >= revealCount) {
      return `<article class="random-dish fortune-card is-covered" data-random-slot="${index}" aria-hidden="true"><div class="wood-stick-back"><span>HACHI'S SUPPER</span><strong>${numerals[index]}</strong><small>小八晚餐签</small></div></article>`;
    }
    const dish = getDish(id);
    const hotpot = dish.kind === "hotpot";
    const alreadyAdded = state.draft.dishIds.includes(id);
    const classes = ["random-dish", "fortune-card", "is-revealed", index === revealingIndex ? "is-revealing" : "", index === replacementIndex ? "is-replaced" : ""].filter(Boolean).join(" ");
    return `<article class="${classes}" data-random-slot="${index}" data-random-card="${id}" data-random-kind="${dish.kind}"><div class="fortune-card-top"><span>${hotpot ? "火锅签" : `小菜签 ${index + 1}`}</span><small>NO. ${String(DISHES.indexOf(dish) + 1).padStart(2, "0")}</small></div>${dishArt(dish, true)}<h3>${dish.name}</h3><p>${hotpot ? "火锅" : "小菜"} · ${dish.category} · 约 ${dish.minutes} 分钟</p><div class="fortune-card-actions"><button class="text-button" type="button" data-replace-random="${id}" aria-label="单换${hotpot ? "火锅" : `第${index + 1}道小菜`}，当前是${dish.name}">${icon("refresh")}只换这${hotpot ? "锅" : "道"}</button><button class="text-button" type="button" data-add-random-single="${id}">${alreadyAdded ? `今晚已有这${hotpot ? "锅" : "道"}` : `只加这${hotpot ? "锅" : "道"}`}</button></div></article>`;
  }).join("");
  updateRandomControls();
  updateRandomAddLabel();
}

function updateRandomAddLabel() {
  const additions = randomIds.filter(id => !state.draft.dishIds.includes(id)).length;
  const label = additions === 0 ? "2 菜 1 锅都已在今晚" : additions === 3 ? "2 菜 1 锅全加入" : `加入其余 ${additions} 项`;
  byId("add-random-dishes").innerHTML = `${label}${icon("plus")}`;
}

function finishDraw() {
  randomPhase = "ready";
  const names = randomIds.map(id => getDish(id).name).join("、");
  byId("draw-status").textContent = `两道小菜和一种火锅揭晓：${names}。可以整组加入，也可以单换其中一项。`;
  const fortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  const note = byId("fortune-note");
  note.hidden = false;
  note.innerHTML = `<strong>小八签语 · 本地随机</strong><span>${fortune}</span>`;
  updateRandomControls();
}

function startDraw() {
  const picks = sampleTwoDishesAndHotpot();
  if (picks.length !== 3) {
    prepareRandomDialog();
    return;
  }
  clearDrawTimers();
  randomIds = picks;
  randomPhase = "drawing";
  byId("fortune-note").hidden = true;
  byId("draw-status").textContent = "木签晃起来了，小八先替你抽两道小菜和一种火锅。";
  renderRandomCards(0);
  if (reducedMotion()) {
    renderRandomCards(3);
    finishDraw();
    return;
  }
  [360, 650, 940].forEach((delay, index) => {
    drawTimers.push(setTimeout(() => {
      if (randomPhase !== "drawing") return;
      renderRandomCards(index + 1, index);
      byId("draw-status").textContent = `${index === 2 ? "火锅" : `第 ${index + 1} 道小菜`}落桌：${getDish(randomIds[index]).name}`;
    }, delay));
  });
  drawTimers.push(setTimeout(() => {
    if (randomPhase === "drawing") finishDraw();
  }, 1120));
}

function replaceRandomDish(id) {
  if (randomPhase !== "ready") return;
  const index = randomIds.indexOf(id);
  const current = getDish(id);
  if (index < 0 || !current) return;
  const remaining = getRandomPool(current.kind).filter(dish => !randomIds.includes(dish.id));
  if (!remaining.length) {
    showToast(`没有别的${current.kind === "hotpot" ? "火锅" : "小菜"}可换了。`, 3200);
    return;
  }
  const replacement = remaining[Math.floor(Math.random() * remaining.length)];
  randomIds[index] = replacement.id;
  renderRandomCards(3, -1, index);
  byId("draw-status").textContent = `${current.kind === "hotpot" ? "火锅" : `第 ${index + 1} 道小菜`}换成「${replacement.name}」，另外两项没有动。`;
  requestAnimationFrame(() => byId("random-dishes").querySelector(`[data-replace-random="${replacement.id}"]`)?.focus({ preventScroll: true }));
}

function prepareRandomDialog() {
  clearDrawTimers();
  const enough = getRandomPool("dish").length >= 2 && getRandomPool("hotpot").length >= 1;
  randomIds = [];
  randomPhase = enough ? "idle" : "insufficient";
  byId("random-intro").textContent = `固定从全部 ${getRandomPool("dish").length} 道小菜与 ${getRandomPool("hotpot").length} 种火锅抽取，不受菜单筛选影响；结果一定是 2 菜 1 锅。`;
  byId("random-dishes").innerHTML = "";
  byId("fortune-note").hidden = true;
  byId("draw-status").textContent = enough
    ? "前两根签各抽一道不重样的小菜，第三根只抽火锅。每一项都能单独换。"
    : "小菜不足两道或暂时没有火锅，无法组成 2 菜 1 锅。";
  byId("start-draw").hidden = !enough;
  updateRandomControls();
  updateRandomAddLabel();
}

function openRandom() {
  prepareRandomDialog();
  openDialog(byId("random-dialog"));
}

function setMenuFilter(category) {
  if (!CATEGORIES.includes(category)) return;
  currentFilter = category;
  $$('[data-filter]').forEach(button => {
    const active = button.dataset.filter === category;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderMenu();
}

function playOrderArrival(order) {
  clearTimeout(orderPerformanceTimer);
  byId("flying-order-number").textContent = `#${order.number}`;
  if (!reducedMotion()) {
    const performance = byId("order-performance");
    performance.hidden = false;
    performance.classList.remove("is-playing");
    requestAnimationFrame(() => performance.classList.add("is-playing"));
  }
  orderPerformanceTimer = setTimeout(() => {
    byId("order-performance").hidden = true;
    newOrderId = null;
    $$(".just-submitted").forEach(ticket => ticket.classList.remove("just-submitted"));
  }, reducedMotion() ? 0 : 1150);
}

function submitOrder() {
  if (!state.draft.dishIds.length) {
    showToast("小票还是空白的，先选几道想吃的菜吧。");
    return;
  }
  const now = new Date().toISOString();
  const order = {
    id: uid("order"),
    number: `S${String(state.orders.length + 1).padStart(3, "0")}`,
    createdAt: now,
    acceptedAt: null,
    completedAt: null,
    diners: state.draft.diners,
    taste: state.draft.taste,
    note: state.draft.note.trim(),
    dishIds: [...state.draft.dishIds],
    status: "pending"
  };
  state.orders.push(order);
  newOrderId = order.id;
  state.draft = { dishIds: [], diners: state.draft.diners, taste: "按菜单原味", note: "" };
  ensureShoppingChecks();
  saveState();
  closeDialog(byId("planner-dialog"));
  renderAll();
  switchView("kitchen");
  playOrderArrival(order);
  showToast(`饭票 #${order.number} 已贴到厨房，等小厨接单。`, 3600);
}

function updateOrderStatus(id, nextStatus) {
  const order = state.orders.find(item => item.id === id);
  if (!order) return;
  const now = new Date().toISOString();
  if (nextStatus === "accepted" && order.status === "pending") {
    order.status = "accepted";
    order.acceptedAt = now;
    saveState();
    renderAll();
    showToast(`小厨已接下 #${order.number}，灶上开火。`);
    return;
  }
  if (nextStatus === "completed" && order.status === "accepted") {
    order.status = "completed";
    order.completedAt = now;
    if (!state.meals.some(meal => meal.orderId === order.id)) {
      state.meals.push({ id: uid("meal"), orderId: order.id, completedAt: now, dishIds: [...order.dishIds], rating: 0, note: "", photo: "" });
    }
    saveState();
    renderAll();
    openReview(order.id, true);
  }
}

function renderRating() {
  byId("rating-stars").innerHTML = Array.from({ length: 5 }, (_, index) => {
    const rating = index + 1;
    return `<button class="rating-star${rating <= reviewRating ? " is-active" : ""}" type="button" data-rating="${rating}" aria-pressed="${rating === reviewRating}" aria-label="${rating} 星">${icon("star")}</button>`;
  }).join("");
  byId("rating-caption").textContent = RATING_COPY[reviewRating];
}

function renderPhotoPreview() {
  const preview = byId("photo-preview");
  const photo = safePhoto(reviewPhoto);
  preview.hidden = !photo;
  preview.innerHTML = photo ? `<img src="${photo}" alt="待保存的这顿饭照片预览"><button class="icon-button" type="button" data-remove-photo aria-label="移除这张照片">${icon("trash")}</button>` : "";
}

function openReview(orderId, celebrate = false) {
  const order = state.orders.find(item => item.id === orderId);
  const meal = state.meals.find(item => item.orderId === orderId);
  if (!order || !meal) return;
  reviewOrderId = orderId;
  const celebration = byId("supper-celebration");
  celebration.hidden = !celebrate;
  celebration.classList.toggle("is-celebrating", celebrate && !reducedMotion());
  celebration.classList.toggle("is-static", celebrate && reducedMotion());
  reviewRating = meal.rating;
  reviewPhoto = safePhoto(meal.photo);
  byId("review-dishes").textContent = `${displayDate(order.completedAt || meal.completedAt)} · ${order.dishIds.map(getDish).filter(Boolean).map(dish => dish.name).join("、")}`;
  byId("review-note").value = meal.note;
  byId("meal-photo").value = "";
  renderRating();
  renderPhotoPreview();
  openDialog(byId("review-dialog"));
}

function saveReview() {
  const meal = state.meals.find(item => item.orderId === reviewOrderId);
  if (!meal) return;
  meal.rating = reviewRating;
  meal.note = byId("review-note").value.trim().slice(0, 160);
  meal.photo = safePhoto(reviewPhoto);
  saveState();
  renderAll();
  closeDialog(byId("review-dialog"));
  showToast("这顿晚饭已经存进月历和饭后小记。", 3300);
}

function openDay(key) {
  const meals = state.meals.filter(meal => localDateKey(meal.completedAt) === key).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  if (!meals.length) return;
  byId("day-title").textContent = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date(`${key}T12:00:00`));
  byId("day-records").innerHTML = meals.map((meal, index) => {
    const order = state.orders.find(item => item.id === meal.orderId);
    const names = meal.dishIds.map(getDish).filter(Boolean).map(dish => dish.name).join("、");
    const photo = safePhoto(meal.photo);
    return `<article class="day-record"><h3>${meals.length > 1 ? `第 ${index + 1} 顿 · ` : ""}${escapeHTML(names)}</h3><div class="day-record-meta"><span>${displayDateTime(meal.completedAt)} 出餐</span><span>${order?.diners || 2} 人吃饭</span></div>${meal.rating ? `<div class="rating-inline" aria-label="评分${meal.rating}星">${starIcons(meal.rating)}</div>` : ""}${photo ? `<img class="day-record-photo" src="${photo}" alt="${displayDate(meal.completedAt)}这顿饭的照片" loading="lazy">` : ""}${meal.note ? `<p class="day-record-note">${escapeHTML(meal.note)}</p>` : ""}<button class="text-button" type="button" data-review-id="${meal.orderId}">${meal.rating || meal.note || photo ? "改一改餐后小记" : "补上评分与照片"}${icon("note")}</button></article>`;
  }).join("");
  openDialog(byId("day-dialog"));
}

function handlePhoto(file) {
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showToast("请选择 JPG、PNG 或 WebP 图片。", 3800);
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    showToast("照片有点大，请选择 12MB 以内的图片。", 3800);
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => showToast("照片没有读成功，换一张再试试。");
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => showToast("这张照片无法打开，换一张再试试。");
    image.onload = () => {
      const maximum = 1280;
      const scale = Math.min(1, maximum / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      context.fillStyle = "#f3ecdd";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      reviewPhoto = canvas.toDataURL("image/jpeg", .8);
      renderPhotoPreview();
      showToast("照片放好了，保存小记后就会留下来。");
    };
    image.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

function bindEvents() {
  document.addEventListener("click", event => {
    const goView = event.target.closest("[data-go-view]");
    if (goView) {
      closeDialog(goView.closest("dialog"));
      switchView(goView.dataset.goView);
      return;
    }
    const tab = event.target.closest("[data-view]");
    if (tab) {
      switchView(tab.dataset.view);
      return;
    }
    if (event.target.closest("[data-open-planner]")) {
      renderPlanner();
      openDialog(byId("planner-dialog"));
      return;
    }
    if (event.target.closest("[data-open-shopping]")) {
      openShopping();
      return;
    }
    if (event.target.closest("[data-open-random]")) {
      openRandom();
      return;
    }
    const close = event.target.closest("[data-close-dialog]");
    if (close) {
      closeDialog(close.closest("dialog"));
      return;
    }
    if (event.target.closest("[data-browse-menu]")) {
      closeDialog(byId("planner-dialog"));
      switchView("menu");
      return;
    }
    const filter = event.target.closest("[data-filter]");
    if (filter && CATEGORIES.includes(filter.dataset.filter)) {
      setMenuFilter(filter.dataset.filter);
      return;
    }
    const dishButton = event.target.closest("[data-dish-action]");
    if (dishButton) {
      toggleDish(dishButton.dataset.dishAction);
      return;
    }
    const removeDish = event.target.closest("[data-remove-dish]");
    if (removeDish) {
      toggleDish(removeDish.dataset.removeDish);
      return;
    }
    const replaceRandom = event.target.closest("[data-replace-random]");
    if (replaceRandom) {
      replaceRandomDish(replaceRandom.dataset.replaceRandom);
      return;
    }
    const randomSingle = event.target.closest("[data-add-random-single]");
    if (randomSingle) {
      const id = randomSingle.dataset.addRandomSingle;
      if (!state.draft.dishIds.includes(id)) toggleDish(id, true);
      randomSingle.textContent = `今晚已有这${getDish(id)?.kind === "hotpot" ? "锅" : "道"}`;
      updateRandomAddLabel();
      showToast("这一项已经放进今晚，可以从今晚菜单里继续调整。");
      return;
    }
    const orderAction = event.target.closest("[data-order-action]");
    if (orderAction) {
      updateOrderStatus(orderAction.dataset.orderId, orderAction.dataset.orderAction);
      return;
    }
    const review = event.target.closest("[data-review-id]");
    if (review) {
      openReview(review.dataset.reviewId);
      return;
    }
    const day = event.target.closest("[data-day]");
    if (day) {
      openDay(day.dataset.day);
      return;
    }
    const rating = event.target.closest("[data-rating]");
    if (rating) {
      reviewRating = Number(rating.dataset.rating);
      renderRating();
      const next = $(`[data-rating="${Math.min(5, reviewRating + 1)}"]`) || $("[data-rating='1']");
      if (event.detail === 0) next?.focus();
      return;
    }
    if (event.target.closest("[data-remove-photo]")) {
      reviewPhoto = "";
      byId("meal-photo").value = "";
      renderPhotoPreview();
    }
  });

  byId("fewer-diners").addEventListener("click", () => {
    state.draft.diners = Math.max(1, state.draft.diners - 1);
    ensureShoppingChecks(true);
    saveState();
    renderAll();
  });
  byId("more-diners").addEventListener("click", () => {
    state.draft.diners = Math.min(6, state.draft.diners + 1);
    ensureShoppingChecks(true);
    saveState();
    renderAll();
  });
  byId("taste-select").addEventListener("change", event => {
    state.draft.taste = event.target.value;
    saveState();
  });
  byId("order-note").addEventListener("input", event => {
    state.draft.note = event.target.value;
    byId("note-count").textContent = `${event.target.value.length} / 120`;
    saveState();
  });
  byId("shopping-groups").addEventListener("change", event => {
    const input = event.target.closest("[data-shopping-check]");
    if (input) changeShoppingCheck(input);
  });
  byId("copy-shopping").addEventListener("click", copyShoppingList);
  byId("clear-shopping-checks").addEventListener("click", () => {
    state.shopping.checkedKeys = [];
    saveState();
    renderShoppingList();
    showToast("已清空采购勾选，菜单和人数都没有动。");
  });
  byId("submit-order").addEventListener("click", submitOrder);
  byId("start-draw").addEventListener("click", startDraw);
  byId("reroll-dishes").addEventListener("click", startDraw);
  byId("add-random-dishes").addEventListener("click", () => {
    if (randomPhase !== "ready") return;
    const additions = randomIds.filter(id => !state.draft.dishIds.includes(id));
    state.draft.dishIds = [...new Set([...state.draft.dishIds, ...additions])];
    ensureShoppingChecks(true);
    saveState();
    markAddedFeedback(additions);
    renderAll();
    closeDialog(byId("random-dialog"));
    openDialog(byId("planner-dialog"));
    showToast(additions.length ? `2 菜 1 锅已整组核对，新增 ${additions} 项，没有重复。` : "这两道小菜和火锅已经在今晚菜单里啦。");
  });
  byId("save-review").addEventListener("click", saveReview);
  byId("meal-photo").addEventListener("change", event => handlePhoto(event.target.files?.[0]));
  $(".upload-button").addEventListener("keydown", event => {
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    byId("meal-photo").click();
  });
  byId("previous-month").addEventListener("click", () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
    renderCalendar();
    renderMonthlySummary();
  });
  byId("next-month").addEventListener("click", () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
    renderCalendar();
    renderMonthlySummary();
  });
  byId("current-month").addEventListener("click", () => {
    calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    renderCalendar();
    renderMonthlySummary();
  });

  $(".view-tabs").addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tabs = $$('[role="tab"]', event.currentTarget);
    const current = tabs.indexOf(document.activeElement);
    let next = current;
    if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    tabs[next].focus();
    switchView(tabs[next].dataset.view, false);
  });

  $$('dialog').forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) closeDialog(dialog);
    });
    dialog.addEventListener("close", () => {
      if (dialog.id === "random-dialog") {
        clearDrawTimers();
        randomPhase = "idle";
        byId("draw-ceremony").classList.remove("is-shaking");
      }
      const origin = focusOrigins.get(dialog);
      if (origin?.isConnected && !origin.closest("[hidden]")) origin.focus({ preventScroll: true });
    });
  });
}

function init() {
  const today = new Date();
  byId("today-label").textContent = `${new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(today)} · 到家以后`;
  byId("dish-total").textContent = DISHES.length;
  bindEvents();
  renderAll();
  switchView("menu", false);
}

init();
