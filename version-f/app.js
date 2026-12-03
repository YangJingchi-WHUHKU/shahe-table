"use strict";

const STORAGE_KEY = "qiguang-conservatory:version-f:v1";
const RECIPES = Array.isArray(window.HOME_RECIPES) ? window.HOME_RECIPES : [];
const BY_ID = new Map(RECIPES.map((recipe) => [recipe.id, recipe]));
const DISHES = RECIPES.filter((recipe) => recipe.kind === "dish");
const HOTPOTS = RECIPES.filter((recipe) => recipe.kind === "hotpot");
const GROUPS = { vegetable: "叶菜与菌菇", protein: "肉蛋豆与海鲜", staple: "米面与主食", pantry: "调味与家中常备" };
const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character]));
const icon = (name) => `<svg aria-hidden="true"><use href="#icon-${name}"/></svg>`;
const uid = () => window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const validIds = (ids) => [...new Set(Array.isArray(ids) ? ids.filter((id) => BY_ID.has(id)) : [])];
const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const asDate = (iso) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};
const formatDate = (date) => `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
const shortDate = (iso) => `${asDate(iso).getMonth() + 1} 月 ${asDate(iso).getDate()} 日`;
const timeText = (iso) => asDate(iso).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
const formatAmount = (amount) => new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(Math.round(amount * 100) / 100);
const quantityText = (item) => item.amount === null ? "适量" : `${formatAmount(item.amount)} ${item.unit}`;
const kindText = (recipe) => recipe.kind === "hotpot" ? "热锅" : "小菜";
const lastFocused = new WeakMap();

let state = loadState();
let currentFilter = "all";
let luckyIds = [];
let calendarCursor = new Date();
let currentMealId = null;
let toastTimer = null;
let copyInProgress = false;

function loadState() {
  const fallback = { version: 1, draft: [], people: 2, note: "", orders: [], meals: [], shoppingChecks: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return fallback;
    const orders = Array.isArray(saved.orders) ? saved.orders.filter((order) => order && typeof order.id === "string" && ["pending", "accepted"].includes(order.status) && validIds(order.items).length).map((order) => ({
      id: order.id,
      reference: String(order.reference || "温室小票").slice(0, 60),
      items: validIds(order.items),
      people: clamp(Math.round(Number(order.people) || 2), 1, 8),
      note: String(order.note || "").slice(0, 160),
      createdAt: order.createdAt || new Date().toISOString(),
      acceptedAt: order.acceptedAt || null,
      status: order.status
    })) : [];
    const meals = Array.isArray(saved.meals) ? saved.meals.filter((meal) => meal && typeof meal.id === "string" && validIds(meal.items).length).map((meal) => ({
      id: meal.id,
      reference: String(meal.reference || "温室小票").slice(0, 60),
      items: validIds(meal.items),
      people: clamp(Math.round(Number(meal.people) || 2), 1, 8),
      note: String(meal.note || "").slice(0, 160),
      createdAt: meal.createdAt || new Date().toISOString(),
      acceptedAt: meal.acceptedAt || null,
      completedAt: meal.completedAt || new Date().toISOString(),
      rating: clamp(Math.round(Number(meal.rating) || 0), 0, 5),
      ratedAt: meal.ratedAt || null,
      photo: meal.photo && /^data:image\/(jpeg|png|webp);base64,/i.test(String(meal.photo.src || "")) ? { src: meal.photo.src, addedAt: meal.photo.addedAt || null } : null
    })).slice(0, 180) : [];
    const checks = saved.shoppingChecks && typeof saved.shoppingChecks === "object" && !Array.isArray(saved.shoppingChecks) ? saved.shoppingChecks : {};
    return {
      version: 1,
      draft: validIds(saved.draft),
      people: clamp(Math.round(Number(saved.people) || 2), 1, 8),
      note: String(saved.note || "").slice(0, 160),
      orders,
      meals,
      shoppingChecks: Object.fromEntries(Object.entries(checks).filter(([key, checked]) => typeof key === "string" && checked === true))
    };
  } catch (_) {
    return fallback;
  }
}

function saveState(showError = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (_) {
    if (showError) showToast("浏览器存储空间不够了，这次修改没能保存。可以换一张小一些的照片再试。", 5600);
    return false;
  }
}

function showToast(message, duration = 3400) {
  clearTimeout(toastTimer);
  $("toast").textContent = message;
  $("toast").classList.add("is-visible");
  toastTimer = window.setTimeout(() => $("toast").classList.remove("is-visible"), duration);
}

function openModal(dialog) {
  if (!dialog) return;
  lastFocused.set(dialog, document.activeElement);
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(() => dialog.querySelector("[data-close]")?.focus({ preventScroll: true }));
}

function imageAlt(recipe) {
  return recipe.image.endsWith("hotpot-ingredients.webp") ? `${recipe.name}所用食材与锅具的场景照片` : `${recipe.name}成品照片`;
}

function drawLucky() {
  const dishes = [...DISHES];
  const pots = [...HOTPOTS];
  for (let index = dishes.length - 1; index > 0; index -= 1) {
    const random = Math.floor(Math.random() * (index + 1));
    [dishes[index], dishes[random]] = [dishes[random], dishes[index]];
  }
  luckyIds = [dishes[0]?.id, dishes[1]?.id, pots[Math.floor(Math.random() * pots.length)]?.id].filter(Boolean);
  renderLucky();
  $("drawFeedback").textContent = "新一枝已经采好；两张小菜签不会重复。";
}

function renderLucky() {
  $("drawGrid").innerHTML = luckyIds.map((id, index) => {
    const recipe = BY_ID.get(id);
    const slot = index === 2 ? "独立热锅" : `小菜标本 0${index + 1}`;
    return `<article class="cutting-card ${recipe.kind === "hotpot" ? "is-hotpot" : ""}">
      <div class="cutting-label"><span>${slot}</span><span>FIG. F${String(index + 1).padStart(2, "0")}</span></div>
      <div class="cutting-photo"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(imageAlt(recipe))}" width="480" height="360" loading="lazy"></div>
      <div class="cutting-copy"><h3>${escapeHTML(recipe.name)}</h3><p>约 ${recipe.minutes} 分钟 · ${state.draft.includes(id) ? "已在小饭桌" : "还长在灵感枝上"}</p></div>
      <button class="swap-cutting" type="button" data-swap-cutting="${index}" aria-label="只换${slot}：${escapeHTML(recipe.name)}">${icon("swap")}只换这${index === 2 ? "锅" : "道"}</button>
    </article>`;
  }).join("");
  const allIncluded = luckyIds.length === 3 && luckyIds.every((id) => state.draft.includes(id));
  $("addDraw").disabled = luckyIds.length !== 3 || allIncluded;
  $("addDraw").innerHTML = `${icon(allIncluded ? "check" : "plus")}<span>${allIncluded ? "这 2 菜 1 锅已加入" : "整组加入今晚"}</span>`;
}

function swapCutting(index) {
  const id = luckyIds[index];
  const current = BY_ID.get(id);
  if (!current) return;
  const pool = RECIPES.filter((recipe) => recipe.kind === current.kind && !luckyIds.includes(recipe.id));
  if (!pool.length) return;
  luckyIds[index] = pool[Math.floor(Math.random() * pool.length)].id;
  renderLucky();
  document.querySelector(`[data-swap-cutting="${index}"]`)?.focus({ preventScroll: true });
  $("drawFeedback").textContent = `只把${current.name}换成${BY_ID.get(luckyIds[index]).name}，其余两项没有变。`;
}

function mealStats(id) {
  const records = state.meals.filter((meal) => meal.items.includes(id)).sort((a, b) => asDate(b.completedAt) - asDate(a.completedAt));
  return { count: records.length, latest: records[0]?.completedAt || null };
}

function renderMenu() {
  document.querySelectorAll("[data-filter]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === currentFilter)));
  const visible = RECIPES.filter((recipe) => currentFilter === "all" || recipe.kind === currentFilter);
  $("menuCount").textContent = currentFilter === "all" ? "整畦 14 样，日常汤羹不混进小菜架" : `这一畦有 ${visible.length} ${currentFilter === "hotpot" ? "口热锅" : "道小菜"}`;
  $("foodGrid").innerHTML = visible.map((recipe) => {
    const selected = state.draft.includes(recipe.id);
    const stats = mealStats(recipe.id);
    return `<article class="food-card ${recipe.kind === "hotpot" ? "is-hotpot" : ""}">
      <div class="food-photo"><img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(imageAlt(recipe))}" width="640" height="480" loading="lazy"><span>${kindText(recipe)}</span></div>
      <div class="food-copy"><div class="food-title"><h3>${escapeHTML(recipe.name)}</h3><span>${String(recipe.minutes).padStart(2, "0")} MIN</span></div><p>${escapeHTML(recipe.description)}</p>
      <div class="food-history">${stats.count ? `已真实做过 ${stats.count} 次 · 上次 ${shortDate(stats.latest)} ${timeText(stats.latest)}` : "还没有做过 · 等第一餐来落笔"}</div>
      <button class="food-add" type="button" data-add="${recipe.id}" aria-pressed="${selected}" aria-label="${selected ? "从今晚的小饭桌移除" : "加入今晚的小饭桌"}：${escapeHTML(recipe.name)}">${icon(selected ? "check" : "plus")}<span>${selected ? "已采下 · 移除" : "采到今晚"}</span></button></div>
    </article>`;
  }).join("");
}

function renderDraft() {
  const count = state.draft.length;
  $("draftCount").textContent = `${count} 道`;
  $("draftEmpty").hidden = count > 0;
  $("submitOrder").disabled = count === 0;
  $("draftList").innerHTML = state.draft.map((id, index) => {
    const recipe = BY_ID.get(id);
    return `<li class="draft-item"><span class="draft-index">${String(index + 1).padStart(2, "0")}</span><span><strong>${escapeHTML(recipe.name)}</strong><small>${kindText(recipe)} · 约 ${recipe.minutes} 分钟</small></span><button type="button" data-remove="${id}" aria-label="从今晚的小饭桌移除${escapeHTML(recipe.name)}">${icon("close")}</button></li>`;
  }).join("");
  $("peopleValue").textContent = `${state.people} 人`;
  $("peopleValue").value = `${state.people} 人`;
  $("peopleMinus").disabled = state.people <= 1;
  $("peoplePlus").disabled = state.people >= 8;
  if ($("orderNote").value !== state.note) $("orderNote").value = state.note;
  $("basketSummary").textContent = count ? `${state.people} 人份 · ${shoppingGroups().length} 类食材已归好` : "先选菜，再按人数算食材";
}

function addOrRemove(id) {
  if (!BY_ID.has(id)) return;
  if (state.draft.includes(id)) {
    state.draft = state.draft.filter((item) => item !== id);
    showToast(`已把小桌上的${BY_ID.get(id).name}拿走。`);
  } else {
    state.draft.push(id);
    showToast(`已把${BY_ID.get(id).name}放到今晚的小饭桌。`);
  }
  $("orderError").hidden = true;
  reconcileChecks();
  saveState(true);
  renderAll();
  document.querySelector(`[data-add="${id}"]`)?.focus({ preventScroll: true });
}

function shoppingSources() {
  return state.draft.flatMap((id) => BY_ID.get(id).ingredients.map((ingredient) => ({
    ...ingredient,
    recipeId: id,
    recipeName: BY_ID.get(id).name,
    amount: ingredient.amount === null ? null : ingredient.amount * state.people / 2
  })));
}

function ingredientKey(item) {
  return `${item.group}::${item.name}::${item.unit}`;
}

function shoppingGroups() {
  const merged = new Map();
  shoppingSources().forEach((source) => {
    const key = ingredientKey(source);
    if (!merged.has(key)) merged.set(key, { key, name: source.name, unit: source.unit, group: source.group, amount: source.amount, sources: [] });
    const item = merged.get(key);
    if (source.amount !== null) item.amount = (item.amount || 0) + source.amount;
    item.sources.push(source);
  });
  return [...merged.values()].map((item) => ({ ...item, checked: state.shoppingChecks[item.key] === true })).sort((a, b) => Object.keys(GROUPS).indexOf(a.group) - Object.keys(GROUPS).indexOf(b.group) || a.name.localeCompare(b.name, "zh-CN"));
}

function reconcileChecks(reset = false) {
  const active = new Set(shoppingSources().map(ingredientKey));
  const oldCount = Object.keys(state.shoppingChecks).length;
  state.shoppingChecks = Object.fromEntries(reset ? [] : Object.entries(state.shoppingChecks).filter(([key, checked]) => checked && active.has(key)));
  return reset ? oldCount > 0 : oldCount !== Object.keys(state.shoppingChecks).length;
}

function basketText() {
  const items = shoppingGroups();
  const meal = state.draft.map((id) => BY_ID.get(id).name).join("、");
  const lines = ["栖光温室 · 今晚的采摘清单", `${state.people} 人份｜${meal}`, `每道菜按 2 人基准 × ${formatAmount(state.people / 2)}；同名、同单位、同类食材已合并。`, ""];
  Object.entries(GROUPS).forEach(([group, title]) => {
    const matches = items.filter((item) => item.group === group);
    if (!matches.length) return;
    lines.push(`【${title}】`);
    matches.forEach((item) => lines.push(`${item.checked ? "[已采]" : "[ ]"} ${item.name} ${quantityText(item)}（来自${item.sources.map((source) => source.recipeName).join("、")}）`));
    lines.push("");
  });
  if (state.note.trim()) lines.push(`给料理台的一句话：${state.note.trim()}`);
  return lines.join("\n").trim();
}

function renderBasket() {
  const items = shoppingGroups();
  const done = items.filter((item) => item.checked).length;
  $("basketIntro").textContent = state.draft.length ? `${state.draft.map((id) => BY_ID.get(id).name).join("、")}｜${state.people} 人份。每个食材按 2 人基准换算，同名同单位合并。` : "先选菜，采摘篮才会长出一张真正的食材清单。";
  $("basketProgress").hidden = !items.length;
  $("basketProgress").innerHTML = items.length ? `<span><strong>${done} / ${items.length}</strong> 类已采好</span><progress max="${items.length}" value="${done}" aria-label="采摘篮勾选进度"></progress>` : "";
  $("basketEmpty").hidden = items.length > 0;
  $("copyBasket").disabled = !items.length || copyInProgress;
  $("basketList").innerHTML = Object.entries(GROUPS).map(([group, title]) => {
    const matches = items.filter((item) => item.group === group);
    if (!matches.length) return "";
    return `<section class="basket-group"><h3>${icon("leaf")}${title}<span>${matches.length} 类</span></h3><ul>${matches.map((item) => `<li class="basket-item ${item.checked ? "is-checked" : ""}"><label><input type="checkbox" data-ingredient="${escapeHTML(item.key)}" ${item.checked ? "checked" : ""} aria-label="${item.checked ? "取消已采" : "标记已采"}：${escapeHTML(item.name)}，${quantityText(item)}"><span class="basket-check" aria-hidden="true">${icon("check")}</span><span class="basket-item-copy"><strong>${escapeHTML(item.name)}</strong><small>${item.sources.map((source) => `${escapeHTML(source.recipeName)} ${quantityText(source)}`).join("、")}</small></span><span class="basket-quantity">${quantityText(item)}</span></label></li>`).join("")}</ul></section>`;
  }).join("");
  $("basketSummary").textContent = state.draft.length ? `${state.people} 人份 · ${items.length} 类食材 · 已采 ${done} 类` : "先选菜，再按人数算食材";
}

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const scratch = document.createElement("textarea");
  scratch.value = text;
  scratch.setAttribute("readonly", "");
  scratch.setAttribute("aria-hidden", "true");
  Object.assign(scratch.style, { position: "fixed", left: "0", top: "0", width: "1px", height: "1px", opacity: "0" });
  $("basketDialog").append(scratch);
  try {
    scratch.focus({ preventScroll: true });
    scratch.select();
    scratch.setSelectionRange(0, scratch.value.length);
    return typeof document.execCommand === "function" && document.execCommand("copy");
  } catch (_) {
    return false;
  } finally {
    scratch.remove();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  }
}

function showManualCopy(text) {
  $("manualCopyText").value = text;
  $("manualCopy").hidden = false;
  $("manualCopyText").focus({ preventScroll: true });
  $("manualCopyText").select();
  $("copyStatus").textContent = "自动复制未完成，请手动复制已经选中的清单文字。";
}

async function copyBasket() {
  if (copyInProgress || !state.draft.length) return;
  const text = basketText();
  copyInProgress = true;
  $("copyBasket").disabled = true;
  $("copyStatus").textContent = "正在把采摘清单放进剪贴板……";
  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        $("manualCopy").hidden = true;
        $("copyStatus").textContent = "已复制整篮食材，可以发给一起买菜的人。";
        showToast("采摘清单复制好了。");
        return;
      } catch (_) {
        if (legacyCopy(text)) {
          $("manualCopy").hidden = true;
          $("copyStatus").textContent = "已用浏览器兼容方式复制清单。";
          return;
        }
        showManualCopy(text);
        return;
      }
    }
    if (legacyCopy(text)) {
      $("manualCopy").hidden = true;
      $("copyStatus").textContent = "已用浏览器兼容方式复制清单。";
    } else {
      showManualCopy(text);
    }
  } catch (_) {
    showManualCopy(text);
  } finally {
    copyInProgress = false;
    $("copyBasket").disabled = !state.draft.length;
  }
}

function openBasket() {
  renderBasket();
  $("manualCopy").hidden = true;
  $("copyStatus").textContent = "";
  openModal($("basketDialog"));
}

function mealTitle(meal) {
  return meal.items.map((id) => BY_ID.get(id)?.name).filter(Boolean).join("、");
}

function renderKitchen() {
  const active = state.orders.filter((order) => ["pending", "accepted"].includes(order.status));
  $("navOrderCount").hidden = !active.length;
  $("navOrderCount").textContent = active.length;
  $("kitchenOrderCount").textContent = `${active.length} 张菜单`;
  $("kitchenOrders").innerHTML = active.length ? active.map((order) => {
    const accepted = order.status === "accepted";
    return `<article class="order-card ${accepted ? "is-accepted" : ""}">
      <div class="order-top"><div><p>${escapeHTML(order.reference)}</p><h3>${accepted ? "火上正慢慢煮着" : "等料理台接下"}</h3></div><span>${accepted ? "料理中" : "待接单"}</span></div>
      <p class="order-time">${shortDate(order.createdAt)} ${timeText(order.createdAt)} 写下 · ${order.people} 人吃饭</p>
      <ol class="order-items">${order.items.map((id) => `<li><span>${escapeHTML(BY_ID.get(id).name)}</span><small>${kindText(BY_ID.get(id))}</small></li>`).join("")}</ol>
      <p class="order-note"><strong>口味小字：</strong>${escapeHTML(order.note || "这单没有特别备注")}</p>
      <button class="order-action" type="button" data-order-action="${accepted ? "complete" : "accept"}" data-order-id="${escapeHTML(order.id)}">${icon(accepted ? "check" : "pot")}${accepted ? "完成开饭 · 收进观察月历" : "接下这单，开始料理"}</button>
    </article>`;
  }).join("") : `<div class="empty-orders">${icon("pot")}<h3>木台还在等一张菜单</h3><p>先在小菜架选好想吃的，再交给本机料理台。<br>没有云端，也不会假装通知另一个设备。</p><a class="text-link" href="#menu">回到菜架 ${icon("arrow")}</a></div>`;
  const todayMeals = state.meals.filter((meal) => dateKey(asDate(meal.completedAt)) === dateKey()).sort((a, b) => asDate(b.completedAt) - asDate(a.completedAt));
  $("completedOrders").innerHTML = todayMeals.length ? todayMeals.map((meal) => `<article class="served-card"><p>${escapeHTML(mealTitle(meal))}</p><small>${timeText(meal.completedAt)} 完成 · ${meal.rating ? `${meal.rating} 星` : "还没评分"}</small><button type="button" data-open-meal="${meal.id}">翻开这一餐 ${icon("arrow")}</button></article>`).join("") : `<p class="served-empty">今天还没有真实开饭记录。<br>完成后，饭食才会出现在这里。</p>`;
}

function handleOrder(id, action) {
  const order = state.orders.find((item) => item.id === id);
  if (!order) return;
  if (action === "accept" && order.status === "pending") {
    order.status = "accepted";
    order.acceptedAt = new Date().toISOString();
    saveState(true);
    renderKitchen();
    document.querySelector(`[data-order-action="complete"][data-order-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
    showToast("料理台已经接下这张菜单。慢慢来，等一口热锅。", 3600);
    return;
  }
  if (action !== "complete" || order.status !== "accepted") return;
  state.orders = state.orders.filter((item) => item.id !== id);
  const meal = { ...order, items: [...order.items], completedAt: new Date().toISOString(), rating: 0, ratedAt: null, photo: null };
  delete meal.status;
  state.meals.unshift(meal);
  if (!saveState(true)) return;
  renderAll();
  openMealDialog(meal.id);
  showToast("这一餐已完成，已经收进真实的月历记录。", 4200);
}

function renderCalendar() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  $("calendarTitle").textContent = `${year} 年 ${month + 1} 月`;
  $("summaryMonth").textContent = `${year} / ${String(month + 1).padStart(2, "0")} · 只收真实饭食`;
  const mondayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells = [];
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(year, month, 1 - mondayOffset + index);
    const key = dateKey(date);
    const records = state.meals.filter((meal) => dateKey(asDate(meal.completedAt)) === key);
    cells.push(`<div class="calendar-cell ${date.getMonth() !== month ? "is-outside" : ""} ${key === dateKey() ? "is-today" : ""}"><button type="button" data-calendar-date="${key}" aria-label="${formatDate(date)}，${records.length ? `${records.length} 餐，点按查看` : "没有开饭记录"}"><span>${date.getDate()}</span>${records.length ? `<small>${icon("leaf")}${records.length > 1 ? `× ${records.length}` : "有饭"}</small>` : ""}</button></div>`);
  }
  $("calendarGrid").innerHTML = cells.join("");
  const monthMeals = state.meals.filter((meal) => {
    const date = asDate(meal.completedAt);
    return date.getFullYear() === year && date.getMonth() === month;
  });
  const itemCount = monthMeals.reduce((sum, meal) => sum + meal.items.length, 0);
  const ratings = monthMeals.filter((meal) => meal.rating > 0).map((meal) => meal.rating);
  const average = ratings.length ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) : null;
  const counts = new Map();
  monthMeals.forEach((meal) => meal.items.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1)));
  const favoriteId = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
  $("summaryMeals").innerHTML = `${monthMeals.length}<small>餐</small>`;
  $("summaryItems").innerHTML = `${itemCount}<small>道次</small>`;
  $("summaryRating").textContent = average ? `${average} / 5` : "—";
  $("summaryFavorite").textContent = favoriteId ? `${BY_ID.get(favoriteId).name} · ${counts.get(favoriteId)} 次` : "还在等第一餐";
  $("summaryNote").textContent = monthMeals.length ? `这一页留下 ${monthMeals.length} 次完成开饭。评分只统计真正留下的 ${ratings.length} 次。` : "月历空白不是缺席，只是还没完成这一餐。";
}

function renderGallery() {
  const meals = [...state.meals].sort((a, b) => asDate(b.completedAt) - asDate(a.completedAt));
  $("mealGallery").innerHTML = meals.length ? meals.map((meal, index) => `<article class="specimen-card" style="--specimen-index:${index}"><button type="button" data-open-meal="${meal.id}" aria-label="查看${shortDate(meal.completedAt)}的饭食记录：${escapeHTML(mealTitle(meal))}">
    <span class="specimen-pin" aria-hidden="true"></span><div class="specimen-frame">${meal.photo ? `<img src="${escapeHTML(meal.photo.src)}" alt="${escapeHTML(mealTitle(meal))}的餐后照片" loading="lazy">` : `<div class="specimen-empty">${icon("camera")}<span>还没贴照片<br>点开补一张</span></div>`}</div>
    <div class="specimen-caption"><p>${shortDate(meal.completedAt)} · 第 ${String(index + 1).padStart(2, "0")} 号餐桌标本</p><h3>${escapeHTML(mealTitle(meal))}</h3><span>${meal.rating ? `${"★".repeat(meal.rating)}${"☆".repeat(5 - meal.rating)} ${meal.rating} 分` : "等待评分与一张照片"}</span></div>
  </button></article>`).join("") : `<div class="empty-gallery">${icon("camera")}<h3>标本夹里还留着第一页</h3><p>不拿别处的饭冒充日常。<br>在料理台完成一单，就能评分、贴照片，再收进这里。</p><a href="#menu" class="text-link">去采今晚的第一餐 ${icon("arrow")}</a></div>`;
}

function renderMealDialog(mealId) {
  const meal = state.meals.find((item) => item.id === mealId);
  if (!meal) return;
  currentMealId = mealId;
  const completed = asDate(meal.completedAt);
  $("mealDialogContent").innerHTML = `<article class="meal-detail">
    <p class="eyebrow">A MEAL, PRESSED & KEPT · 餐后观察</p><h2 id="mealDialogTitle">${completed.getMonth() + 1} 月 ${completed.getDate()} 日，开饭啦</h2>
    <p class="meal-completed">${formatDate(completed)} ${timeText(meal.completedAt)} · ${meal.people} 人吃饭</p>
    <div class="meal-dishes">${meal.items.map((id) => `<span>${escapeHTML(BY_ID.get(id).name)}</span>`).join("")}</div>
    <p class="meal-note"><strong>给料理台的小字：</strong>${escapeHTML(meal.note || "这一餐没有特别备注")}</p>
    <section class="rating-section" aria-labelledby="ratingTitle"><h3 id="ratingTitle">这一餐，给几片叶？</h3><p>1—5 分都会留下；不点，也不会替你假装满意。</p><div class="rating-buttons" role="group" aria-label="给这一餐评分">${[1, 2, 3, 4, 5].map((rating) => `<button type="button" class="rating-button ${rating <= meal.rating ? "is-selected" : ""}" data-rating="${rating}" aria-label="给这一餐 ${rating} 分" aria-pressed="${rating === meal.rating}">${icon("leaf")}</button>`).join("")}</div><output class="rating-output" aria-live="polite">${meal.rating ? `${meal.rating} / 5 · 评分已在本机保存` : "尚未评分"}</output></section>
    <section class="photo-section" aria-labelledby="photoTitle"><h3 id="photoTitle">把这一餐压成标本</h3><p>照片只在此设备压缩和保存，不上传到外部图床。</p>${meal.photo ? `<img class="meal-photo" src="${escapeHTML(meal.photo.src)}" alt="${escapeHTML(mealTitle(meal))}的餐后照片">` : ""}
      <button class="photo-picker" id="mealPhotoPicker" type="button" aria-describedby="photoHelp">${icon("camera")}${meal.photo ? "换一张餐后照片" : "选一张餐后照片"}</button>
      <input class="hidden-file" id="mealPhotoInput" type="file" accept="image/jpeg,image/png,image/webp" tabindex="-1" aria-label="选择这一餐的照片">
      <p id="photoHelp">JPG / PNG / WebP，原图不超过 15MB，最长边压缩至 1200px。</p><p id="photoUploadStatus" role="status" aria-live="polite"></p>
    </section>
  </article>`;
}

function openMealDialog(id) {
  if (!state.meals.some((meal) => meal.id === id)) return;
  if ($("dayDialog").open) $("dayDialog").close();
  renderMealDialog(id);
  openModal($("mealDialog"));
}

function openDayDialog(key) {
  const meals = state.meals.filter((meal) => dateKey(asDate(meal.completedAt)) === key).sort((a, b) => asDate(b.completedAt) - asDate(a.completedAt));
  if (!meals.length) {
    showToast("这一页还没有开饭记录；只做真实的收藏，不预写日常。");
    return;
  }
  const [year, month, day] = key.split("-").map(Number);
  $("dayDialogTitle").textContent = `${year} 年 ${month} 月 ${day} 日的观察`;
  $("dayMeals").innerHTML = meals.map((meal) => `<button class="day-meal" type="button" data-open-meal="${meal.id}"><span><strong>${escapeHTML(mealTitle(meal))}</strong><small>${timeText(meal.completedAt)} · ${meal.rating ? `${meal.rating} 分` : "尚未评分"} · ${meal.photo ? "有照片" : "还没照片"}</small></span>${icon("arrow")}</button>`).join("");
  openModal($("dayDialog"));
}

function readImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("这张照片无法显示，请换一张再试。"));
    image.src = source;
  });
}

async function compressPhoto(file) {
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("照片读取失败，请重新选择。"));
    reader.readAsDataURL(file);
  });
  const image = await readImage(source);
  const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("浏览器暂时无法处理这张照片。");
  context.fillStyle = "#f4f1e6";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

async function uploadMealPhoto(input) {
  const file = input.files?.[0];
  if (!file || !currentMealId) return;
  const mealId = currentMealId;
  const status = $("photoUploadStatus");
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
    status.textContent = "请选择 JPG、PNG 或 WebP 照片。";
    input.value = "";
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    status.textContent = "原图超过 15MB，请先缩小后再选择。";
    input.value = "";
    return;
  }
  status.textContent = "正在把照片整理进标本夹……";
  input.disabled = true;
  $("mealPhotoPicker").disabled = true;
  try {
    const source = await compressPhoto(file);
    const meal = state.meals.find((item) => item.id === mealId);
    if (!meal) throw new Error("找不到这一餐的记录。");
    const previousPhoto = meal.photo;
    meal.photo = { src: source, addedAt: new Date().toISOString() };
    if (!saveState(false)) {
      meal.photo = previousPhoto;
      throw new Error("浏览器空间不足，照片没有保存。可以释放一些空间后再试。");
    }
    renderGallery();
    renderKitchen();
    if ($("mealDialog").open && currentMealId === mealId) {
      renderMealDialog(mealId);
      $("mealPhotoPicker").focus({ preventScroll: true });
    }
    showToast("照片已经收进这一餐，也只保存在这台设备上。");
  } catch (error) {
    if ($("mealDialog").open && currentMealId === mealId) $("photoUploadStatus").textContent = error.message || "照片没有保存成功，请再试一次。";
    showToast(error.message || "照片处理失败，请换一张照片。", 5000);
  } finally {
    if ($("mealPhotoInput")) $("mealPhotoInput").disabled = false;
    if ($("mealPhotoPicker")) $("mealPhotoPicker").disabled = false;
  }
}

function renderAll() {
  renderLucky();
  renderMenu();
  renderDraft();
  renderBasket();
  renderKitchen();
  renderCalendar();
  renderGallery();
}

function changePeople(delta) {
  const people = clamp(state.people + delta, 1, 8);
  if (people === state.people) return;
  state.people = people;
  const hadChecks = reconcileChecks(true);
  saveState(true);
  renderDraft();
  renderBasket();
  $(delta < 0 ? "peopleMinus" : "peoplePlus").focus({ preventScroll: true });
  showToast(hadChecks ? `已换成 ${people} 人份，旧分量的勾选也清空了。` : `采摘清单已按 ${people} 人份重新换算。`);
}

function bindEvents() {
  $("redraw").addEventListener("click", drawLucky);
  $("drawGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-swap-cutting]");
    if (button) swapCutting(Number(button.dataset.swapCutting));
  });
  $("addDraw").addEventListener("click", () => {
    const added = luckyIds.filter((id) => !state.draft.includes(id));
    if (!added.length) return;
    state.draft.push(...added);
    reconcileChecks();
    saveState(true);
    renderAll();
    $("drawFeedback").textContent = added.length === 3 ? "两道小菜和一口热锅，已一起放到今晚的小饭桌。" : `${added.length} 项新菜已加入，已经在小桌上的没有重复。`;
    $("addDraw").focus({ preventScroll: true });
    showToast("灵感枝上的菜已采下，采摘篮也已同步食材。 ");
  });
  $("menuFilters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    currentFilter = button.dataset.filter;
    renderMenu();
    button.focus({ preventScroll: true });
  });
  $("foodGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addOrRemove(button.dataset.add);
  });
  $("draftList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (button) addOrRemove(button.dataset.remove);
  });
  $("peopleMinus").addEventListener("click", () => changePeople(-1));
  $("peoplePlus").addEventListener("click", () => changePeople(1));
  $("orderNote").addEventListener("input", (event) => {
    state.note = event.target.value;
    saveState();
  });
  $("openBasket").addEventListener("click", openBasket);
  $("copyBasket").addEventListener("click", copyBasket);
  $("basketList").addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-ingredient]");
    if (!checkbox) return;
    if (checkbox.checked) state.shoppingChecks[checkbox.dataset.ingredient] = true;
    else delete state.shoppingChecks[checkbox.dataset.ingredient];
    saveState(true);
    renderBasket();
    document.querySelector(`[data-ingredient="${CSS.escape(checkbox.dataset.ingredient)}"]`)?.focus({ preventScroll: true });
  });
  $("orderForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.draft.length) {
      $("orderError").textContent = "先采一道菜，或加入一组 2 菜 1 锅，再交给料理台。";
      $("orderError").hidden = false;
      return;
    }
    const now = new Date();
    const order = {
      id: uid(),
      reference: `栖字 ${dateKey(now).replaceAll("-", "")} · ${String(state.orders.length + state.meals.length + 1).padStart(3, "0")}`,
      items: [...state.draft],
      people: state.people,
      note: state.note.trim(),
      createdAt: now.toISOString(),
      acceptedAt: null,
      status: "pending"
    };
    state.orders.push(order);
    state.draft = [];
    state.note = "";
    state.shoppingChecks = {};
    $("orderError").hidden = true;
    if (!saveState(true)) return;
    renderAll();
    $("kitchen").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    document.querySelector(`[data-order-id="${CSS.escape(order.id)}"]`)?.focus({ preventScroll: true });
    showToast("菜单快照已经放上木台，小桌和采摘篮可以准备下一餐了。", 4200);
  });
  $("kitchenOrders").addEventListener("click", (event) => {
    const button = event.target.closest("[data-order-action]");
    if (button) handleOrder(button.dataset.orderId, button.dataset.orderAction);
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
  document.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close]");
    if (close) $(close.dataset.close)?.close();
    const mealButton = event.target.closest("[data-open-meal]");
    if (mealButton) openMealDialog(mealButton.dataset.openMeal);
    if (event.target.closest("#mealPhotoPicker")) $("mealPhotoInput")?.click();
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
      renderCalendar();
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
      else $("openBasket").focus({ preventScroll: true });
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
}

function init() {
  if (RECIPES.length < 3 || DISHES.length < 2 || !HOTPOTS.length) {
    $("drawGrid").innerHTML = "<p>菜单数据没有加载成功，请保留 shared/menu-data.js 后再打开本页。</p>";
    return;
  }
  const now = new Date();
  const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  $("todayLabel").textContent = `${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} / ${weekdays[now.getDay()]}`;
  calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  reconcileChecks();
  drawLucky();
  $("drawFeedback").textContent = "已备好第一枝；可以整组加入，也可以只换其中一道。";
  renderAll();
  bindEvents();
}

init();
