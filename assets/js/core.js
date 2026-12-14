/* ============================================================
   core.js — config, helpers, markdown, data store, page shell
   ============================================================ */

/** 若倉庫改名或換帳號，只要改這裡 */
const CONFIG = {
  owner: "tina2063919",
  repo: "TRPG-Personal-Website",
  branch: "main",
};

/* ---------------- icons (24x24 stroke) ---------------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h14"/><path d="M8 7h8M8 11h6"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  checklist: '<path d="m3 6 2 2 3-3M3 13l2 2 3-3M3 20l2 2 3-3"/><path d="M11 6h10M11 13h10M11 20h10"/>',
  pawn: '<circle cx="12" cy="6" r="3"/><path d="M9.8 9.2 8.5 15h7l-1.3-5.8"/><path d="M7 15h10l1.5 5h-13z"/>',
  cursor: '<path d="m4 4 7 17 2.5-7.5L21 11z"/>',
  alien: '<path d="M12 3c-4.4 0-8 3-8 7.5C4 15 8.5 21 12 21s8-6 8-10.5C20 6 16.4 3 12 3z"/><path d="M7.5 11c1.8 0 3.2 1 3.2 2.6-1.8 0-3.2-1-3.2-2.6zM16.5 11c-1.8 0-3.2 1-3.2 2.6 1.8 0 3.2-1 3.2-2.6z"/>',
  ghost: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.3-2-2.4 2-2.3-2-2.3 2-2.4-2z"/><circle cx="9.5" cy="10.5" r=".6"/><circle cx="14.5" cy="10.5" r=".6"/>',
  sword: '<path d="M20 4 9.5 14.5M20 4h-4.5M20 4v4.5"/><path d="m6.5 12.5 5 5M4 20l4-4"/>',
  theatre: '<path d="M3 4h9v6a4.5 4.5 0 0 1-9 0z"/><path d="M12 9h9v6a4.5 4.5 0 0 1-9 0V9"/><path d="M6 8h.01M9 8h.01M15 13h.01M18 13h.01"/>',
  triangle: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/>',
  dress: '<path d="M9 2.5v3L6.5 11 4 21h16l-2.5-10L15 5.5v-3"/><path d="M9 5.5h6"/>',
  bomb: '<circle cx="10.5" cy="13.5" r="7"/><path d="m15.5 8.5 2-2M18.5 2.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  skull: '<path d="M12 3a8 8 0 0 0-8 8c0 3 1.6 5 4 6v3h8v-3c2.4-1 4-3 4-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/><path d="M12 20v-2"/>',
  gender: '<circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5"/>',
  mask: '<path d="M3 7c3-2 15-2 18 0 0 7-4 11-9 11S3 14 3 7z"/><path d="M8 10.5h2M14 10.5h2"/>',
  heart: '<path d="M12 20s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.3-8 11-8 11z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M5 20h14"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  translate: '<path d="M4 5h8M8 3v2M5.5 5c.8 3 3 5.5 6 7M10.5 5c-.8 3.5-3 6.5-6.5 8"/><path d="m13 21 4-10 4 10M14.5 17.5h5"/>',
};
const ICON_CHOICES = ["alien", "ghost", "sword", "theatre", "triangle", "dice", "book", "mask", "heart", "star", "sparkle", "skull", "dress", "bomb", "link", "globe", "chat", "user"];

function icon(name, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.sparkle}</svg>`;
}

/* ---------------- tiny helpers ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const qs = (k) => new URLSearchParams(location.search).get(k);
const norm = (s) => String(s || "").replace(/[\s　·・.,，、『』「」【】!！?？~～*＊]/g, "").toLowerCase();
const uniq = (arr) => [...new Set(arr.filter((x) => x !== undefined && x !== null && String(x).trim() !== ""))];

// 把 GitHub API 的錯誤轉成看得懂的中文
function ghError(status, j, fallback) {
  const msg = (j && j.message) || "";
  if (status === 403 && /not accessible by (personal access|integration)/i.test(msg))
    return "權杖沒有寫入權限：請到 GitHub 把這個權杖的 Repository permissions → Contents 改成「Read and write」，並確認 Repository access 有包含 TRPG-Personal-Website";
  if (status === 401) return "GitHub 權杖已失效，請重新登入";
  return msg || `${fallback} (${status})`;
}

function safeUrl(u) {
  u = String(u || "").trim();
  if (!u) return "";
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ""; // 擋掉 javascript: 等
  return u;
}
function imgSrc(path) {
  return Store.localImages[path] || safeUrl(path);
}
function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/* ---------------- markdown（輕量） ----------------
   支援：### 標題、**粗體**、==強調色==、`程式碼`、[文字](網址)、
   ![](圖片)、- 清單、> 引言、``` 區塊 ```、--- 分隔線
--------------------------------------------------- */
function inlineMd(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/==([^=]+)==/g, "<mark>$1</mark>");
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => {
    const su = safeUrl(u.replace(/&amp;/g, "&"));
    if (!su) return a;
    const ext = /^https?:/i.test(su);
    return `<a href="${esc(su)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${a}</a>`;
  });
  return t;
}
function md(src) {
  if (!src) return "";
  const lines = String(src).replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  const para = [];
  const flush = () => {
    if (para.length) out.push("<p>" + para.map(inlineMd).join("<br>") + "</p>");
    para.length = 0;
  };
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    let m;
    if (/^```/.test(l)) {
      flush();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push("<pre><code>" + esc(buf.join("\n")) + "</code></pre>");
      continue;
    }
    if (!l.trim()) { flush(); i++; continue; }
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
      flush();
      const lv = m[1].length === 4 ? 4 : 3;
      out.push(`<h${lv}>${inlineMd(m[2])}</h${lv}>`);
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { flush(); out.push("<hr>"); i++; continue; }
    if (/^>\s?/.test(l)) {
      flush();
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      out.push("<blockquote>" + buf.map(inlineMd).join("<br>") + "</blockquote>");
      continue;
    }
    if (/^[-*]\s+/.test(l)) {
      flush();
      const buf = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) buf.push(lines[i++].replace(/^[-*]\s+/, ""));
      out.push("<ul>" + buf.map((x) => "<li>" + inlineMd(x) + "</li>").join("") + "</ul>");
      continue;
    }
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) {
      flush();
      const u = safeUrl(m[2]);
      if (u) out.push(`<img src="${esc(imgSrc(u))}" alt="${esc(m[1])}" loading="lazy">`);
      i++;
      continue;
    }
    para.push(l);
    i++;
  }
  flush();
  return out.join("");
}

/* ---------------- base64 (UTF-8 safe) ---------------- */
function b64encodeBytes(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
const b64encode = (str) => b64encodeBytes(new TextEncoder().encode(str));
function b64decode(b64) {
  const bin = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/* ---------------- default data ---------------- */
const DEFAULTS = {
  profile: () => ({ siteTitle: "TRPG 紀錄", names: "", greeting: "", intro: "", systems: [], links: [], contacts: [] }),
  scenarios: () => [],
  logs: () => [],
  characters: () => [],
  owned: () => [],
  queue: () => ({ legend: "", gm: [], pl: [], wishNote: "", wish: [] }),
};

/* ---------------- data store ----------------
   訪客：讀取網站上的 data/*.json
   管理模式：透過 GitHub API 讀寫（即時、免等部署）
--------------------------------------------- */
/* 只有登入（管理模式）才讀取的資料：訪客不會去抓這些檔案 */
const PRIVATE_DATA = ["owned"];

const Store = {
  token: localStorage.getItem("gh_token") || "",
  cache: {},
  shas: {},
  localImages: {},

  get admin() { return !!this.token; },

  api(path, opt = {}) {
    return fetch(`https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/${path}`, {
      ...opt,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(opt.headers || {}),
      },
      cache: "no-store",
    });
  },

  load(name) {
    if (this.cache[name]) return this.cache[name];
    this.cache[name] = (async () => {
      if (!this.admin && PRIVATE_DATA.includes(name)) return DEFAULTS[name]();
      if (this.admin) {
        try {
          const r = await this.api(`contents/data/${name}.json?ref=${CONFIG.branch}`);
          if (r.status === 404) return DEFAULTS[name]();
          if (r.status === 401) { toast("GitHub 權杖已失效，請重新登入", "err"); throw new Error("401"); }
          if (r.ok) {
            const j = await r.json();
            this.shas[name] = j.sha;
            return JSON.parse(b64decode(j.content));
          }
        } catch (e) { console.warn("API 讀取失敗，改讀網站檔案", e); }
      }
      const r = await fetch(`data/${name}.json`, { cache: "no-cache" });
      return r.ok ? r.json() : DEFAULTS[name]();
    })();
    return this.cache[name];
  },

  async save(name, data, message) {
    if (!this.admin) throw new Error("尚未登入管理模式");
    const body = {
      message: message || `更新 ${name}`,
      content: b64encode(JSON.stringify(data, null, 1) + "\n"),
      branch: CONFIG.branch,
    };
    if (this.shas[name]) body.sha = this.shas[name];
    const r = await this.api(`contents/data/${name}.json`, { method: "PUT", body: JSON.stringify(body) });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      if (r.status === 409) throw new Error("檔案已在別處被修改，請重新整理頁面後再試");
      throw new Error(ghError(r.status, j, "儲存失敗"));
    }
    const j = await r.json();
    this.shas[name] = j.content.sha;
    this.cache[name] = Promise.resolve(data);
    return data;
  },

  async uploadImage(file, folder = "uploads") {
    if (!this.admin) throw new Error("尚未登入管理模式");
    const blob = await compressImage(file);
    const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/gif" ? "gif" : blob.type === "image/png" ? "png" : "jpg";
    const path = `images/${folder}/${uid()}.${ext}`;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const r = await this.api(`contents/${path}`, {
      method: "PUT",
      body: JSON.stringify({ message: `上傳圖片 ${path}`, content: b64encodeBytes(bytes), branch: CONFIG.branch }),
    });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      throw new Error(ghError(r.status, j, "上傳失敗"));
    }
    this.localImages[path] = URL.createObjectURL(blob);
    return path;
  },
};

async function compressImage(file, maxW = 1600) {
  if (file.type === "image/gif") return file; // 保留動圖
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxW / bmp.width);
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    let blob = await new Promise((res) => c.toBlob(res, "image/webp", 0.85));
    if (!blob || blob.type !== "image/webp") blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.88));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/* ---------------- toast / lightbox / modal ---------------- */
function toast(msg, type = "") {
  let wrap = $(".toast-wrap");
  if (!wrap) document.body.append((wrap = el('<div class="toast-wrap"></div>')));
  const t = el(`<div class="toast ${type}">${esc(msg)}</div>`);
  wrap.append(t);
  setTimeout(() => t.remove(), type === "err" ? 6000 : 3200);
}

document.addEventListener("click", (e) => {
  const img = e.target.closest(".md img, .cover-figure img, .portrait img, .namecard img");
  if (!img || img.closest(".gcard")) return;
  const lb = el(`<div class="lightbox"><img src="${esc(img.currentSrc || img.src)}" alt=""></div>`);
  lb.onclick = () => lb.remove();
  document.body.append(lb);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $(".lightbox")?.remove();
});

function modal({ title, body, foot = "", small = false }) {
  const back = el(`<div class="modal-back"><div class="modal ${small ? "small" : ""}" role="dialog" aria-modal="true">
    <div class="modal-head"><h2>${esc(title)}</h2><button class="btn icon" data-close title="關閉">${icon("x")}</button></div>
    <div class="modal-body"></div><div class="modal-foot">${foot}</div></div></div>`);
  const bodyEl = $(".modal-body", back);
  if (typeof body === "string") bodyEl.innerHTML = body;
  else if (body) bodyEl.append(body);
  const close = () => { back.remove(); document.body.style.overflow = ""; };
  $("[data-close]", back).onclick = close;
  back.addEventListener("mousedown", (e) => { if (e.target === back) back.dataset.down = 1; });
  back.addEventListener("mouseup", (e) => { if (e.target === back && back.dataset.down) close(); delete back.dataset.down; });
  document.body.append(back);
  document.body.style.overflow = "hidden";
  return { el: back, body: bodyEl, close };
}

function confirmBox(text, okHtml = `${icon("trash")}確定刪除`, okCls = "danger") {
  return new Promise((res) => {
    const m = modal({
      title: "確認",
      small: true,
      body: `<p>${esc(text)}</p>`,
      foot: `<button class="btn" data-no>取消</button><button class="btn ${okCls}" data-yes>${okHtml}</button>`,
    });
    $("[data-no]", m.el).onclick = () => { m.close(); res(false); };
    $("[data-yes]", m.el).onclick = () => { m.close(); res(true); };
  });
}

/* ---------------- admin login ---------------- */
function openLogin() {
  const m = modal({
    title: "管理模式登入",
    small: true,
    body: `
      <div class="form" style="grid-template-columns:1fr">
        <div class="field full">
          <label>GitHub 權杖（Personal access token）</label>
          <input type="password" id="tk" placeholder="github_pat_..." autocomplete="off">
          <span class="hint">權杖只會存在這台裝置的瀏覽器中，用來把你新增/修改的內容直接存回
          <b>${esc(CONFIG.owner)}/${esc(CONFIG.repo)}</b>。<br>
          建立方式：<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → Fine-grained token</a>，
          Repository access 選這個倉庫，Permissions → <b>Contents：Read and write</b>。</span>
        </div>
      </div>`,
    foot: `<button class="btn" data-close2>取消</button><button class="btn primary" id="tk-go">${icon("key")}登入</button>`,
  });
  $("[data-close2]", m.el).onclick = m.close;
  const go = async () => {
    const tk = $("#tk", m.el).value.trim();
    if (!tk) return;
    $("#tk-go", m.el).disabled = true;
    try {
      const r = await fetch(`https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}`, {
        headers: { Authorization: `Bearer ${tk}`, Accept: "application/vnd.github+json" },
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || r.status);
      if (j.permissions && !j.permissions.push) throw new Error("這個權杖沒有寫入權限");
      localStorage.setItem("gh_token", tk);
      toast("登入成功", "ok");
      setTimeout(() => location.reload(), 400);
    } catch (e) {
      toast("登入失敗：" + e.message, "err");
      $("#tk-go", m.el).disabled = false;
    }
  };
  $("#tk-go", m.el).onclick = go;
  $("#tk", m.el).onkeydown = (e) => e.key === "Enter" && go();
  setTimeout(() => $("#tk", m.el).focus(), 50);
}
function logout() {
  localStorage.removeItem("gh_token");
  location.reload();
}

function renderAdminFab() {
  const want = Store.admin || /admin/.test(location.hash) || qs("admin") !== null;
  if (!want) return;
  const fab = el('<div class="admin-fab"></div>');
  if (Store.admin) {
    fab.innerHTML = `<span class="admin-badge">${icon("edit")} 管理模式</span><button class="btn" title="登出">${icon("logout")}登出</button>`;
    $("button", fab).onclick = logout;
    document.body.classList.add("admin");
  } else {
    fab.innerHTML = `<button class="btn primary">${icon("key")}管理登入</button>`;
    $("button", fab).onclick = openLogin;
  }
  document.body.append(fab);
}

/* ---------------- page shell ---------------- */
const NAV = [
  { page: "home", href: "index.html", label: "首頁", icon: "home" },
  { page: "scenarios", href: "scenarios.html", label: "可開團本", icon: "book" },
  { page: "owned", href: "owned.html", label: "持有劇本", icon: "box", adminOnly: true },
  { page: "queue", href: "queue.html", label: "待跑清單", icon: "list" },
  { page: "logs", href: "logs.html", label: "遊玩紀錄", icon: "checklist" },
  { page: "characters", href: "characters.html", label: "角色一覽表", icon: "pawn" },
];

function contactHtml(c) {
  const ic = c.icon ? `<img src="${esc(imgSrc(c.icon))}" alt="">` : icon("chat");
  const inner = `${ic}<span>${esc(c.label)}</span>`;
  const u = safeUrl(c.url);
  return u ? `<a class="contact-item" href="${esc(u)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="contact-item">${inner}</div>`;
}

async function shell({ active, title, iconName, iconImg, heroImg, compact = true, sub = "" }) {
  const profile = await Store.load("profile");
  const site = profile.siteTitle || "TRPG 紀錄";
  document.title = active === "home" ? site : `${title}｜${site}`;
  const hero = heroImg || profile.cover;
  const app = $("#app");
  app.innerHTML = `
    <header class="hero ${compact ? "compact" : ""}">
      ${hero ? `<img class="hero-img" src="${esc(imgSrc(hero))}" alt="">` : '<div class="hero-pattern"></div>'}
    </header>
    <div class="page-head">
      <div class="page-icon">${iconImg ? `<img src="${esc(imgSrc(iconImg))}" alt="">` : icon(iconName || "sparkle")}</div>
      <h1 class="page-title">${esc(title)}</h1>
      ${sub ? `<p class="page-sub">${sub}</p>` : ""}
    </div>
    <div class="layout">
      <aside class="sidebar">
        <nav class="nav-card">
          ${NAV.filter((n) => !n.adminOnly || Store.admin).map((n, i) => `${i === 1 ? "<hr>" : ""}<a href="${n.href}" class="${n.page === active ? "active" : ""}">${icon(n.icon)}<span>${n.label}</span></a>`).join("")}
        </nav>
        ${(profile.contacts || []).length ? `<div class="contact-card ${active === "home" ? "show-mobile" : ""}">
          <h3>${icon("cursor")}聯絡我</h3>
          ${(profile.contacts || []).map(contactHtml).join("")}
        </div>` : ""}
      </aside>
      <main id="main"><div class="loading">載入中…</div></main>
    </div>
    <footer class="site-foot">© ${new Date().getFullYear()} ${esc(site)}</footer>`;
  const fav = $('link[rel="icon"]');
  if (profile.icon && fav) fav.href = imgSrc(profile.icon);
  return { main: $("#main"), profile };
}

function notFound(main, back, label) {
  main.innerHTML = `<div class="empty">找不到這筆資料。<br><a href="${back}">← 回到${esc(label)}</a></div>`;
}

/* 共用：儲存並提示 */
async function saveWithToast(name, data, msg) {
  try {
    await Store.save(name, data, msg);
    toast("已儲存！網站約 1–2 分鐘後同步更新", "ok");
    return true;
  } catch (e) {
    toast(e.message, "err");
    return false;
  }
}
