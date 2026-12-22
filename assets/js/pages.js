/* ============================================================
   pages.js — 各頁面的畫面與編輯表單
   ============================================================ */

const PLAYER_ORDER = { 單人: 1, 雙人: 2, 三人: 3, 四人: 4, 多人: 5 };
// 持有劇本多一個 KPLess 選項（可開團本不需要）
const OWNED_PLAYER_ORDER = { ...PLAYER_ORDER, KPLess: 6 };
const INFO_KEYS = ["人數", "時間", "時代", "撕卡程度", "戰鬥", "推薦技能", "其他"];
const DEFAULT_PROFILE_ROWS = ["姓名", "年齡", "身高", "體重", "國籍", "種族", "繪師"].map((k) => ({ k, v: "" }));

const pill = (t, cls = "") => (t ? `<span class="pill ${cls}">${esc(t)}</span>` : "");
const pills = (arr, cls = "") => `<div class="pills">${(arr || []).map((t) => pill(t, cls)).join("")}</div>`;
const checkbox = (on) => `<span class="check ${on ? "on" : ""}" title="${on ? "是" : "否"}"></span>`;
const thumb = (src, title) =>
  src ? `<img src="${esc(imgSrc(src))}" alt="" loading="lazy">` : `<div class="ph">${esc([...String(title || "?")][0])}</div>`;
// 外連按鈕：有網址就另開分頁；沒網址點了跳「無資訊」（頁面需綁定 .no-info）
const extBtn = (url, label) => {
  let u = safeUrl(url);
  if (u && !/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  return u ? `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${icon("link")}${esc(label)}</a>`
    : `<button class="btn no-info" type="button">${icon("link")}${esc(label)}</button>`;
};
const sameTitle =(a, b) => norm(a) && norm(a) === norm(b);
const options = (arr, cur, allLabel) =>
  `<option value="">${esc(allLabel)}</option>` + arr.map((v) => `<option ${v === cur ? "selected" : ""}>${esc(v)}</option>`).join("");

function propRow(label, iconName, valueHtml) {
  return valueHtml ? `<tr><th>${icon(iconName)}${esc(label)}</th><td>${valueHtml}</td></tr>` : "";
}

/* 簡單的列表狀態：存在網址 hash，重新整理不會掉 */
function hashState(defaults) {
  const s = { ...defaults };
  const p = new URLSearchParams(location.hash.slice(1));
  for (const k of Object.keys(defaults)) if (p.has(k)) s[k] = p.get(k);
  return s;
}
function writeHash(state, defaults) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) if (v && v !== defaults[k]) p.set(k, v);
  const admin = /admin/.test(location.hash) ? "admin" : "";
  const h = p.toString() || admin;
  history.replaceState(null, "", h ? "#" + h : location.pathname + location.search);
}

/* ============================================================
   表單欄位定義
   ============================================================ */
function scenarioFields(all) {
  return [
    { key: "title", label: "劇本名稱", required: true, full: true },
    { key: "system", label: "系統", suggest: uniq(["CoC 6th", "CoC 7th", "エモクロアTRPG", ...all.map((x) => x.system)]) },
    { key: "players", label: "人數", type: "select", options: ["單人", "雙人", "三人", "四人", "多人"] },
    { key: "tags", label: "元素", type: "tags", suggest: uniq(all.flatMap((x) => x.tags || [])).sort() },
    { key: "ccf", label: "CCF 房間", type: "bool", text: "已有 CCF 房間" },
    { key: "source", label: "劇本來源（網址）", placeholder: "https://" },
    { key: "cover", label: "封面圖", type: "image" },
    { type: "group", label: "劇本資訊" },
    ...INFO_KEYS.map((k) => ({ key: `info.${k}`, label: k, full: k === "其他" })),
    { type: "group", label: "內容" },
    { key: "rules", label: "角色創建規則", type: "md" },
    { key: "synopsis", label: "劇情概要", type: "md", tall: true },
    { key: "extra", label: "其他補充（選填）", type: "md" },
  ];
}
const MT_OPTIONS = ["繁中", "簡中", "無"];
// 舊資料是勾選框：勾選 → 繁中；未勾選或空白 → 無
const mtOf = (v) => (v === true ? "繁中" : MT_OPTIONS.includes(v) ? v : "無");
const loadOwned = async () => (await Store.load("owned")).map((x) => ((x.mt = mtOf(x.mt)), x));
function ownedFields(all) {
  return [
    { key: "title", label: "劇本名稱", required: true, full: true },
    { key: "system", label: "系統", suggest: uniq(["CoC 6th", "CoC 7th", "エモクロアTRPG", ...all.map((x) => x.system)]) },
    { key: "players", label: "人數", type: "select", options: Object.keys(OWNED_PLAYER_ORDER) },
    { key: "mt", label: "翻譯", type: "select", options: MT_OPTIONS },
    { key: "opened", label: "已開團", type: "bool", text: "已開團" },
    { key: "played", label: "玩過", type: "bool", text: "玩過" },
    { key: "source", label: "劇本來源（網址）", placeholder: "https://" },
    { key: "storage", label: "存放處（網址）", placeholder: "https://（雲端硬碟等連結）" },
    { key: "cover", label: "封面圖", type: "image" },
    { type: "group", label: "劇本資訊" },
    ...INFO_KEYS.map((k) => ({ key: `info.${k}`, label: k, full: k === "其他" })),
    { type: "group", label: "內容" },
    { key: "rules", label: "角色創建規則", type: "md" },
    { key: "synopsis", label: "劇情概要", type: "md", tall: true },
    { key: "extra", label: "其他補充（選填）", type: "md" },
  ];
}
function logFields(logs, chars) {
  return [
    { key: "title", label: "劇本名稱", required: true, full: true },
    { key: "role", label: "身分", type: "select", options: [["GM", "GM（帶團紀錄）"], ["PL", "PL（跑團紀錄）"]] },
    { key: "year", label: "年份", placeholder: String(new Date().getFullYear()) },
    { key: "month", label: "月份", type: "select", options: [["", "未填"], ...Array.from({ length: 12 }, (_, i) => [String(i + 1), `${i + 1} 月`])] },
    { key: "system", label: "系統", suggest: uniq(["CoC 6th", "CoC 7th", "エモクロアTRPG", ...logs.map((x) => x.system)]) },
    { key: "ho", label: "HO（選填）", placeholder: "例：HO1 高中生" },
    { key: "source", label: "劇本來源（網址）", placeholder: "https://" },
    { key: "replay", label: "團錄網址（選填）", placeholder: "https://…" },
    { key: "review", label: "心得網址（選填）", placeholder: "https://…" },
    { key: "cover", label: "主圖", type: "image" },
    {
      key: "members", label: "車友組成", type: "list", addLabel: "新增成員",
      fields: [
        { key: "role", label: "身分（KP / KPC / PC / HO1…）", suggest: ["KP", "KPC", "PC", "HO1", "HO2", "HO3", "HO4"] },
        { key: "character", label: "角色名", suggest: chars.map((c) => c.name) },
        { key: "player", label: "玩家" },
      ],
    },
    { key: "endings", label: "結局", type: "lines", placeholder: "例：ED　【遺忘之物就在這裡】（一行一個）" },
    { key: "body", label: "紀錄內容／圖片", type: "md", tall: true },
  ];
}
function charFields(all, logs) {
  return [
    { key: "name", label: "角色名", required: true, full: true },
    { key: "system", label: "版本", suggest: uniq(["CoC 6th", "CoC 7th", ...all.map((x) => x.system)]) },
    { key: "country", label: "國家", suggest: uniq(all.map((x) => x.country)) },
    { key: "gender", label: "性別", suggest: uniq(["男", "女", ...all.map((x) => x.gender)]) },
    { key: "era", label: "年代", suggest: uniq(["現代", ...all.map((x) => x.era)]) },
    { key: "jobs", label: "職業", type: "tags", suggest: uniq(all.flatMap((x) => x.jobs || [])) },
    { key: "lost", label: "撕卡", type: "bool", text: "已撕卡" },
    { key: "tags", label: "標籤（# 關鍵字）", type: "tags", placeholder: "例：孤兒、專一、調香師" },
    { key: "cover", label: "頁首橫幅圖", type: "image" },
    { key: "portrait", label: "角色形象", type: "image" },
    { key: "sheet", label: "角卡連結網址（選填）", placeholder: "https://…" },
    { key: "profile", label: "基本資料", type: "list", addLabel: "新增欄位", fields: [{ key: "k", label: "項目" }, { key: "v", label: "內容" }] },
    {
      key: "logs", label: "跑團紀錄（勾選）", type: "refs",
      hint: "車友組成裡角色名相同的紀錄也會自動列出",
      options: logs.map((l) => ({ value: l.id, label: `${l.year || "—"}｜${l.title}${l.role ? `（${l.role}）` : ""}` })),
    },
    { key: "body", label: "其他介紹（選填）", type: "md", tall: true },
  ];
}

/* 新增 / 編輯 / 刪除 — 陣列型資料（劇本、紀錄、角色）*/
function crud({ store, all, item, title, fields, folder, detail, list, rerender, afterSave, defaults = {} }) {
  const isNew = !item;
  openForm({
    title: (isNew ? "新增" : "編輯") + title,
    fields,
    folder,
    value: item || defaults,
    onSave: async (data) => {
      const next = [...all];
      if (isNew) {
        data.id = uid();
        next.unshift(data);
      } else {
        const i = next.findIndex((x) => x.id === item.id);
        next[i] = { ...item, ...data };
      }
      const ok = await saveWithToast(store, next, `${isNew ? "新增" : "更新"}${title}：${data.title || data.name}`);
      if (ok) {
        if (afterSave) await afterSave(data);
        if (isNew) location.href = `${detail}?id=${data.id}`;
        else rerender && rerender();
      }
      return ok;
    },
    onDelete: isNew ? null : async () => {
      const next = all.filter((x) => x.id !== item.id);
      const ok = await saveWithToast(store, next, `刪除${title}：${item.title || item.name}`);
      if (ok) setTimeout(() => (location.href = list), 600);
      return ok;
    },
  });
}

/* ============================================================
   首頁
   ============================================================ */
async function pageHome() {
  const profile = await Store.load("profile");
  const { main } = await shell({ active: "home", title: profile.siteTitle || "TRPG 紀錄", iconImg: profile.icon, compact: false });

  const draw = () => {
    const p = profile;
    main.innerHTML = `
      <div class="profile-banner" style="display:flex;align-items:center;gap:10px">
        <h2 style="flex:1">${esc(p.names || "")}</h2>
        <button class="btn admin-only" id="edit-profile">${icon("edit")}編輯首頁</button>
      </div>
      <div class="intro-grid">
        ${p.namecard ? `<div class="namecard"><img src="${esc(imgSrc(p.namecard))}" alt="名片"></div>` : ""}
        <div>
          <div class="greeting">${inlineMd(p.greeting || "")}</div>
          <div class="md">${md(p.intro)}</div>
        </div>
      </div>
      ${(p.systems || []).length ? `<h2 class="section-title blue">${icon("dice")}接觸過的系統</h2>
      <div class="systems">${p.systems.map((s) => `<div class="system-item">${icon(s.icon || "dice")}${esc(s.name)}</div>`).join("")}</div>` : ""}
      ${(p.links || []).length ? `<h2 class="section-title">${icon("link")}其餘連結</h2>
      <div class="links">${p.links.map((l) => `<a class="link-item" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${icon(l.icon || "link")}<span style="flex:1">${esc(l.label)}</span>${icon("external")}</a>`).join("")}</div>` : ""}
    `;
    $("#edit-profile").onclick = () => openForm({
      title: "編輯首頁",
      folder: "site",
      value: profile,
      fields: [
        { key: "siteTitle", label: "網站名稱", required: true },
        { key: "names", label: "名號列", placeholder: "夏夏／史萊姆／萊姆" },
        { key: "greeting", label: "招呼語", full: true, hint: "用 ==文字== 可變成紫色" },
        { key: "intro", label: "自我介紹", type: "md", tall: true },
        { key: "icon", label: "頁面圖示（頭像）", type: "image" },
        { key: "namecard", label: "名片圖", type: "image" },
        { key: "cover", label: "頁首橫幅圖", type: "image" },
        { key: "systems", label: "接觸過的系統", type: "list", addLabel: "新增系統", fields: [{ key: "name", label: "系統名稱" }, { key: "icon", label: "圖示", type: "select", options: ICON_CHOICES }] },
        { key: "links", label: "其餘連結", type: "list", addLabel: "新增連結", fields: [{ key: "label", label: "名稱" }, { key: "url", label: "網址" }, { key: "icon", label: "圖示", type: "select", options: ICON_CHOICES }] },
        { key: "contacts", label: "聯絡方式", type: "list", addLabel: "新增聯絡方式", hint: "圖示可填圖片路徑，例如 images/site/discord.webp；網址可留空", fields: [{ key: "label", label: "帳號" }, { key: "url", label: "網址（選填）" }, { key: "icon", label: "圖示路徑" }] },
      ],
      onSave: async (data) => {
        const ok = await saveWithToast("profile", data, "更新首頁");
        if (ok) setTimeout(() => location.reload(), 500);
        return ok;
      },
    });
  };
  draw();
}

/* ============================================================
   可開團本
   ============================================================ */
async function pageScenarios() {
  const { main } = await shell({ active: "scenarios", title: "可開團本", iconName: "book" });
  const all = await Store.load("scenarios");
  const D = { q: "", sys: "", ppl: "", ccf: "", tag: "", sort: "", dir: "asc" };
  const st = hashState(D);
  const systems = uniq(all.map((x) => x.system)).sort();
  const tags = uniq(all.flatMap((x) => x.tags || [])).sort();

  main.innerHTML = `
    <div class="toolbar">
      <label class="search">${icon("search")}<input type="search" id="q" placeholder="搜尋劇本名稱…" value="${esc(st.q)}"></label>
      <button class="btn primary admin-only" id="add">${icon("plus")}新增團本</button>
      <div class="toolbar-row">
        <select class="select" id="sys">${options(systems, st.sys, "全部系統")}</select>
        <select class="select" id="ppl">${options(Object.keys(PLAYER_ORDER), st.ppl, "全部人數")}</select>
        <select class="select" id="ccf">
          <option value="">CCF 房間：不限</option>
          <option value="yes" ${st.ccf === "yes" ? "selected" : ""}>已有房間</option>
          <option value="no" ${st.ccf === "no" ? "selected" : ""}>尚無房間</option>
        </select>
        <button class="btn" id="tagToggle" aria-expanded="false"></button>
      </div>
    </div>
    <div class="chipbar tag-area" id="tags">${tags.map((t) => `<button class="chip ${st.tag.split(",").includes(t) ? "on" : ""}" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <div class="sortbar">
      <p class="count" id="count"></p><span style="flex:1"></span>
      <select class="select" id="sort">
        <option value="">排序：預設</option>
        <option value="title">排序：名稱</option>
        <option value="system">排序：系統</option>
        <option value="players">排序：人數</option>
        <option value="ccf">排序：CCF 房間</option>
      </select>
      <button class="btn" id="dir" title="切換升冪／降冪"></button>
    </div>
    <div class="grid" id="rows"></div>`;

  const draw = () => {
    writeHash(st, D);
    const selTags = st.tag ? st.tag.split(",") : [];
    let rows = all.filter((s) =>
      (!st.q || norm(s.title).includes(norm(st.q))) &&
      (!st.sys || s.system === st.sys) &&
      (!st.ppl || s.players === st.ppl) &&
      (!st.ccf || (st.ccf === "yes") === !!s.ccf) &&
      selTags.every((t) => (s.tags || []).includes(t)));
    if (st.sort) {
      const k = st.sort;
      const val = (s) => (k === "players" ? PLAYER_ORDER[s.players] || 9 : k === "ccf" ? (s.ccf ? 0 : 1) : String(s[k] || ""));
      rows = [...rows].sort((a, b) => {
        const x = val(a), y = val(b);
        const c = typeof x === "number" ? x - y : x.localeCompare(y, "ja");
        return st.dir === "desc" ? -c : c;
      });
    }
    const open = main.classList.contains("show-tags");
    $("#tagToggle").innerHTML = `元素${selTags.length ? `（已選 ${selTags.length}）` : ""} ${open ? "▴" : "▾"}`;
    $("#tagToggle").setAttribute("aria-expanded", open);
    $("#sort").value = st.sort;
    $("#dir").textContent = st.dir === "asc" ? "▲ 升冪" : "▼ 降冪";
    $("#dir").disabled = !st.sort;
    $("#count").textContent = `共 ${rows.length} 本${rows.length !== all.length ? `（全部 ${all.length}）` : ""}`;
    $("#rows").innerHTML = rows.map((s) => `
        <a class="gcard" href="scenario.html?id=${encodeURIComponent(s.id)}">
          <div class="thumb">${thumb(s.cover, s.title)}<span class="badge">${pill(s.system, "purple")}</span>${s.ccf ? `<span class="badge-r">${pill("CCF", "grad")}</span>` : ""}</div>
          <div class="body"><div class="name">${esc(s.title)}</div>
            <div class="meta">${esc([s.players, s.info?.["時間"]].filter(Boolean).join("・"))}</div>
            ${(s.tags || []).length ? `<div class="tag-area">${pills(s.tags)}</div>` : ""}</div>
        </a>`).join("") || '<div class="empty" style="grid-column:1/-1">沒有符合條件的團本</div>';
  };

  $("#q").oninput = (e) => { st.q = e.target.value; draw(); };
  ["sys", "ppl", "ccf"].forEach((k) => ($("#" + k).onchange = (e) => { st[k] = e.target.value; draw(); }));
  $$("#tags .chip").forEach((c) => (c.onclick = () => {
    c.classList.toggle("on");
    st.tag = $$("#tags .chip.on").map((x) => x.dataset.t).join(",");
    draw();
  }));
  main.classList.toggle("show-tags", !!st.tag);
  $("#tagToggle").onclick = () => { main.classList.toggle("show-tags"); draw(); };
  $("#sort").onchange =(e) => { st.sort = e.target.value; st.dir = "asc"; draw(); };
  $("#dir").onclick = () => { st.dir = st.dir === "asc" ? "desc" : "asc"; draw(); };
  $("#add").onclick = () => crud({ store: "scenarios", all, title: "團本", fields: scenarioFields(all), folder: "scenarios", detail: "scenario.html", list: "scenarios.html", defaults: { players: "單人", info: {} } });
  draw();
}

async function pageScenario() {
  const all = await Store.load("scenarios");
  const s = all.find((x) => x.id === qs("id"));
  const { main } = await shell({ active: "scenarios", title: s ? s.title : "找不到團本", iconName: "book" });
  if (!s) return notFound(main, "scenarios.html", "可開團本");
  const info = s.info || {};
  const src = safeUrl(s.source);

  main.innerHTML = `
    <div class="crumbs"><a href="scenarios.html">${icon("arrowLeft", "")} 可開團本</a><span style="flex:1"></span>
      <button class="btn admin-only" id="edit">${icon("edit")}編輯</button></div>
    <table class="props"><tbody>
      ${propRow("人數", "users", pill(s.players))}
      ${propRow("系統", "dice", pill(s.system, "purple"))}
      ${propRow("元素", "tag", (s.tags || []).length ? pills(s.tags) : "")}
      ${propRow("CCF房間", "home", checkbox(s.ccf))}
      ${propRow("劇本來源", "link", src ? `<a href="${esc(src)}" target="_blank" rel="noopener">${esc(s.source)}</a>` : "")}
    </tbody></table>
    ${s.cover ? `<figure class="cover-figure"><img src="${esc(imgSrc(s.cover))}" alt=""></figure>` : ""}
    <h2 class="section-title">${icon("book")}劇本資訊</h2>
    <div class="info-grid">
      ${INFO_KEYS.map((k) => `<div class="info-row ${k === "其他" ? "full" : ""}"><b>${k === "戰鬥" ? "戰　鬥" : esc(k)}</b><span>${esc(info[k] || "—")}</span></div>`).join("")}
    </div>
    ${s.rules ? `<h2 class="section-title">${icon("user")}角色創建規則</h2><div class="md">${md(s.rules)}</div>` : ""}
    ${s.synopsis ? `<h2 class="section-title">${icon("sparkle")}劇情概要</h2><div class="md">${md(s.synopsis)}</div>` : ""}
    ${s.extra ? `<h2 class="section-title">${icon("list")}補充</h2><div class="md">${md(s.extra)}</div>` : ""}
  `;
  $("#edit").onclick = () => crud({ store: "scenarios", all, item: s, title: "團本", fields: scenarioFields(all), folder: "scenarios", detail: "scenario.html", list: "scenarios.html", rerender: () => location.reload() });
}

/* ============================================================
   持有劇本（僅登入可見）
   ============================================================ */
function loginRequired(main) {
  main.innerHTML = `<div class="empty">此頁面需要登入管理模式才能查看。<br><br>
    <button class="btn primary" id="need-login">${icon("key")}管理登入</button></div>`;
  $("#need-login").onclick = openLogin;
}
const linkOut = (url) => {
  const u = safeUrl(url);
  return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(url)}</a>` : "";
};
const ownedCrud = (all, item) => crud({
  store: "owned", all, item, title: "持有劇本", fields: ownedFields(all), folder: "owned",
  detail: "owned-scenario.html", list: "owned.html",
  ...(item ? { rerender: () => location.reload() } : { defaults: { players: "單人", info: {} } }),
});

async function pageOwned() {
  const { main } = await shell({ active: "owned", title: "持有劇本", iconName: "box" });
  if (!Store.admin) return loginRequired(main);
  const all = await loadOwned();
  const D = { q: "", sys: "", ppl: "", mt: "", opened: "", played: "", sort: "", dir: "asc" };
  const st = hashState(D);
  const systems = uniq(all.map((x) => x.system)).sort();

  main.innerHTML = `
    <div class="toolbar">
      <label class="search">${icon("search")}<input type="search" id="q" placeholder="搜尋劇本名稱…" value="${esc(st.q)}"></label>
      <button class="btn admin-only" id="import">${icon("upload")}從可開團本匯入</button>
      <button class="btn primary admin-only" id="add">${icon("plus")}新增劇本</button>
      <div style="flex-basis:100%;height:0"></div>
      <select class="select" id="sys">${options(systems, st.sys, "全部系統")}</select>
      <select class="select" id="ppl">${options(Object.keys(OWNED_PLAYER_ORDER), st.ppl, "全部人數")}</select>
      <select class="select" id="mt">
        <option value="">翻譯：不限</option>
        ${MT_OPTIONS.map((v) => `<option value="${v}" ${st.mt === v ? "selected" : ""}>${v === "無" ? "無" : `翻譯：${v}`}</option>`).join("")}
      </select>
      <select class="select" id="opened">
        <option value="">已開團：不限</option>
        <option value="yes" ${st.opened === "yes" ? "selected" : ""}>已開團</option>
        <option value="no" ${st.opened === "no" ? "selected" : ""}>未開團</option>
      </select>
      <select class="select" id="played">
        <option value="">玩過：不限</option>
        <option value="yes" ${st.played === "yes" ? "selected" : ""}>玩過</option>
        <option value="no" ${st.played === "no" ? "selected" : ""}>沒玩過</option>
      </select>
    </div>
    <div class="sortbar">
      <p class="count" id="count"></p><span style="flex:1"></span>
      <select class="select" id="sort">
        <option value="">排序：預設</option>
        <option value="title">排序：名稱</option>
        <option value="system">排序：系統</option>
        <option value="players">排序：人數</option>
        <option value="mt">排序：翻譯</option>
        <option value="opened">排序：已開團</option>
        <option value="played">排序：玩過</option>
      </select>
      <button class="btn" id="dir" title="切換升冪／降冪"></button>
    </div>
    <div class="grid" id="rows"></div>`;

  const draw = () => {
    writeHash(st, D);
    let rows = all.filter((s) =>
      (!st.q || norm(s.title).includes(norm(st.q))) &&
      (!st.sys || s.system === st.sys) &&
      (!st.ppl || s.players === st.ppl) &&
      (!st.mt || s.mt === st.mt) &&
      (!st.opened || (st.opened === "yes") === !!s.opened) &&
      (!st.played || (st.played === "yes") === !!s.played));
    if (st.sort) {
      const k = st.sort;
      const val = (s) => (k === "players" ? OWNED_PLAYER_ORDER[s.players] || 9 : k === "mt" ? MT_OPTIONS.indexOf(s.mt) : k === "opened" || k === "played" ? (s[k] ? 0 : 1) : String(s[k] || ""));
      rows = [...rows].sort((a, b) => {
        const x = val(a), y = val(b);
        const c = typeof x === "number" ? x - y : x.localeCompare(y, "ja");
        return st.dir === "desc" ? -c : c;
      });
    }
    $("#sort").value = st.sort;
    $("#dir").textContent = st.dir === "asc" ? "▲ 升冪" : "▼ 降冪";
    $("#dir").disabled = !st.sort;
    $("#count").textContent = `共 ${rows.length} 本${rows.length !== all.length ? `（全部 ${all.length}）` : ""}`;
    $("#rows").innerHTML = rows.map((s) => `
        <a class="gcard" href="owned-scenario.html?id=${encodeURIComponent(s.id)}">
          <div class="thumb">${thumb(s.cover, s.title)}<span class="badge">${pill(s.system, "purple")}</span>${s.mt !== "無" ? `<span class="badge-r">${pill(s.mt, "grad")}</span>` : ""}</div>
          <div class="body"><div class="name">${esc(s.title)}</div>
            <div class="meta">${esc([s.players, s.info?.["時間"]].filter(Boolean).join("・"))}</div></div>
        </a>`).join("") || '<div class="empty" style="grid-column:1/-1">沒有符合條件的劇本</div>';
  };

  $("#q").oninput = (e) => { st.q = e.target.value; draw(); };
  ["sys", "ppl", "mt", "opened", "played"].forEach((k) => ($("#" + k).onchange = (e) => { st[k] = e.target.value; draw(); }));
  $("#sort").onchange = (e) => { st.sort = e.target.value; st.dir = "asc"; draw(); };
  $("#dir").onclick = () => { st.dir = st.dir === "asc" ? "desc" : "asc"; draw(); };
  $("#add").onclick = () => ownedCrud(all);
  // 把可開團本的劇本複製進來：同名的略過；只帶入共有欄位，其餘（機翻、存放處、已開團）留空
  $("#import").onclick = async () => {
    const scen = await Store.load("scenarios");
    const add = scen.filter((x) => !all.some((o) => sameTitle(o.title, x.title)));
    if (!add.length) return toast("可開團本的劇本都已在持有劇本中了");
    const skip = scen.length - add.length;
    if (!(await confirmBox(`將從可開團本匯入 ${add.length} 本劇本${skip ? `（${skip} 本同名已存在，略過）` : ""}，確定嗎？`, `${icon("upload")}確定匯入`, "primary"))) return;
    const pick = ["title", "system", "players", "source", "cover", "rules", "synopsis", "extra"];
    const rows = add.map((x) => {
      const o = { info: { ...(x.info || {}) } };
      pick.forEach((k) => { if (x[k]) o[k] = x[k]; });
      o.mt = "無";
      o.id = uid();
      return o;
    });
    const next = [...all, ...rows];
    if (await saveWithToast("owned", next, `從可開團本匯入 ${rows.length} 本持有劇本`)) setTimeout(() => location.reload(), 500);
  };
  draw();
}

async function pageOwnedItem() {
  if (!Store.admin) {
    const { main } = await shell({ active: "owned", title: "持有劇本", iconName: "box" });
    return loginRequired(main);
  }
  const [all, scen] = await Promise.all([loadOwned(), Store.load("scenarios")]);
  const s = all.find((x) => x.id === qs("id"));
  const { main } = await shell({ active: "owned", title: s ? s.title : "找不到劇本", iconName: "box" });
  if (!s) return notFound(main, "owned.html", "持有劇本");
  const info = s.info || {};

  main.innerHTML = `
    <div class="crumbs"><a href="owned.html">${icon("arrowLeft", "")} 持有劇本</a><span style="flex:1"></span>
      <button class="btn admin-only" id="edit">${icon("edit")}編輯</button></div>
    <table class="props"><tbody>
      ${propRow("人數", "users", pill(s.players))}
      ${propRow("系統", "dice", pill(s.system, "purple"))}
      ${propRow("翻譯", "translate", s.mt === "無" ? pill("無") : pill(s.mt, "purple"))}
      ${propRow("已開團", "check", checkbox(s.opened))}
      ${propRow("玩過", "check", checkbox(s.played))}
      ${propRow("劇本來源", "link", linkOut(s.source))}
      ${propRow("存放處", "box", linkOut(s.storage))}
    </tbody></table>
    ${s.cover ? `<figure class="cover-figure"><img src="${esc(imgSrc(s.cover))}" alt=""></figure>` : ""}
    <h2 class="section-title">${icon("book")}劇本資訊</h2>
    <div class="info-grid">
      ${INFO_KEYS.map((k) => `<div class="info-row ${k === "其他" ? "full" : ""}"><b>${k === "戰鬥" ? "戰　鬥" : esc(k)}</b><span>${esc(info[k] || "—")}</span></div>`).join("")}
    </div>
    ${s.rules ? `<h2 class="section-title">${icon("user")}角色創建規則</h2><div class="md">${md(s.rules)}</div>` : ""}
    ${s.synopsis ? `<h2 class="section-title">${icon("sparkle")}劇情概要</h2><div class="md">${md(s.synopsis)}</div>` : ""}
    ${s.extra ? `<h2 class="section-title">${icon("list")}補充</h2><div class="md">${md(s.extra)}</div>` : ""}
    <div class="admin-only" style="margin-top:28px;text-align:center">
      <button class="btn primary" id="to-scen">${icon("book")}新增至可開團本</button></div>
  `;
  $("#edit").onclick = () => ownedCrud(all, s);
  // 只帶入可開團本有的欄位；其餘（元素、CCF 房間）留空
  $("#to-scen").onclick = () => {
    const dup = scen.find((x) => sameTitle(x.title, s.title));
    if (dup) toast(`可開團本已有同名劇本「${dup.title}」，請確認是否重複`, "err");
    const pick = ["title", "system", "players", "source", "cover", "rules", "synopsis", "extra"];
    const value = { info: { ...(s.info || {}) } };
    pick.forEach((k) => { if (s[k]) value[k] = s[k]; });
    crud({
      store: "scenarios", all: scen, title: "團本", fields: scenarioFields(scen), folder: "scenarios", detail: "scenario.html", list: "scenarios.html", defaults: value,
      // 導入成功後，自動把這本持有劇本勾選「已開團」
      afterSave: async () => {
        if (s.opened) return;
        s.opened = true;
        await saveWithToast("owned", all, `持有劇本已開團：${s.title}`);
      },
    });
  };
}

/* ============================================================
   待跑清單
   ============================================================ */

/* 長按拖曳排序（滑鼠與觸控皆可）：tbody 內的 tr[data-i]，放開後以新順序（原索引陣列）呼叫 onDrop */
function dragSort(tbody, onDrop) {
  const HOLD = 350, SLOP = 8;
  let row = null, timer = 0, dragging = false, sx = 0, sy = 0, pid = null;

  const rowsOf = () => [...tbody.querySelectorAll(":scope > tr[data-i]")];
  const reset = () => {
    clearTimeout(timer);
    if (row) row.classList.remove("drag-pending", "dragging");
    document.body.classList.remove("drag-sorting");
    row = null; dragging = false; pid = null;
  };

  tbody.addEventListener("pointerdown", (e) => {
    if (!document.body.classList.contains("admin")) return;
    if (e.button !== 0 || e.target.closest("button, input, select, textarea")) return;
    const tr = e.target.closest("tr[data-i]");
    if (!tr || tr.parentElement !== tbody) return;
    row = tr; sx = e.clientX; sy = e.clientY; pid = e.pointerId;
    row.classList.add("drag-pending");
    timer = setTimeout(() => {
      dragging = true;
      row.classList.remove("drag-pending");
      row.classList.add("dragging");
      document.body.classList.add("drag-sorting");
      try { tbody.setPointerCapture(pid); } catch {}
      if (navigator.vibrate) navigator.vibrate(15);
    }, HOLD);
  });

  tbody.addEventListener("pointermove", (e) => {
    if (!row || e.pointerId !== pid) return;
    if (!dragging) {
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > SLOP) reset();
      return;
    }
    e.preventDefault();
    const over = rowsOf().find((r) => {
      if (r === row) return false;
      const b = r.getBoundingClientRect();
      return e.clientY >= b.top && e.clientY <= b.bottom;
    });
    if (!over) return;
    const b = over.getBoundingClientRect();
    tbody.insertBefore(row, e.clientY < b.top + b.height / 2 ? over : over.nextSibling);
  });

  const finish = (e) => {
    if (!row || e.pointerId !== pid) return;
    const was = dragging;
    reset();
    if (!was) return;
    // 拖曳結束後吞掉緊接的 click，避免誤開連結
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    window.addEventListener("click", eat, true);
    setTimeout(() => window.removeEventListener("click", eat, true), 50);
    const order = rowsOf().map((r) => +r.dataset.i);
    if (order.some((v, i) => v !== i)) onDrop(order);
  };
  tbody.addEventListener("pointerup", finish);
  tbody.addEventListener("pointercancel", finish);

  // 觸控拖曳時阻止頁面捲動、長按選單
  tbody.addEventListener("touchmove", (e) => { if (dragging) e.preventDefault(); }, { passive: false });
  tbody.addEventListener("contextmenu", (e) => { if (row) e.preventDefault(); });
}

async function pageQueue() {
  const { main } = await shell({ active: "queue", title: "待跑清單", iconName: "list" });
  const queue = await Store.load("queue");
  const scen = await Store.load("scenarios");
  let tab = location.hash.replace("#", "").replace("admin", "") || "gm";
  if (!["gm", "pl", "wish"].includes(tab)) tab = "gm";

  const save = (msg) => saveWithToast("queue", queue, msg);
  const scenLink = (t) => {
    const s = scen.find((x) => sameTitle(x.title, t));
    return s ? `<a href="scenario.html?id=${encodeURIComponent(s.id)}">${esc(t)}</a>` : esc(t);
  };
  const entryFields = (k) => [
    { key: "title", label: "劇本名稱", required: true, full: true, suggest: scen.map((s) => s.title) },
    { key: "players", label: k === "pl" ? "GM：玩家" : "玩家", full: true, placeholder: k === "pl" ? "例：莫昀：千葉、夏夏" : "例：莫昀、三號" },
    { key: "schedule", label: "排程", placeholder: "🟢 / 🟡 / 🟣 / ⚫ 或日期", suggest: ["🟢", "🟡", "🟣", "⚫"] },
    ...(k === "pl" ? [{ key: "sheet", label: "車卡", type: "bool", text: "已車卡" }] : []),
  ];

  const tableHtml = (k) => {
    const rows = queue[k] || [];
    return `
      ${queue.legend ? `<div class="legend">${inlineMd(queue.legend)}</div>` : ""}
      <div class="toolbar"><span class="count" style="flex:1">共 ${rows.length} 筆</span>
        <button class="btn admin-only" data-legend>${icon("edit")}編輯排程說明</button>
        <button class="btn primary admin-only" data-add="${k}">${icon("plus")}新增</button></div>
      <div class="db"><div class="db-scroll"><table class="dbt responsive">
        <thead><tr><th class="nosort">劇本名稱</th><th class="nosort">${k === "pl" ? "GM：玩家" : "玩家"}</th><th class="nosort center">排程</th>${k === "pl" ? '<th class="nosort center">車卡</th>' : ""}<th class="nosort admin-only"></th></tr></thead>
        <tbody data-drag="${k}">${rows.map((r, i) => `<tr data-i="${i}">
          <td class="title">${scenLink(r.title)}</td>
          <td data-label="${k === "pl" ? "GM：玩家" : "玩家"}">${esc(r.players)}</td>
          <td class="center status">${esc(r.schedule)}</td>
          ${k === "pl" ? `<td class="center" data-label="車卡">${checkbox(r.sheet)}</td>` : ""}
          <td class="admin-only" style="white-space:nowrap"><span class="row-actions">
            <button class="btn icon" data-tolog="${k}:${i}" title="匯入遊玩紀錄">${icon("checklist")}</button>
            <button class="btn icon" data-ed="${k}:${i}" title="編輯">${icon("edit")}</button></span></td>
        </tr>`).join("") || `<tr><td colspan="${k === "pl" ? 5 : 4}" class="empty">目前沒有項目</td></tr>`}</tbody>
      </table></div></div>`;
  };
  const wishHtml = () => `
    <div class="toolbar">
      ${queue.wishNote ? `<div class="md" style="flex:1"><p>${inlineMd(queue.wishNote)}</p></div>` : '<span style="flex:1"></span>'}
      <button class="btn admin-only" data-legend>${icon("edit")}編輯說明</button>
      <button class="btn primary admin-only" data-addgroup>${icon("plus")}新增分類</button>
    </div>
    <div class="wish-cols">${(queue.wish || []).map((g, gi) => `
      <div class="card wish-group">
        <h3>${icon(gi % 2 ? "ghost" : "alien")}<span style="flex:1">${esc(g.name)}</span>
          <button class="btn icon admin-only" data-gmv="${gi}:-1" title="左移">${icon("up")}</button>
          <button class="btn icon admin-only" data-ged="${gi}" title="編輯分類">${icon("edit")}</button></h3>
        <ul>${(g.items || []).map((it) => {
          const u = safeUrl(it.url);
          return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${icon("book")}<span>${esc(it.title)}</span></a>` : `<span class="t">${icon("book")}${esc(it.title)}</span>`}</li>`;
        }).join("")}</ul>
      </div>`).join("") || '<div class="empty">許願池是空的</div>'}</div>`;

  const groupForm = (g, gi) => openForm({
    title: g ? "編輯許願分類" : "新增許願分類",
    value: g || { name: "", items: [] },
    fields: [
      { key: "name", label: "分類名稱", required: true, full: true, placeholder: "例：CoC" },
      { key: "items", label: "劇本", type: "list", addLabel: "新增劇本", fields: [{ key: "title", label: "劇本名稱" }, { key: "url", label: "網址" }] },
    ],
    onSave: async (data) => {
      queue.wish = queue.wish || [];
      if (g) queue.wish[gi] = data; else queue.wish.push(data);
      const ok = await save("更新許願池");
      if (ok) draw();
      return ok;
    },
    onDelete: g ? async () => {
      queue.wish.splice(gi, 1);
      const ok = await save("刪除許願分類");
      if (ok) draw();
      return ok;
    } : null,
  });

  const draw = () => {
    const n = (k) => (queue[k] || []).length;
    main.innerHTML = `
      <div class="tabs">
        <button class="tab ${tab === "gm" ? "on" : ""}" data-tab="gm">GM身分<span class="n">${n("gm")}</span></button>
        <button class="tab ${tab === "pl" ? "on" : ""}" data-tab="pl">PL身分<span class="n">${n("pl")}</span></button>
        <button class="tab ${tab === "wish" ? "on" : ""}" data-tab="wish">許願池<span class="n">${(queue.wish || []).reduce((a, g) => a + (g.items || []).length, 0)}</span></button>
      </div>
      <div id="pane">${tab === "wish" ? wishHtml() : tableHtml(tab)}</div>`;
    $$(".tab", main).forEach((b) => (b.onclick = () => {
      tab = b.dataset.tab;
      history.replaceState(null, "", "#" + tab);
      draw();
    }));
    $$("[data-add]", main).forEach((b) => (b.onclick = () => openForm({
      title: `新增（${tab === "pl" ? "PL" : "GM"}身分）`,
      fields: entryFields(tab),
      onSave: async (data) => {
        queue[tab] = queue[tab] || [];
        queue[tab].push(data);
        const ok = await save(`新增待跑：${data.title}`);
        if (ok) draw();
        return ok;
      },
    })));
    $$("[data-ed]", main).forEach((b) => (b.onclick = () => {
      const [k, i] = b.dataset.ed.split(":");
      openForm({
        title: "編輯待跑",
        fields: entryFields(k),
        value: queue[k][+i],
        onSave: async (data) => {
          queue[k][+i] = data;
          const ok = await save(`更新待跑：${data.title}`);
          if (ok) draw();
          return ok;
        },
        onDelete: async () => {
          const [r] = queue[k].splice(+i, 1);
          const ok = await save(`刪除待跑：${r.title}`);
          if (ok) draw();
          return ok;
        },
      });
    }));
    // 匯入遊玩紀錄：帶入劇本名稱、KP 與各 PC 的玩家（以「、」分隔，一位玩家一個 PC 欄位）；存檔後自動刪除該筆待跑
    $$("[data-tolog]", main).forEach((b) => (b.onclick = async () => {
      const [k, i] = b.dataset.tolog.split(":");
      const r = queue[k][+i];
      const [logs, chars] = await Promise.all([Store.load("logs"), Store.load("characters")]);
      let kp = "夏夏", rest = r.players || "";
      if (k === "pl") {
        const m = rest.match(/^([^：:]*)[：:](.*)$/s);
        if (m) { kp = m[1].trim(); rest = m[2]; } else kp = "";
      }
      const players = rest.split(/[、,，]/).map((p) => p.trim()).filter(Boolean);
      const value = {
        title: r.title,
        role: k === "pl" ? "PL" : "GM",
        year: String(new Date().getFullYear()),
        members: [{ role: "KP", player: kp }, ...(players.length ? players : [""]).map((p) => ({ role: "PC", player: p }))],
      };
      if (k === "gm") {
        const s = scen.find((x) => sameTitle(x.title, r.title));
        if (s && s.source) value.source = s.source;
      }
      crud({
        store: "logs", all: logs, title: "遊玩紀錄", fields: logFields(logs, chars), folder: "logs", detail: "log.html", list: "logs.html", defaults: value,
        // 紀錄存好後，把這筆從待跑清單刪除
        afterSave: async () => {
          const j = queue[k].indexOf(r);
          if (j < 0) return;
          queue[k].splice(j, 1);
          await save(`刪除待跑：${r.title}`);
        },
      });
    }));
    $$("[data-drag]", main).forEach((tb) => dragSort(tb, async (order) => {
      const k = tb.dataset.drag;
      queue[k] = order.map((i) => queue[k][i]);
      draw();
      await save("調整待跑順序");
    }));
    $$("[data-legend]", main).forEach((b) => (b.onclick = () => openForm({
      title: "編輯說明文字",
      value: queue,
      fields: [
        { key: "legend", label: "排程說明（顯示在 GM / PL 表格上方）", full: true, placeholder: "例：🟢 已排定　🟡 調整中　🟣 進行中　⚫ 暫停" },
        { key: "wishNote", label: "許願池說明", full: true },
      ],
      onSave: async (data) => {
        queue.legend = data.legend;
        queue.wishNote = data.wishNote;
        const ok = await save("更新說明文字");
        if (ok) draw();
        return ok;
      },
    })));
    $$("[data-addgroup]", main).forEach((b) => (b.onclick = () => groupForm(null)));
    $$("[data-ged]", main).forEach((b) => (b.onclick = () => groupForm(queue.wish[+b.dataset.ged], +b.dataset.ged)));
    $$("[data-gmv]", main).forEach((b) => (b.onclick = async () => {
      const [gi, d] = b.dataset.gmv.split(":").map(Number);
      const j = gi + d;
      if (j < 0) return;
      [queue.wish[gi], queue.wish[j]] = [queue.wish[j], queue.wish[gi]];
      draw();
      await save("調整許願池順序");
    }));
  };
  draw();
}

/* ============================================================
   遊玩紀錄
   ============================================================ */
const logLink = (l) => `<a href="log.html?id=${encodeURIComponent(l.id)}">${icon("checklist")}<span class="grow">${esc(l.title)}</span>
  ${pill(l.role === "GM" ? "GM" : "PL", l.role === "GM" ? "purple" : "")}<span class="muted" style="font-size:.85rem">${esc(l.year || "")}</span></a>`;

async function pageLogs() {
  const { main } = await shell({ active: "logs", title: "遊玩紀錄", iconName: "checklist" });
  const [all, chars] = await Promise.all([Store.load("logs"), Store.load("characters")]);
  const D = { role: "", q: "", sys: "", year: "", sort: "", dir: "asc" };
  const st = hashState(D);
  const systems = uniq(all.map((x) => x.system)).sort();
  const years = uniq(all.map((x) => x.year)).sort().reverse();
  const cnt = (r) => all.filter((l) => !r || l.role === r).length;

  main.innerHTML = `
    <div class="tabs">
      <button class="tab" data-r="">全部<span class="n">${cnt("")}</span></button>
      <button class="tab" data-r="GM">帶團紀錄<span class="n">${cnt("GM")}</span></button>
      <button class="tab" data-r="PL">跑團紀錄<span class="n">${cnt("PL")}</span></button>
    </div>
    <div class="toolbar">
      <label class="search">${icon("search")}<input type="search" id="q" placeholder="搜尋劇本、角色、玩家…" value="${esc(st.q)}"></label>
      <select class="select" id="sys">${options(systems, st.sys, "全部系統")}</select>
      <select class="select" id="year">${options(years, st.year, "全部年份")}</select>
      <button class="btn primary admin-only" id="add">${icon("plus")}新增紀錄</button>
    </div>
    <p class="count" id="count"></p>
    <div id="list"></div>`;

  const draw = () => {
    writeHash(st, D);
    $$(".tab", main).forEach((t) => t.classList.toggle("on", t.dataset.r === st.role));
    const q = norm(st.q);
    const rows = all.filter((l) =>
      (!st.role || l.role === st.role) && (!st.sys || l.system === st.sys) && (!st.year || l.year === st.year) &&
      (!q || norm([l.title, l.ho, ...(l.members || []).flatMap((m) => [m.character, m.player])].join(" ")).includes(q)));
    // 預設：月份新→舊；沒填月份的排最後
    const mon = (l) => parseInt(l.month, 10) || 0;
    const sorted = rows.map((l, i) => [l, i]).sort(([a, i], [b, j]) => {
      let c;
      if (!st.sort || st.sort === "month") {
        if (!mon(a) !== !mon(b)) return mon(a) ? -1 : 1;
        c = mon(a) - mon(b);
        if (!st.sort) c = -c;
      } else c = String(a[st.sort] || "").localeCompare(String(b[st.sort] || ""), "ja");
      return (st.sort && st.dir === "desc" ? -c : c) || i - j;
    }).map(([l]) => l);
    const byYear = {};
    sorted.forEach((l) => (byYear[l.year || "未填年份"] = byYear[l.year || "未填年份"] || []).push(l));
    const ys = Object.keys(byYear).sort().reverse();
    const th = (k, label) => `<th data-s="${k}">${label}${st.sort === k ? `<span class="arrow">${st.dir === "asc" ? "▲" : "▼"}</span>` : ""}</th>`;
    $("#count").textContent = `共 ${rows.length} 篇${rows.length !== all.length ? `（全部 ${all.length}）` : ""}`;
    $("#list").innerHTML = ys.map((y) => `
      <div class="year-head">${esc(y)}<span class="n">${byYear[y].length} 篇</span></div>
      <div class="db"><div class="db-scroll"><table class="dbt responsive logt">
        <thead><tr>${th("month", "月份")}${th("title", "劇本名稱")}${th("role", "身份")}<th class="nosort">玩家姓名</th></tr></thead>
        <tbody>${byYear[y].map((l) => `<tr>
          <td class="month" data-label="月份">${mon(l) ? `${mon(l)} 月` : "—"}</td>
          <td class="title"><a href="log.html?id=${encodeURIComponent(l.id)}">${esc(l.title)}</a></td>
          <td data-label="身份">${pill(l.role === "GM" ? "GM 帶團" : l.role === "PL" ? "PL 跑團" : l.role, l.role === "GM" ? "grad" : "")}</td>
          <td data-label="玩家">${pills(uniq((l.members || []).map((m) => (m.player || "").trim()).filter((p) => p && !(l.role === "GM" && p === "夏夏"))), "soft")}</td>
        </tr>`).join("")}</tbody></table></div></div>`).join("") || '<div class="empty">沒有符合條件的紀錄</div>';
  };
  $("#list").onclick = (e) => {
    const h = e.target.closest("th[data-s]");
    if (!h) return;
    if (st.sort === h.dataset.s) st.dir = st.dir === "asc" ? "desc" : "asc";
    else { st.sort = h.dataset.s; st.dir = h.dataset.s === "month" ? "desc" : "asc"; }
    draw();
  };
  $$(".tab", main).forEach((t) => (t.onclick = () => { st.role = t.dataset.r; draw(); }));
  $("#q").oninput = (e) => { st.q = e.target.value; draw(); };
  ["sys", "year"].forEach((k) => ($("#" + k).onchange = (e) => { st[k] = e.target.value; draw(); }));
  $("#add").onclick = () => crud({
    store: "logs", all, title: "遊玩紀錄", fields: logFields(all, chars), folder: "logs", detail: "log.html", list: "logs.html",
    defaults: { role: st.role || "GM", year: String(new Date().getFullYear()), members: [{ role: "KP" }, { role: "PC" }] },
  });
  draw();
}

async function pageLog() {
  const [all, chars] = await Promise.all([Store.load("logs"), Store.load("characters")]);
  const l = all.find((x) => x.id === qs("id"));
  const { main } = await shell({ active: "logs", title: l ? l.title : "找不到紀錄", iconName: "checklist" });
  if (!l) return notFound(main, "logs.html", "遊玩紀錄");
  const charByName = (n) => chars.find((c) => norm(c.name) && (norm(c.name) === norm(n) || norm(n).startsWith(norm(c.name))));
  const src = safeUrl(l.source);

  main.innerHTML = `
    <div class="crumbs"><a href="logs.html${l.role ? "#role=" + l.role : ""}">${icon("arrowLeft")} 遊玩紀錄</a><span style="flex:1"></span>
      <button class="btn admin-only" id="edit">${icon("edit")}編輯</button></div>
    <table class="props"><tbody>
      ${propRow("身分", "mask", pill(l.role === "GM" ? "GM（帶團）" : "PL（跑團）", l.role === "GM" ? "grad" : ""))}
      ${propRow("年份", "calendar", esc([l.year, parseInt(l.month, 10) ? `${parseInt(l.month, 10)} 月` : ""].filter(Boolean).join(" 年 ")))}
      ${propRow("系統", "dice", pill(l.system))}
      ${propRow("HO", "user", esc(l.ho))}
      ${propRow("劇本來源", "link", src ? `<a href="${esc(src)}" target="_blank" rel="noopener">${esc(l.source)}</a>` : "")}
    </tbody></table>
    <div class="ext-links">
      ${extBtn(l.replay, "團錄")}${extBtn(l.review, "心得")}
    </div>
    ${l.cover ? `<figure class="cover-figure"><img src="${esc(imgSrc(l.cover))}" alt=""></figure>` : ""}
    ${(l.members || []).length ? `<h2 class="section-title">${icon("users")}車友組成</h2>
      <table class="members"><tbody>${l.members.map((m) => {
        const c = charByName(m.character);
        const cn = m.character ? (c ? `<a class="chara" href="character.html?id=${encodeURIComponent(c.id)}">${esc(m.character)}</a>` : `<span class="chara">${esc(m.character)}</span>`) : "";
        return `<tr><td class="role">${esc(m.role)}</td><td>${cn}</td><td>${esc(m.player)}</td></tr>`;
      }).join("")}</tbody></table>` : ""}
    ${(l.endings || []).map((e) => `<div class="ending"><small>ENDING</small>${esc(e)}</div>`).join("")}
    ${l.body ? `<div class="md" style="margin-top:18px">${md(l.body)}</div>` : ""}
  `;
  $$(".no-info", main).forEach((b) => (b.onclick = () => toast("無資訊")));
  $("#edit").onclick = () => crud({ store: "logs", all, item: l, title: "遊玩紀錄", fields: logFields(all, chars), folder: "logs", detail: "log.html", list: "logs.html", rerender: () => location.reload() });
}

/* ============================================================
   角色一覽表
   ============================================================ */
async function pageCharacters() {
  const { main } = await shell({ active: "characters", title: "角色一覽表", iconName: "pawn" });
  const [all, logs] = await Promise.all([Store.load("characters"), Store.load("logs")]);
  const D = { q: "", sys: "", country: "", gender: "", era: "", lost: "" };
  const st = hashState(D);
  const opt = (k) => uniq(all.map((x) => x[k])).sort();

  main.innerHTML = `
    <div class="toolbar">
      <label class="search">${icon("search")}<input type="search" id="q" placeholder="搜尋角色、職業、標籤…" value="${esc(st.q)}"></label>
      <button class="btn primary admin-only" id="add">${icon("plus")}新增角色</button>
      <div class="toolbar-row">
        <select class="select" id="sys">${options(opt("system"), st.sys, "全部版本")}</select>
        <select class="select" id="country">${options(opt("country"), st.country, "全部國家")}</select>
        <select class="select" id="gender">${options(opt("gender"), st.gender, "全部性別")}</select>
        <select class="select" id="era">${options(opt("era"), st.era, "全部年代")}</select>
        <select class="select" id="lost">
          <option value="">撕卡：不限</option>
          <option value="no" ${st.lost === "no" ? "selected" : ""}>存活</option>
          <option value="yes" ${st.lost === "yes" ? "selected" : ""}>已撕卡</option>
        </select>
      </div>
    </div>
    <p class="count" id="count"></p>
    <div class="grid four" id="list"></div>`;

  const draw = () => {
    writeHash(st, D);
    const q = norm(st.q);
    const rows = all.filter((c) =>
      (!st.sys || c.system === st.sys) && (!st.country || c.country === st.country) &&
      (!st.gender || c.gender === st.gender) && (!st.era || c.era === st.era) &&
      (!st.lost || (st.lost === "yes") === !!c.lost) &&
      (!q || norm([c.name, ...(c.jobs || []), ...(c.tags || []), ...(c.profile || []).map((p) => p.v)].join(" ")).includes(q)));
    $("#count").textContent = `共 ${rows.length} 位${rows.length !== all.length ? `（全部 ${all.length}）` : ""}`;
    $("#list").innerHTML = rows.map((c) => `
      <a class="gcard portrait${c.lost ? " lost" : ""}" href="character.html?id=${encodeURIComponent(c.id)}">
        <div class="thumb">${thumb(c.portrait || c.cover, c.name)}
          ${c.lost ? `<span class="badge-r">${pill("撕卡", "warn")}</span>` : ""}
          <span class="badge">${pill(c.system, "purple")}</span></div>
        <div class="body"><div class="name">${esc(c.name)}</div>
          <div class="meta">${esc([c.country, c.gender, (c.jobs || []).join("、")].filter(Boolean).join("・"))}</div></div>
      </a>`).join("") || '<div class="empty">沒有符合條件的角色</div>';
  };
  $("#q").oninput = (e) => { st.q = e.target.value; draw(); };
  ["sys", "country", "gender", "era", "lost"].forEach((k) => ($("#" + k).onchange = (e) => { st[k] = e.target.value; draw(); }));
  $("#add").onclick = () => {
    crud({ store: "characters", all, title: "角色", fields: charFields(all, logs), folder: "characters", detail: "character.html", list: "characters.html", defaults: { era: "現代", profile: DEFAULT_PROFILE_ROWS } });
  };
  draw();
}

async function pageCharacter() {
  const [all, logs] = await Promise.all([Store.load("characters"), Store.load("logs")]);
  const c = all.find((x) => x.id === qs("id"));
  const { main } = await shell({ active: "characters", title: c ? c.name : "找不到角色", iconName: "pawn", heroImg: c?.cover || undefined, compact: false });
  if (!c) return notFound(main, "characters.html", "角色一覽表");
  const n = norm(c.name);
  const myLogs = uniq([
    ...(c.logs || []),
    ...logs.filter((l) => (l.members || []).some((m) => norm(m.character) && (norm(m.character) === n || norm(m.character).startsWith(n)))).map((l) => l.id),
  ]).map((id) => logs.find((l) => l.id === id)).filter(Boolean)
    .sort((a, b) => String(b.year).localeCompare(String(a.year)));

  main.innerHTML = `
    <div class="crumbs"><a href="characters.html">${icon("arrowLeft")} 角色一覽表</a><span style="flex:1"></span>
      <button class="btn admin-only" id="edit">${icon("edit")}編輯</button></div>
    <table class="props"><tbody>
      ${propRow("版本", "dice", pill(c.system))}
      ${propRow("國家", "globe", pill(c.country, "purple"))}
      ${propRow("性別", "gender", pill(c.gender))}
      ${propRow("職業", "briefcase", (c.jobs || []).length ? pills(c.jobs, "purple") : "")}
      ${propRow("年代", "clock", pill(c.era))}
      ${propRow("撕卡", "skull", checkbox(c.lost))}
    </tbody></table>
    ${(c.tags || []).length ? `<div class="hashtags">${c.tags.map((t) => `<span>#${esc(t)}</span>`).join("")}</div>` : ""}
    <div class="char-grid">
      <div><h4 class="sub-head">角色形象</h4>
        ${c.portrait ? `<div class="portrait"><img src="${esc(imgSrc(c.portrait))}" alt="${esc(c.name)}"></div>` : '<div class="empty card">尚無圖片</div>'}</div>
      <div><h4 class="sub-head">基本資料</h4>
        <table class="kv"><tbody>${(c.profile || []).map((p) => `<tr><td>${esc(p.k)}</td><td>${esc(p.v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</tbody></table>
        <div class="ext-links" style="margin-top:14px">${extBtn(c.sheet, "角卡連結")}</div></div>
    </div>
    ${c.body ? `<h2 class="section-title">${icon("sparkle")}介紹</h2><div class="md">${md(c.body)}</div>` : ""}
    <h2 class="section-title">${icon("checklist")}跑團紀錄<span class="spacer"></span><span class="muted" style="font-size:.85rem;font-weight:500">${myLogs.length} 篇</span></h2>
    ${myLogs.length ? `<div class="link-list">${myLogs.map(logLink).join("")}</div>` : '<p class="muted">尚無紀錄</p>'}
  `;
  $$(".no-info", main).forEach((b) => (b.onclick = () => toast("無資訊")));
  $("#edit").onclick = () => crud({ store: "characters", all, item: c, title: "角色", fields: charFields(all, logs), folder: "characters", detail: "character.html", list: "characters.html", rerender: () => location.reload() });
}

/* ============================================================
   啟動
   ============================================================ */
const PAGES = {
  home: pageHome, scenarios: pageScenarios, scenario: pageScenario, owned: pageOwned, ownedItem: pageOwnedItem, queue: pageQueue,
  logs: pageLogs, log: pageLog, characters: pageCharacters, character: pageCharacter,
};
document.addEventListener("DOMContentLoaded", async () => {
  renderAdminFab();
  try {
    await PAGES[document.body.dataset.page]();
  } catch (e) {
    console.error(e);
    const m = $("#main") || $("#app");
    m.innerHTML = `<div class="empty">載入失敗：${esc(e.message)}<br>請重新整理頁面。</div>`;
  }
});
