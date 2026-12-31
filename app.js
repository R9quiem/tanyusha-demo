"use strict";

const frames = {
  none: { label: "Без рамки" },
  bunnies: { label: "Клубничные зайки", src: "assets/bunnies.jpg" },
  charms: { label: "Сердечки и подвески", src: "assets/charms.jpg" },
  lace: { label: "Кружево с бантами", src: "assets/lace.jpg" },
  pearls: { label: "Жемчужное кружево", src: "assets/pearl-frame.png" }
};

const photoEntries = [
  { id: "pig", title: "Свинка в колпачке", score: "9,9", value: 9.9, tags: ["Игрушки", "Милое"], frame: "pearls", art: 0, description: "" },
  { id: "bear", title: "Плюшевый Фредди", score: "9,5", value: 9.5, tags: ["Игрушки", "Персонажи"], frame: "charms", art: 1, description: "" },
  { id: "pasta", title: "Паста с базиликом", score: "9,6", value: 9.6, tags: ["Еда", "Паста"], frame: "none", art: 2, description: "" }
];
const sampleEntries = [
  ...photoEntries,
  { id: "lemonade", title: "Клубничный лимонад Swag", score: "9,999", value: 9.999, tags: ["Напитки", "Еда"], frame: "bunnies", tile: 0, description: "Взяла бы ещё." },
  { id: "bunny", title: "Зайка с бантиком", score: "8,7", value: 8.7, tags: ["Персонажи", "Милое"], frame: "lace", tile: 1, description: "Очень мягкий." },
  { id: "matcha", title: "Айс-матча", score: "8,25", value: 8.25, tags: ["Напитки", "Чаи"], frame: "none", tile: 2, description: "Мне нравится, когда матча не слишком сладкая." },
  { id: "pancakes", title: "Панкейки с малиной", score: "7,6", value: 7.6, tags: ["Еда", "Милое"], frame: "charms", tile: 3, description: "С малиной вкуснее." },
  { id: "boba", title: "Персиковый бабл-ти", score: "−2,5", value: -2.5, tags: ["Напитки", "Чаи"], frame: "none", tile: 4, description: "Почти не чувствуется персик." },
  { id: "kitten", title: "Шапочка для кота", score: "π", value: Math.PI, tags: ["Милое"], frame: "none", tile: 5, description: "" }
];
const testEntry = {
  id: "ten-tag-dessert",
  title: "Малиновый тарт",
  score: "9,7",
  value: 9.7,
  tags: ["Еда", "Десерт", "Тарт", "Малина", "Ягоды", "Сливки", "Завтрак", "Сладкое", "Кафе", "Выпечка"],
  frame: "none",
  dessert: 0,
  description: ""
};
const scoreTestEntries = [
  { id: "scale-test-perfect", title: "Клубничный мильфей", score: "10", value: 10, tags: ["Еда", "Десерт", "Выпечка"], frame: "none", dessert: 1, description: "" },
  { id: "scale-test-bottom", title: "Лимонное желе", score: "−10", value: -10, tags: ["Еда", "Десерт", "Лимон"], frame: "none", dessert: 2, description: "" }
];
const legacyDesserts = new Map([
  [testEntry.id, { sample: testEntry, title: "Ягодный десерт · тест тегов", description: "Карточка для проверки десяти тегов.",
    tags: ["Еда", "Десерт", "Панкейки", "Малина", "Ягоды", "Сливки", "Завтрак", "Сладкое", "Кафе", "Тест"] }],
  [scoreTestEntries[0].id, { sample: scoreTestEntries[0], title: "Ягодный десерт · тест 10", description: "Пример оформления максимальной оценки.",
    tags: ["Еда", "Десерт", "Тест шкалы"] }],
  [scoreTestEntries[1].id, { sample: scoreTestEntries[1], title: "Ягодный десерт · тест −10", description: "Пример оформления минимальной оценки.",
    tags: ["Еда", "Десерт", "Тест шкалы"] }]
]);
const starterCatalog = {
  categories: [{ name: "Еда и напитки" }, { name: "Игрушки и персонажи" }],
  tags: [
    { name: "Еда", category: "Еда и напитки" },
    { name: "Напитки", category: "Еда и напитки" },
    { name: "Чаи", category: "Еда и напитки" },
    { name: "Паста", category: "Еда и напитки" },
    { name: "Игрушки", category: "Игрушки и персонажи" },
    { name: "Персонажи", category: "Игрушки и персонажи" },
    { name: "Милое", category: "" }
  ]
};

const $ = (selector) => document.querySelector(selector);
const entryDialog = $("#entry-dialog");
const editorDialog = $("#editor-dialog");
const editor = $("#editor");
const scoreField = $("#entry-score");
const slider = $("#entry-range");
const tagSearch = $("#tag-search");
const boardDialog = $("#board-dialog");
const collectionSearch = $("#collection-search");
const photoField = $("#upload-photo");
const sortOrder = $("#sort-order");
const themes = ["album", "moon"];
const covers = {
  lunar: "assets/hero-lunar.png",
  cafe: "assets/hero-cafe.png",
  acrylic: "assets/hero-acrylic.png"
};
const coverButtons = document.querySelectorAll("[data-cover-choice]");
const bands = [
  { label: "S", contains: (value) => value >= 9, range: "9…10" },
  { label: "A", contains: (value) => value >= 7 && value < 9, range: "7…<9" },
  { label: "B", contains: (value) => value >= 3 && value < 7, range: "3…<7" },
  { label: "C", contains: (value) => value >= 0 && value < 3, range: "0…<3" },
  { label: "D", contains: (value) => value < 0, range: "−10…<0" }
];

function readLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("tanya-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem("tanya-" + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const previousEntries = readLocal("entries", null);
let entries = readLocal("entries-v2", previousEntries ? [...photoEntries, ...previousEntries] : sampleEntries);
const insertTestEntry = !readLocal("ten-tag-sample-added", false) && !entries.some((entry) => entry.id === testEntry.id);
if (insertTestEntry) entries = [testEntry, ...entries];
const newScoreTests = readLocal("score-tests-added", false) ? [] :
  scoreTestEntries.filter((sample) => !entries.some((entry) => entry.id === sample.id));
if (newScoreTests.length) entries = [...newScoreTests, ...entries];
const refreshedEntries = entries.map((entry) => {
  const legacy = legacyDesserts.get(entry.id);
  if (!legacy) return entry;
  const changes = {};
  if (entry.title === legacy.title) changes.title = legacy.sample.title;
  if (entry.description === legacy.description) changes.description = legacy.sample.description;
  if (entry.tags.length === legacy.tags.length && legacy.tags.every((tag) => entry.tags.includes(tag))) {
    changes.tags = legacy.sample.tags;
  }
  if (!entry.image && entry.tile === 3 && !Number.isInteger(entry.dessert)) {
    changes.tile = undefined;
    changes.dessert = legacy.sample.dessert;
  }
  return Object.keys(changes).length ? { ...entry, ...changes } : entry;
});
const refreshedDesserts = refreshedEntries.some((entry, index) => entry !== entries[index]);
entries = refreshedEntries;
let guestVotes = readLocal("votes", {});
let voteStats = Object.fromEntries(Object.entries(guestVotes).map(([id, vote]) => [id, { average: vote.value, count: 1 }]));
let catalog = readLocal("tag-catalog", starterCatalog);
const tagIndex = new Map(catalog.tags.map((tag) => [tag.name, tag]));
for (const name of new Set(entries.flatMap((entry) => entry.tags))) {
  if (!tagIndex.has(name)) tagIndex.set(name, { name, category: "" });
}
let isTanya = false;
let currentFolder = null;
let currentBoard = null;
let choosingBoards = false;
let pickerFolder = null;
let showAllBoards = false;
let tagLimit = 36;
let boardLimit = 36;
let tierMode = false;
let draft = null;
let pendingPhoto = false;
let photoVersion = 0;
let noticeTimer;
let calendarMonth;
const dateFormat = new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", year: "numeric" });
const monthFormat = new Intl.DateTimeFormat("ru", { month: "long", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("ru", { hour: "2-digit", minute: "2-digit" });
const averageFormat = new Intl.NumberFormat("ru", { maximumFractionDigits: 2 });
const defaultBoards = {
  "Еда и напитки": ["Чаи", "Лимонады", "Десерты", "Паста"],
  "Игрушки и персонажи": ["Плюшевые игрушки", "Персонажи"]
};
const sampleBoards = {
  lemonade: ["Лимонады"], matcha: ["Чаи"], boba: ["Чаи"], pancakes: ["Десерты"], pasta: ["Паста"], [testEntry.id]: ["Десерты"],
  "scale-test-perfect": ["Десерты"], "scale-test-bottom": ["Десерты"],
  pig: ["Плюшевые игрушки"], bunny: ["Плюшевые игрушки", "Персонажи"], bear: ["Плюшевые игрушки", "Персонажи"]
};

function uniqueSlug(name, items) {
  const root = name.toLocaleLowerCase("ru").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "подборка";
  let slug = root;
  for (let suffix = 2; items.some((item) => item.slug === slug); suffix += 1) slug = root + "-" + suffix;
  return slug;
}

if (catalog.categories.some((folder) => !folder.slug)) {
  const folders = [];
  for (const folder of catalog.categories) {
    const slug = uniqueSlug(folder.name, folders);
    const boards = Object.hasOwn(defaultBoards, folder.name)
      ? defaultBoards[folder.name].map((name) => ({ name, slug: uniqueSlug(name, []) }))
      : [];
    folders.push({ ...folder, slug, boards });
  }
  catalog = { ...catalog, categories: folders };
  writeLocal("tag-catalog", catalog);
}

function groupPath(folder, board) {
  return "/" + encodeURIComponent(folder.slug) + (board ? "/" + encodeURIComponent(board.slug) : "");
}

function included(entry, folder, board) {
  const path = groupPath(folder, board);
  return entry.placements.some((item) => item === path || (!board && item.startsWith(path + "/")));
}

if (refreshedDesserts || entries.some((entry) => !entry.placements || !entry.publishedAt)) {
  const now = new Date().toISOString();
  entries = entries.map((entry) => {
    const names = entry.boards ?? entry.tags.map((name) => tagIndex.get(name)?.category);
    const placements = entry.placements ?? catalog.categories.filter((folder) => names.includes(folder.name)).flatMap((folder) => {
      const boards = folder.boards.filter((board) => (sampleBoards[entry.id] ?? []).includes(board.name));
      return boards.length ? boards.map((board) => groupPath(folder, board)) : [groupPath(folder)];
    });
    return { ...entry, placements, publishedAt: entry.publishedAt ?? now };
  });
  if (writeLocal("entries-v2", entries)) {
    if (insertTestEntry) writeLocal("ten-tag-sample-added", true);
    if (newScoreTests.length) writeLocal("score-tests-added", true);
  }
}

function node(tag, className = "", content = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = content;
  return element;
}

function button(className, caption, action) {
  const element = node("button", className, caption);
  element.type = "button";
  element.addEventListener("click", action);
  return element;
}

function notify(message) {
  const notice = $("#notice");
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.hidden = false;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 4200);
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll("[data-theme-choice]").forEach((choice) => {
    choice.setAttribute("aria-pressed", String(choice.dataset.themeChoice === theme));
  });
  writeLocal("theme", theme);
}

function setCover(cover) {
  $("#home-hero").dataset.cover = cover;
  const image = $("#hero-image");
  if (image.getAttribute("src") !== covers[cover]) image.src = covers[cover];
  for (const button of coverButtons) button.setAttribute("aria-pressed", String(button.dataset.coverChoice === cover));
  writeLocal("cover", cover);
}

function renderPhoto(entry) {
  const media = node("div", "media");
  if (entry.image) {
    const photo = node("img", "photo");
    photo.src = entry.image;
    photo.alt = "";
    media.append(photo);
  } else if (Number.isInteger(entry.dessert) || Number.isInteger(entry.art) || Number.isInteger(entry.tile)) {
    const photo = node("div", "photo");
    if (Number.isInteger(entry.dessert)) {
      photo.classList.add("dessert-photo");
      photo.style.backgroundPosition = entry.dessert * 50 + "% center";
    } else if (Number.isInteger(entry.art)) {
      photo.classList.add("reference-photo");
      photo.style.backgroundPosition = entry.art * 50 + "% center";
    } else {
      photo.style.backgroundImage = "url(assets/photos.png)";
      photo.style.backgroundPosition = (entry.tile % 3) * 50 + "% " + Math.floor(entry.tile / 3) * 100 + "%";
    }
    photo.setAttribute("aria-hidden", "true");
    media.append(photo);
  }

  const frame = frames[entry.frame];
  if (frame?.src) {
    const pictureFrame = node("img", "frame frame-" + entry.frame);
    pictureFrame.src = frame.src;
    pictureFrame.alt = "";
    media.append(pictureFrame);
  }
  return media;
}

function renderScore(entry) {
  const badge = node("div", "score-badge");
  badge.title = "Оценка Тани: " + entry.score + " из 10";
  const { value } = entry;
  badge.dataset.grade = scoreGrade(value);
  badge.style.setProperty("--score-strength", Math.round(Math.abs(value) * 10) + "%");
  badge.append(node("strong", "", entry.score));
  if (value === 10) {
    const spark = node("span", "score-spark");
    spark.setAttribute("aria-hidden", "true");
    badge.append(spark);
  }
  return badge;
}

function scoreGrade(value) {
  if (value === 10) return "perfect";
  if (value === -10) return "bottom";
  if (value >= 8) return "high";
  if (value >= 5) return "good";
  if (value <= -5) return "bad";
  if (value < 0) return "low";
  return "neutral";
}

function tagLabels(tags) {
  const wrapper = node("div", "card-tags");
  for (const tag of tags) wrapper.append(node("span", "tag-label", tagCaption(tagIndex.get(tag) ?? { name: tag })));
  return wrapper;
}

function renderCard(entry) {
  const card = node("article", "card");
  card.dataset.entryId = entry.id;
  const body = node("div", "card-body");
  const title = node("h3");
  title.append(button("card-open", entry.title, () => showEntry(entry)));
  body.append(title, tagLabels(entry.tags.slice(0, 3)));
  if (entry.tags.length > 3) body.lastChild.append(node("span", "tag-label", "+" + (entry.tags.length - 3)));
  const photo = renderPhoto(entry);
  const scores = node("div", "card-scores");
  scores.append(renderGuestAverage(entry.id), renderScore(entry));
  photo.append(scores);
  const footer = node("div", "card-footer");
  footer.append(renderDate(entry));
  body.append(footer);
  card.append(photo, body);
  return card;
}

function renderDate(entry) {
  const date = node("time", "entry-date");
  date.dateTime = entry.publishedAt;
  const icon = node("span", "calendar-icon");
  icon.setAttribute("aria-hidden", "true");
  date.append(icon, node("span", "", dateFormat.format(new Date(entry.publishedAt))));
  return date;
}

function renderGuestAverage(id) {
  const badge = node("div", "guest-badge");
  badge.dataset.guestAverage = id;
  updateGuestAverage(badge);
  return badge;
}

function updateGuestAverage(badge) {
  const stats = voteStats[badge.dataset.guestAverage];
  badge.hidden = !stats?.count;
  if (badge.hidden) return;
  badge.textContent = "Твой голос " + (stats ? averageFormat.format(stats.average) : "—");
  badge.title = "Оценка гостя в этом браузере";
}

function refreshVoteBadges() {
  document.querySelectorAll("[data-guest-average]").forEach(updateGuestAverage);
}

function reviewCount(count) {
  const plural = new Intl.PluralRules("ru").select(count);
  return count + " " + ({ one: "отзыв", few: "отзыва", many: "отзывов", other: "отзыва" })[plural];
}

function routeLink(className, caption, href) {
  const link = node("a", className, caption);
  link.href = "#" + href;
  link.dataset.route = href;
  return link;
}

function renderGroupTile(tile, folder, board) {
  const group = board ?? folder;
  const reviews = entries.filter((entry) => included(entry, folder, board));
  const cover = node("div", "board-cover");
  const photos = reviews.filter((entry) => entry.image || Number.isInteger(entry.tile) || Number.isInteger(entry.art) || Number.isInteger(entry.dessert)).slice(0, 3);
  cover.dataset.photos = photos.length;
  for (const entry of photos) cover.append(renderPhoto(entry));
  if (!photos.length) cover.append(node("span", "empty-folder-icon"));
  const label = node("span", "board-label");
  label.append(node("strong", "", tagCaption(group)), node("small", "", reviewCount(reviews.length)));
  tile.append(cover, label);
  return tile;
}

function renderBoards() {
  const groups = currentFolder?.boards ?? catalog.categories;
  const shelf = $("#board-list");
  shelf.replaceChildren();
  const shown = showAllBoards || !currentFolder ? groups : groups.slice(0, 6);
  for (const group of shown) {
    const folder = currentFolder ?? group;
    const board = currentFolder ? group : null;
    const tile = routeLink("board-tile", "", groupPath(folder, board));
    shelf.append(renderGroupTile(tile, folder, board));
  }
  if (!groups.length) shelf.append(node("p", "empty", currentFolder ? "В этой папке пока нет досок." : "Папок пока нет."));
  const more = $("#more-boards");
  more.hidden = !currentFolder || groups.length <= 6;
  more.textContent = showAllBoards ? "Свернуть" : "Показать ещё";
}

function renderCollection() {
  if (currentFolder && !currentBoard) renderBoards();
  renderEntries();
}

function renderEntries() {
  const query = collectionSearch.value.trim().toLocaleLowerCase("ru");
  const words = query ? query.split(/\s+/) : [];
  const visible = entries.filter((entry) => {
    if (currentFolder && !included(entry, currentFolder, currentBoard)) return false;
    if (!words.length) return true;
    const tags = entry.tags.map((name) => tagCaption(tagIndex.get(name) ?? { name }));
    const searchable = [entry.title, ...tags].join(" ").toLocaleLowerCase("ru");
    return words.every((word) => searchable.includes(word));
  });
  if (sortOrder.value === "high") visible.sort((a, b) => b.value - a.value);
  if (sortOrder.value === "low") visible.sort((a, b) => a.value - b.value);
  if (sortOrder.value === "new") visible.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const count = visible.length;
  $("#result-count").textContent = reviewCount(count);
  const list = $("#entries");
  list.replaceChildren();
  if (!count) {
    list.append(node("p", "empty", query ? "Ничего не нашлось." : "Отзывов пока нет."));
    return;
  }
  if (!tierMode) {
    const grid = node("div", "entry-grid");
    grid.append(...visible.map(renderCard));
    list.append(grid);
    return;
  }
  const sortedBands = sortOrder.value === "low" ? [...bands].reverse() : bands;
  for (const band of sortedBands) {
    const ranked = visible.filter((entry) => band.contains(entry.value));
    if (!ranked.length) continue;
    const tier = node("section", "tier");
    const heading = node("h3", "tier-label");
    heading.append(node("strong", "", band.label), node("small", "", band.range));
    const grid = node("div", "entry-grid");
    grid.append(...ranked.map(renderCard));
    tier.append(heading, grid);
    list.append(tier);
  }
}

function renderRoute({ fromNavigation = false, focus = false } = {}) {
  const source = location.hash.startsWith("#/") ? location.hash.slice(1) : "/";
  const parts = source.split("/").filter(Boolean).map((part) => {
    try { return decodeURIComponent(part); } catch { return ""; }
  });
  currentFolder = catalog.categories.find((folder) => folder.slug === parts[0]) ?? null;
  currentBoard = currentFolder?.boards.find((board) => board.slug === parts[1]) ?? null;
  const home = !parts.length;
  const folders = parts.length === 1 && parts[0] === "folders" && !currentFolder;
  const exists = home || folders || (currentFolder && (parts.length === 1 || (parts.length === 2 && currentBoard)));
  collectionSearch.value = "";
  showAllBoards = false;
  const foldersLink = $("#folders-link");
  if (folders || currentFolder) foldersLink.setAttribute("aria-current", folders ? "page" : "location");
  else foldersLink.removeAttribute("aria-current");
  $("#home-hero").hidden = !home;
  $("#cover-picker").hidden = !home;
  $("#boards").hidden = home || !exists || Boolean(currentBoard);
  $("#boards").setAttribute("aria-labelledby", folders ? "route-title" : "boards-title");
  $("#boards-title").hidden = folders;
  $("#boards-title").textContent = "Доски";
  $("#collection").hidden = !exists || folders;
  $("#collection-title").textContent = home ? "Все оценки" : "Отзывы";
  $("#new-board").textContent = folders ? "＋ Новая папка" : "＋ Новая доска";
  const title = $("#route-title");
  title.hidden = home;
  title.textContent = folders ? "Папки" : exists ? (home ? "" : tagCaption(currentBoard ?? currentFolder)) : "Подборка не найдена";
  document.title = home ? "tanyusha said so" : title.textContent + " · tanyusha said so";
  const breadcrumbs = $("#breadcrumbs");
  breadcrumbs.hidden = home;
  breadcrumbs.replaceChildren();
  if (!home) {
    breadcrumbs.append(routeLink("", "Главная", "/"), node("span", "breadcrumb-separator", "/"));
    if (!folders) {
      breadcrumbs.append(routeLink("", "Папки", "/folders"), node("span", "breadcrumb-separator", "/"));
    }
    if (currentFolder && currentBoard) {
      breadcrumbs.append(routeLink("", tagCaption(currentFolder), groupPath(currentFolder)), node("span", "breadcrumb-separator", "/"));
    }
    const crumb = node("span", "", folders ? "Папки" : exists ? tagCaption(currentBoard ?? currentFolder) : "Страница не найдена");
    crumb.setAttribute("aria-current", "page");
    breadcrumbs.append(crumb);
  }
  if (folders) renderBoards();
  else if (exists) renderCollection();
  if (fromNavigation) {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (focus && !home) title.focus({ preventScroll: true });
  }
}

function navigateTo(path) {
  history.pushState(null, "", "#" + path);
  renderRoute({ fromNavigation: true, focus: true });
}

// Parse numbers and a small set of mathematical operators without evaluating JavaScript.
function parseScore(source) {
  const original = source.trim();
  if (!original || original.length > 80) return null;
  const expression = original.replaceAll(",", ".").replaceAll("−", "-")
    .replaceAll("×", "*").replaceAll("÷", "/").replaceAll(/sqrt/gi, "√");
  const tokens = expression.match(/\d+(?:\.\d*)?|\.\d+|[πe√()+*/-]|\S/g) ?? [];
  let index = 0;

  function atom() {
    const token = tokens[index++];
    if (token === "+" || token === "-") return (token === "-" ? -1 : 1) * atom();
    if (token === "√") return Math.sqrt(atom());
    if (token === "π") return Math.PI;
    if (token === "e") return Math.E;
    if (token === "(") {
      const value = sum();
      return tokens[index++] === ")" ? value : NaN;
    }
    return token && /^\d|^\.\d/.test(token) ? Number(token) : NaN;
  }

  function product() {
    let value = atom();
    while (tokens[index] === "*" || tokens[index] === "/") {
      const operator = tokens[index++];
      const next = atom();
      value = operator === "*" ? value * next : value / next;
    }
    return value;
  }

  function sum() {
    let value = product();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const next = product();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  }

  const value = sum();
  if (index !== tokens.length || !Number.isFinite(value) || value < -10 || value > 10) return null;
  return { score: original.replaceAll("-", "−"), value };
}

function renderVote(entry) {
  const group = node("div");
  const form = node("form", "vote-form");
  const field = node("div");
  const label = node("label", "", "Твоя оценка от −10 до 10");
  label.htmlFor = "guest-score";
  const input = node("input");
  input.type = "text";
  input.id = "guest-score";
  input.required = true;
  input.maxLength = 80;
  input.placeholder = "Например, 0";
  input.value = guestVotes[entry.id]?.score ?? "";
  field.append(label, input);
  const submit = node("button", "secondary-button", "Оценить");
  submit.type = "submit";
  const message = node("p", "vote-note");
  message.setAttribute("aria-live", "polite");
  form.append(field, submit);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const score = parseScore(input.value);
    if (!score) {
      message.textContent = "Введи число от −10 до 10, например 9,999, π или √2.";
      input.focus();
      return;
    }
    submit.disabled = true;
    try {
      const updatedVotes = { ...guestVotes, [entry.id]: score };
      if (!writeLocal("votes", updatedVotes)) throw new Error("Vote storage failed");
      guestVotes = updatedVotes;
      voteStats[entry.id] = { average: score.value, count: 1 };
      input.value = score.score;
      refreshVoteBadges();
      message.textContent = "Твоя оценка " + score.score + " сохранена в этом браузере.";
    } catch {
      message.textContent = "Не удалось сохранить оценку. Попробуй ещё раз.";
    } finally {
      submit.disabled = false;
    }
  });
  group.append(form, message);
  return group;
}

function showEntry(entry) {
  const grid = node("div", "detail-grid");
  const body = node("div", "detail-copy");
  const title = node("h2", "", entry.title);
  title.id = "entry-title";
  const heading = node("div", "card-heading");
  heading.append(title, renderScore(entry));
  const details = node("div", "entry-meta");
  details.append(renderDate(entry), renderGuestAverage(entry.id));
  body.append(heading, details, tagLabels(entry.tags));
  if (entry.description) body.append(node("p", "description", entry.description));
  body.append(isTanya ? button("secondary-button", "Редактировать отзыв", () => {
    entryDialog.close();
    openEditor(entry);
  }) : renderVote(entry));
  grid.append(renderPhoto(entry), body);
  $("#entry-detail").replaceChildren(grid);
  entryDialog.showModal();
}

function updatePreview() {
  const media = renderPhoto(draft);
  media.append(node("div", "card-scores"));
  $("#photo-preview").replaceChildren(media);
  updateScorePreview();
}

function updateScorePreview(score = parseScore(scoreField.value)) {
  $("#photo-preview .card-scores")?.replaceChildren(...(score ? [renderScore(score)] : []));
}

function renderFrameChoices() {
  const choices = $("#frame-choices");
  choices.replaceChildren();
  for (const [id, frame] of Object.entries(frames)) {
    const radio = node("input", "visually-hidden");
    radio.type = "radio";
    radio.name = "frame";
    radio.value = id;
    radio.id = "frame-" + id;
    radio.checked = draft.frame === id;
    radio.addEventListener("change", () => {
      draft.frame = id;
      updatePreview();
    });
    const label = node("label", "frame-choice");
    label.htmlFor = radio.id;
    label.title = frame.label;
    if (frame.src) {
      const image = node("img");
      image.src = frame.src;
      image.alt = frame.label;
      label.append(image);
    } else {
      label.append(node("span", "", frame.label));
    }
    choices.append(radio, label);
  }
}

function updateEditorTags() {
  const tags = [...draft.tags];
  const summary = tagLabels(tags.slice(0, 5));
  if (tags.length > 5) summary.append(node("span", "tag-label", "+" + (tags.length - 5)));
  $("#editor-tags").replaceChildren(summary);
}

function withoutEmoji(name) {
  return name.replace(/\p{RGI_Emoji}/gv, "").replace(/\s+/g, " ").trim();
}

function tagCaption({ name }) {
  return withoutEmoji(name) || "Без названия";
}

function renderTagResults() {
  const name = withoutEmoji(tagSearch.value);
  const search = name.toLocaleLowerCase("ru");
  const items = [...tagIndex.values()];
  const results = items.filter((item) => tagCaption(item).toLocaleLowerCase("ru").includes(search))
    .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  const list = $("#tag-results");
  list.replaceChildren();
  for (const item of results.slice(0, tagLimit)) {
    const choice = button("tag-filter", tagCaption(item), () => {
      if (draft.tags.has(item.name)) draft.tags.delete(item.name);
      else draft.tags.add(item.name);
      choice.setAttribute("aria-pressed", String(draft.tags.has(item.name)));
      updateEditorTags();
    });
    choice.setAttribute("aria-pressed", String(draft.tags.has(item.name)));
    list.append(choice);
  }
  if (!results.length) list.append(node("p", "vote-note", "Теги не найдены."));
  $("#more-tags").hidden = results.length <= tagLimit;
  renderCreateSuggestion("tag-create", "create-tag", name, items, "тег");
}

function updateEditorBoards() {
  const labels = node("div", "card-tags");
  for (const folder of catalog.categories) {
    if (draft.placements.has(groupPath(folder))) labels.append(node("span", "tag-label", tagCaption(folder)));
    for (const board of folder.boards) {
      if (draft.placements.has(groupPath(folder, board))) {
        labels.append(node("span", "tag-label", tagCaption(folder) + " / " + tagCaption(board)));
      }
    }
  }
  $("#editor-boards").replaceChildren(labels);
}

function renderCreateSuggestion(containerId, buttonId, name, items, type) {
  const exists = items.some((item) => tagCaption(item).toLocaleLowerCase("ru") === name.toLocaleLowerCase("ru"));
  document.getElementById(containerId).hidden = !name || exists;
  document.getElementById(buttonId).textContent = "＋ Создать " + type + " «" + name + "»";
}

function renderBoardResults() {
  const name = withoutEmoji($("#board-search").value);
  const query = name.toLocaleLowerCase("ru");
  const items = pickerFolder?.boards ?? catalog.categories;
  const results = items.filter((group) => tagCaption(group).toLocaleLowerCase("ru").includes(query));
  const list = $("#board-results");
  list.replaceChildren();
  for (const group of results.slice(0, boardLimit)) {
    const folder = pickerFolder ?? group;
    const board = pickerFolder ? group : null;
    const path = groupPath(folder, board);
    const choice = button("board-tile", "", () => {
      if (!choosingBoards) {
        boardDialog.close();
        navigateTo(path);
      } else if (!board) {
        setPickerFolder(folder);
      } else {
        togglePlacement(path);
        choice.setAttribute("aria-pressed", String(draft.placements.has(path)));
      }
    });
    if (choosingBoards && board) choice.setAttribute("aria-pressed", String(draft.placements.has(path)));
    if (choosingBoards && !board && [...draft.placements].some((item) => item === path || item.startsWith(path + "/"))) {
      choice.classList.add("contains-selection");
    }
    list.append(renderGroupTile(choice, folder, board));
  }
  if (!results.length) list.append(node("p", "empty", pickerFolder ? "Досок не нашлось." : "Папок не нашлось."));
  $("#more-board-results").hidden = results.length <= boardLimit;
  renderCreateSuggestion("group-create", "create-board", name, items, pickerFolder ? "доску" : "папку");
}

function updatePlacementActions() {
  const inFolder = choosingBoards && Boolean(pickerFolder);
  const direct = $("#select-folder");
  direct.hidden = !inFolder;
  if (inFolder) {
    const selected = draft.placements.has(groupPath(pickerFolder));
    direct.setAttribute("aria-pressed", String(selected));
    direct.textContent = selected ? "✓ В этой папке" : "Добавить прямо в папку";
  }
  $("#placement-count").textContent = choosingBoards && draft.placements.size ? "Выбрано: " + draft.placements.size : "";
}

function togglePlacement(path) {
  if (draft.placements.has(path)) draft.placements.delete(path);
  else draft.placements.add(path);
  updateEditorBoards();
  updatePlacementActions();
}

function setPickerFolder(folder) {
  pickerFolder = folder;
  $("#board-title").textContent = folder ? tagCaption(folder) : "Папки";
  $("#back-to-folders").hidden = !folder || !choosingBoards;
  const search = $("#board-search");
  search.placeholder = folder ? "Найти или создать доску" : "Найти или создать папку";
  search.value = "";
  $("#board-error").textContent = "";
  boardLimit = 12;
  renderBoardResults();
  updatePlacementActions();
  if (boardDialog.open) search.focus();
}

function openBoards(forEditor, folder = null) {
  choosingBoards = forEditor;
  $("#placement-actions").hidden = !forEditor;
  setPickerFolder(folder);
  boardDialog.showModal();
  $("#board-search").focus();
}

function createTaxonomyItem(isGroup) {
  if (!isTanya) return;
  const search = isGroup ? $("#board-search") : tagSearch;
  const name = withoutEmoji(search.value);
  const parent = isGroup ? pickerFolder : null;
  const items = isGroup ? (parent?.boards ?? catalog.categories) : [...tagIndex.values()];
  const error = $(isGroup ? "#board-error" : "#taxonomy-error");
  if (!name || items.some((item) => tagCaption(item).toLocaleLowerCase("ru") === name.toLocaleLowerCase("ru"))) return;

  const item = { name };
  const next = { ...catalog, tags: [...tagIndex.values()] };
  if (isGroup) {
    item.slug = uniqueSlug(name, parent ? items : [...items, { slug: "assets" }, { slug: "api" }, { slug: "folders" }]);
    if (parent) next.categories = catalog.categories.map((folder) => folder === parent ? { ...folder, boards: [...items, item] } : folder);
    else next.categories = [...items, { ...item, boards: [] }];
  } else {
    next.tags.push({ ...item, category: "" });
  }
  if (!writeLocal("tag-catalog", next)) {
    error.textContent = "Браузер не смог сохранить изменения.";
    return;
  }

  catalog = next;
  if (isGroup) {
    const path = parent ? groupPath(parent, item) : groupPath(item);
    currentFolder = catalog.categories.find((folder) => folder.slug === currentFolder?.slug) ?? null;
    if (!choosingBoards) {
      boardDialog.close();
      navigateTo(path);
      notify(parent ? "Доска создана." : "Папка создана.");
    } else if (parent) {
      pickerFolder = catalog.categories.find((folder) => folder.slug === parent.slug);
      draft.placements.add(path);
      updateEditorBoards();
      updatePlacementActions();
      renderBoardResults();
      error.textContent = "Доска добавлена к отзыву.";
      search.focus();
    } else {
      setPickerFolder(catalog.categories.find((folder) => folder.slug === item.slug));
    }
    return;
  }
  tagIndex.set(name, { name, category: "" });
  draft.tags.add(name);
  updateEditorTags();
  tagLimit = 36;
  renderTagResults();
  error.textContent = "Тег добавлен к отзыву.";
  tagSearch.focus();
}


function renderCalendar() {
  const date = draft.date;
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const chosenMonth = date.getFullYear() === year && date.getMonth() === month;
  const today = new Date();
  const grid = $("#calendar-days");
  grid.replaceChildren();
  $("#date-summary").textContent = dateFormat.format(date) + " · " + timeFormat.format(date);
  $("#entry-time").value = timeFormat.format(date);
  $("#calendar-month").textContent = monthFormat.format(calendarMonth);
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  for (let gap = 0; gap < offset; gap += 1) grid.append(node("span"));
  const days = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= days; day += 1) {
    const option = button("calendar-day", String(day), () => {
      selectCalendarDate(new Date(year, month, day));
      $("#calendar-days [aria-pressed='true']").focus();
    });
    option.setAttribute("aria-label", dateFormat.format(new Date(year, month, day)));
    option.setAttribute("aria-pressed", String(chosenMonth && day === date.getDate()));
    if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) option.setAttribute("aria-current", "date");
    grid.append(option);
  }
}

function selectCalendarDate(date) {
  date.setHours(draft.date.getHours(), draft.date.getMinutes(), 0, 0);
  draft.date = date;
  draft.dateChanged = true;
  calendarMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  renderCalendar();
}

function changeCalendarMonth(amount) {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + amount, 1);
  renderCalendar();
}

function openEditor(entry) {
  if (!isTanya) return;
  editor.reset();
  photoVersion += 1;
  pendingPhoto = false;
  $("#save-entry").disabled = false;
  draft = {
    ...entry,
    frame: entry?.frame ?? "none",
    tags: new Set(entry?.tags),
    placements: new Set(entry?.placements),
    date: new Date(entry?.publishedAt ?? Date.now()),
    dateChanged: false
  };
  $("#editor-title").textContent = entry ? "Редактировать отзыв" : "Новый отзыв";
  $("#delete-entry").hidden = !entry;
  $("#entry-name").value = entry?.title ?? "";
  $("#entry-description").value = entry?.description ?? "";
  calendarMonth = new Date(draft.date.getFullYear(), draft.date.getMonth(), 1);
  $("#date-picker").open = false;
  renderCalendar();
  $("#editor-error").textContent = "";
  scoreField.value = entry?.score ?? "8";
  slider.value = entry?.value ?? 8;
  updatePreview();
  renderFrameChoices();
  updateEditorTags();
  updateEditorBoards();
  $("#tag-picker").open = false;
  $("#taxonomy-error").textContent = "";
  tagLimit = 36;
  renderTagResults();
  if (entry) editorDialog.showModal();
  else openBoards(true);
}

async function loadPhoto(file) {
  const version = ++photoVersion;
  const error = $("#editor-error");
  const save = $("#save-entry");
  pendingPhoto = true;
  save.disabled = true;
  error.textContent = "";
  const src = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    if (version !== photoVersion || !editorDialog.open) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 720;
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    canvas.getContext("2d").drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2, size, size, 0, 0, 720, 720);
    draft.image = canvas.toDataURL("image/webp", 0.84);
    updatePreview();
  } catch {
    if (version === photoVersion) error.textContent = "Не получилось открыть фото. Попробуй JPG, PNG или WebP.";
  } finally {
    URL.revokeObjectURL(src);
    if (version === photoVersion) {
      pendingPhoto = false;
      save.disabled = false;
    }
  }
}

const storedTheme = readLocal("theme", "album");
setTheme(themes.includes(storedTheme) ? storedTheme : "album");
const storedCover = readLocal("cover", "cafe");
setCover(Object.hasOwn(covers, storedCover) ? storedCover : "cafe");
for (const button of coverButtons) {
  button.addEventListener("click", () => setCover(button.dataset.coverChoice));
}
document.querySelectorAll("[data-theme-choice]").forEach((choice) => {
  choice.addEventListener("click", () => {
    setTheme(choice.dataset.themeChoice);
    const picker = $(".design-switch");
    picker.open = false;
    picker.querySelector("summary").focus();
  });
});
document.addEventListener("click", (event) => {
  const picker = $(".design-switch");
  if (picker.open && !picker.contains(event.target)) picker.open = false;
  const link = event.target.closest("a[data-route]");
  if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigateTo(link.dataset.route || "/");
});
window.addEventListener("popstate", () => { if (!location.hash || location.hash.startsWith("#/")) renderRoute({ fromNavigation: true }); });

$("#role-button").addEventListener("click", (event) => {
  isTanya = !isTanya;
  event.currentTarget.setAttribute("aria-pressed", String(isTanya));
  $("#role-label").textContent = isTanya ? "cute queen goddes witch" : "Режим Тани";
  $("#add-entry").hidden = !isTanya;
  $("#new-board").hidden = !isTanya;
  notify(isTanya ? "Режим Тани включён для демо." : "Режим гостя.");
});
$("#add-entry").addEventListener("click", () => openEditor());
sortOrder.addEventListener("change", renderEntries);
$("#tier-view").addEventListener("click", (event) => {
  tierMode = !tierMode;
  event.currentTarget.setAttribute("aria-pressed", String(tierMode));
  renderEntries();
});
collectionSearch.addEventListener("input", renderEntries);
$("#tag-picker").addEventListener("toggle", (event) => {
  if (event.currentTarget.open) tagSearch.focus();
});
tagSearch.addEventListener("input", () => {
  tagLimit = 36;
  $("#taxonomy-error").textContent = "";
  renderTagResults();
});
$("#more-tags").addEventListener("click", () => {
  tagLimit += 36;
  renderTagResults();
});
$("#new-board").addEventListener("click", () => openBoards(false, currentFolder));
$("#choose-boards").addEventListener("click", () => openBoards(true));
$("#back-to-folders").addEventListener("click", () => setPickerFolder(null));
$("#select-folder").addEventListener("click", () => togglePlacement(groupPath(pickerFolder)));
$("#continue-editor").addEventListener("click", () => {
  boardDialog.close();
  if (!editorDialog.open) editorDialog.showModal();
  $("#entry-name").focus();
});
$("#more-boards").addEventListener("click", () => {
  showAllBoards = !showAllBoards;
  renderBoards();
});
$("#board-search").addEventListener("input", () => {
  boardLimit = 12;
  $("#board-error").textContent = "";
  renderBoardResults();
});
$("#more-board-results").addEventListener("click", () => {
  boardLimit += 12;
  renderBoardResults();
});
$("#create-tag").addEventListener("click", () => createTaxonomyItem(false));
$("#create-board").addEventListener("click", () => createTaxonomyItem(true));
for (const [selector, isGroup, suggestion] of [
  ["#tag-search", false, "#tag-create"],
  ["#board-search", true, "#group-create"]
]) {
  $(selector).addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    if (!$(suggestion).hidden) createTaxonomyItem(isGroup);
  });
}
$("#previous-month").addEventListener("click", () => changeCalendarMonth(-1));
$("#next-month").addEventListener("click", () => changeCalendarMonth(1));
$("#calendar-today").addEventListener("click", () => selectCalendarDate(new Date()));
$("#calendar-done").addEventListener("click", () => {
  $("#date-picker").open = false;
  $("#date-picker summary").focus();
});
$("#entry-time").addEventListener("change", (event) => {
  if (event.currentTarget.value) {
    const [hour, minute] = event.currentTarget.value.split(":").map(Number);
    draft.date.setHours(hour, minute, 0, 0);
    draft.dateChanged = true;
  }
  renderCalendar();
});
photoField.addEventListener("change", () => {
  if (photoField.files[0]) void loadPhoto(photoField.files[0]);
});
scoreField.addEventListener("input", () => {
  const score = parseScore(scoreField.value);
  if (score) slider.value = score.value;
  updateScorePreview(score);
});
slider.addEventListener("input", () => {
  scoreField.value = String(Math.round(Number(slider.value) * 1000) / 1000).replace(".", ",").replace("-", "−");
  updateScorePreview();
});
$("#delete-entry").addEventListener("click", () => {
  if (!isTanya || !draft.id || !confirm("Удалить этот отзыв?")) return;
  const remaining = entries.filter((entry) => entry.id !== draft.id);
  if (!writeLocal("entries-v2", remaining)) {
    $("#editor-error").textContent = "Браузер не смог удалить отзыв.";
    return;
  }
  entries = remaining;
  editorDialog.close();
  renderCollection();
  notify("Отзыв удалён.");
});
editor.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isTanya || pendingPhoto) return;
  const error = $("#editor-error");
  const rating = parseScore(scoreField.value);
  const title = $("#entry-name").value.trim();
  const published = draft.dateChanged ? draft.date : new Date(draft.publishedAt ?? Date.now());
  if (!title) {
    error.textContent = "Введи название.";
    $("#entry-name").focus();
    return;
  }
  if (!rating) {
    error.textContent = "Оценка должна быть числом от −10 до 10.";
    scoreField.focus();
    return;
  }
  const entry = {
    id: draft.id ?? (crypto.randomUUID?.() ?? String(Date.now())),
    title,
    description: $("#entry-description").value.trim(),
    ...rating,
    image: draft.image,
    tile: draft.tile,
    art: draft.art,
    dessert: draft.dessert,
    frame: draft.frame,
    tags: [...draft.tags],
    placements: [...draft.placements],
    publishedAt: published.toISOString()
  };
  const updated = draft.id ? entries.map((old) => old.id === entry.id ? entry : old) : [entry, ...entries];
  if (!writeLocal("entries-v2", updated)) {
    error.textContent = "В браузере не хватило места для сохранения отзыва.";
    return;
  }
  entries = updated;
  collectionSearch.value = "";
  editorDialog.close();
  if (!draft.id && currentFolder && !included(entry, currentFolder, currentBoard)) navigateTo("/");
  else renderCollection();
  notify("Отзыв сохранён.");
});

renderRoute();
