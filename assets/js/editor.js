/* ============================================================
   editor.js — 依欄位定義產生新增/編輯表單
   ============================================================ */

const getPath = (o, k) => k.split(".").reduce((a, p) => (a == null ? undefined : a[p]), o);
function setPath(o, k, v) {
  const ps = k.split(".");
  let a = o;
  for (const p of ps.slice(0, -1)) {
    if (typeof a[p] !== "object" || a[p] === null) a[p] = {};
    a = a[p];
  }
  a[ps[ps.length - 1]] = v;
}
const splitTags = (s) => uniq(String(s || "").split(/[,，、\n]/).map((x) => x.trim().replace(/^#/, "")));

let _dl = 0;
function datalist(options) {
  if (!options || !options.length) return ["", ""];
  const id = "dl" + ++_dl;
  return [`list="${id}"`, `<datalist id="${id}">${options.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>`];
}

const FIELDS = {
  text(f, v) {
    const [attr, dl] = datalist(f.suggest);
    const node = el(`<div><input type="text" ${attr} value="${esc(v ?? "")}" placeholder="${esc(f.placeholder || "")}">${dl}</div>`);
    return { node, get: () => $("input", node).value.trim() };
  },
  select(f, v) {
    const node = el(`<select>${f.options.map((o) => {
      const [val, lab] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(val)}" ${String(val) === String(v ?? "") ? "selected" : ""}>${esc(lab)}</option>`;
    }).join("")}</select>`);
    return { node, get: () => node.value };
  },
  bool(f, v) {
    const node = el(`<label class="toggle"><input type="checkbox" ${v ? "checked" : ""}> ${esc(f.text || "是")}</label>`);
    return { node, get: () => $("input", node).checked };
  },
  tags(f, v) {
    const node = el(`<div style="display:flex;flex-direction:column;gap:6px">
      <input type="text" value="${esc((v || []).join("、"))}" placeholder="${esc(f.placeholder || "以頓號或逗號分隔")}">
      ${f.suggest && f.suggest.length ? `<div class="suggest">${f.suggest.map((s) => `<button type="button">${esc(s)}</button>`).join("")}</div>` : ""}
    </div>`);
    const inp = $("input", node);
    $$(".suggest button", node).forEach((b) => (b.onclick = () => {
      const cur = splitTags(inp.value);
      if (!cur.includes(b.textContent)) cur.push(b.textContent);
      inp.value = cur.join("、");
    }));
    return { node, get: () => splitTags(inp.value) };
  },
  textarea(f, v) {
    const node = el(`<textarea placeholder="${esc(f.placeholder || "")}"></textarea>`);
    node.value = v ?? "";
    return { node, get: () => node.value.trim() };
  },
  lines(f, v) {
    const node = el(`<textarea placeholder="${esc(f.placeholder || "一行一筆")}" style="min-height:70px"></textarea>`);
    node.value = (v || []).join("\n");
    return { node, get: () => node.value.split("\n").map((s) => s.trim()).filter(Boolean) };
  },
  md(f, v, ctx) {
    const node = el(`<div style="display:flex;flex-direction:column;gap:6px">
      <textarea class="${f.tall ? "tall" : ""}" placeholder="${esc(f.placeholder || "")}"></textarea>
      <div class="md-tools">
        <label class="btn sm">${icon("image")}插入圖片<input type="file" accept="image/*" hidden></label>
        <span class="hint">支援 **粗體**、==強調==、### 小標、- 清單、&gt; 引言、[文字](網址)、\`\`\` 區塊 \`\`\`</span>
      </div></div>`);
    const ta = $("textarea", node);
    ta.value = v ?? "";
    $("input[type=file]", node).onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      toast("圖片上傳中…");
      try {
        const p = await Store.uploadImage(file, ctx.folder);
        const pos = ta.selectionStart ?? ta.value.length;
        const ins = `\n![](${p})\n`;
        ta.value = ta.value.slice(0, pos) + ins + ta.value.slice(pos);
        toast("已插入圖片", "ok");
      } catch (err) { toast(err.message, "err"); }
      e.target.value = "";
    };
    return { node, get: () => ta.value.trim() };
  },
  image(f, v, ctx) {
    const node = el(`<div class="img-field">
      <div class="preview"></div>
      <div class="ctl">
        <input type="text" placeholder="圖片路徑或網址" value="${esc(v || "")}">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <label class="btn sm">${icon("upload")}上傳圖片<input type="file" accept="image/*" hidden></label>
          <button type="button" class="btn sm" data-clear>${icon("x")}清除</button>
        </div>
      </div></div>`);
    const inp = $("input[type=text]", node);
    const pv = $(".preview", node);
    const refresh = () => {
      const u = inp.value.trim();
      pv.innerHTML = u ? `<img src="${esc(imgSrc(u))}" alt="">` : "無圖片";
    };
    inp.oninput = refresh;
    $("[data-clear]", node).onclick = () => { inp.value = ""; refresh(); };
    $("input[type=file]", node).onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      pv.innerHTML = "上傳中…";
      try {
        inp.value = await Store.uploadImage(file, ctx.folder);
        toast("圖片已上傳", "ok");
      } catch (err) { toast(err.message, "err"); }
      refresh();
      e.target.value = "";
    };
    refresh();
    return { node, get: () => inp.value.trim() };
  },
  list(f, v) {
    const node = el(`<div class="list-field"><div class="rows"></div>
      <div><button type="button" class="btn sm" data-add>${icon("plus")}${esc(f.addLabel || "新增一列")}</button></div></div>`);
    const rows = $(".rows", node);
    rows.style.display = "grid";
    rows.style.gap = "8px";
    const addRow = (item = {}) => {
      const r = el(`<div class="list-row"><div class="cells" style="--cols:${f.fields.length}"></div>
        <div class="row-actions">
          <button type="button" class="btn icon" data-up title="上移">${icon("up")}</button>
          <button type="button" class="btn icon" data-down title="下移">${icon("down")}</button>
          <button type="button" class="btn icon danger" data-rm title="移除">${icon("x")}</button>
        </div></div>`);
      const cells = $(".cells", r);
      for (const sf of f.fields) {
        const val = item[sf.key] ?? "";
        if (sf.type === "select") {
          cells.append(el(`<select data-k="${sf.key}" title="${esc(sf.label)}">${sf.options.map((o) => {
            const [ov, ol] = Array.isArray(o) ? o : [o, o];
            return `<option value="${esc(ov)}" ${String(ov) === String(val) ? "selected" : ""}>${esc(ol)}</option>`;
          }).join("")}</select>`));
        } else {
          const [attr, dl] = datalist(sf.suggest);
          const w = el(`<div><input type="text" data-k="${sf.key}" ${attr} placeholder="${esc(sf.label)}" value="${esc(val)}">${dl}</div>`);
          cells.append(w);
        }
      }
      $("[data-rm]", r).onclick = () => r.remove();
      $("[data-up]", r).onclick = () => r.previousElementSibling && rows.insertBefore(r, r.previousElementSibling);
      $("[data-down]", r).onclick = () => r.nextElementSibling && rows.insertBefore(r.nextElementSibling, r);
      rows.append(r);
    };
    (v || []).forEach(addRow);
    $("[data-add]", node).onclick = () => addRow({});
    return {
      node,
      get: () => $$(".list-row", rows).map((r) => {
        const o = {};
        $$("[data-k]", r).forEach((i) => (o[i.dataset.k] = i.value.trim()));
        return o;
      }).filter((o) => Object.values(o).some((x) => x)),
    };
  },
  refs(f, v) {
    const sel = new Set(v || []);
    const node = el(`<div style="display:flex;flex-direction:column;gap:6px">
      <input type="text" placeholder="搜尋…">
      <div class="refs">${f.options.map((o) => `<label data-s="${esc(norm(o.label))}"><input type="checkbox" value="${esc(o.value)}" ${sel.has(o.value) ? "checked" : ""}>${esc(o.label)}</label>`).join("") || '<span class="hint">目前沒有可選項目</span>'}</div></div>`);
    $("input[type=text]", node).oninput = (e) => {
      const q = norm(e.target.value);
      $$(".refs label", node).forEach((l) => (l.style.display = !q || l.dataset.s.includes(q) ? "" : "none"));
    };
    return { node, get: () => $$(".refs input:checked", node).map((i) => i.value) };
  },
  icon(f, v) {
    return FIELDS.select({ options: ICON_CHOICES }, v);
  },
};
const FULL_TYPES = ["textarea", "md", "list", "refs", "image", "lines", "tags"];

/**
 * openForm({ title, fields, value, folder, onSave(data) => Promise<bool>, onDelete })
 */
function openForm({ title, fields, value = {}, folder = "uploads", onSave, onDelete }) {
  if (!Store.admin) { openLogin(); return; }
  const data = JSON.parse(JSON.stringify(value));
  const form = el('<div class="form"></div>');
  const getters = [];
  const ctx = { folder };
  for (const f of fields) {
    if (f.type === "group") {
      form.append(el(`<div class="form-group-title">${esc(f.label)}</div>`));
      continue;
    }
    const { node, get } = FIELDS[f.type || "text"](f, getPath(data, f.key), ctx);
    const wrap = el(`<div class="field ${f.full || FULL_TYPES.includes(f.type) ? "full" : ""}"><label>${esc(f.label)}${f.required ? " *" : ""}</label></div>`);
    wrap.append(node);
    if (f.hint) wrap.append(el(`<span class="hint">${f.hint}</span>`));
    form.append(wrap);
    getters.push([f, get]);
  }
  const m = modal({
    title,
    body: form,
    foot: `${onDelete ? `<button class="btn danger" data-del style="margin-right:auto">${icon("trash")}刪除</button>` : ""}
      <button class="btn" data-cancel>取消</button>
      <button class="btn primary" data-save>${icon("check")}儲存</button>`,
  });
  $("[data-cancel]", m.el).onclick = m.close;
  const saveBtn = $("[data-save]", m.el);
  saveBtn.onclick = async () => {
    for (const [f, get] of getters) setPath(data, f.key, get());
    const miss = getters.find(([f]) => f.required && !getPath(data, f.key));
    if (miss) return toast(`請填寫「${miss[0].label}」`, "err");
    saveBtn.disabled = true;
    saveBtn.innerHTML = "儲存中…";
    const ok = await onSave(data);
    if (ok !== false) m.close();
    else { saveBtn.disabled = false; saveBtn.innerHTML = `${icon("check")}儲存`; }
  };
  if (onDelete) {
    $("[data-del]", m.el).onclick = async () => {
      if (!(await confirmBox("確定要刪除嗎？此動作無法復原（可從 GitHub 歷史紀錄救回）。"))) return;
      const ok = await onDelete();
      if (ok !== false) m.close();
    };
  }
  setTimeout(() => $("input, textarea", form)?.focus(), 60);
  return m;
}
