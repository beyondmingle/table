/* ============================================================
   beyondmingle table

   設定（ここだけ書き換える）
   SHOPS_CSV_URL: スプレッドシートの public シートを「ウェブに公開」した CSV の URL
   ============================================================ */
const CONFIG = {
  SHOPS_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzD9IC4M1iWWfDXahh74szT4TV0YpSBDjSFZbYkrqd7fwT9KOTFVeRCKUx8hZSiG0qDgOc7oZop2Bt/pub?gid=772752586&single=true&output=csv",
  PHOTO_LIST_URL: "photos/list.json", // 写真の一覧（{"soya": ["1.jpg", "2.jpg"]} の形）
};

/* 条件。key はシートの見出し、mark はお皿の文字、free は「不使用」の斜線を付けるもの。
   当てはまるお店が 1 件もない条件は、画面に出ない */
const CONDITIONS = [
  { key: "gluten_free",           mark: "麦",   free: true, color: "#8a5c00", label: "小麦不使用の商品あり" },
  { key: "dairy_free",            mark: "乳",   free: true, color: "#24508f", label: "乳製品不使用の商品あり" },
  { key: "eggs_free",             mark: "卵",   free: true, color: "#b03a2a", label: "卵不使用の商品あり" },
  { key: "egg_milk_free",         mark: "卵乳", free: true, color: "#6a3f78", label: "卵と乳製品が不使用の商品あり" },
  { key: "egg_wheat_free",        mark: "卵麦", free: true, color: "#6a3f78", label: "卵と小麦が不使用の商品あり" },
  { key: "milk_wheat_free",       mark: "乳麦", free: true, color: "#6a3f78", label: "乳製品と小麦が不使用の商品あり" },
  { key: "egg_milk_wheat_free",   mark: "三",   free: true, color: "#6a3f78", label: "卵と乳製品と小麦が不使用の商品あり" },
  { key: "plant_based",           mark: "菜",   color: "#1f6b46", label: "植物由来の商品あり" },
  { key: "ingredients_conscious", mark: "相",   color: "#6a3f78", label: "原材料の確認や相談ができる" },
  { key: "organic_conscious",     mark: "有",   color: "#1f6b46", label: "有機や無添加を意識" },
  { key: "fermented",             mark: "醸",   color: "#b03a2a", label: "発酵食品あり" },
  { key: "eat_local_conscious",   mark: "地",   color: "#1f6b46", label: "地産地消を意識" },
  { key: "kids_space",            mark: "子",   color: "#24508f", label: "キッズスペースあり" },
  { key: "has_parking",           mark: "車",   color: "#24508f", label: "駐車場あり" },
];
// 組み合わせの商品があれば、それぞれの不使用の商品もあることになる
const IMPLIES = {
  egg_milk_wheat_free: ["egg_milk_free", "egg_wheat_free", "milk_wheat_free", "eggs_free", "dairy_free", "gluten_free"],
  egg_milk_free: ["eggs_free", "dairy_free"],
  egg_wheat_free: ["eggs_free", "gluten_free"],
  milk_wheat_free: ["dairy_free", "gluten_free"],
};

(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SITE_TITLE = document.title;
  const state = { on: new Set(), city: "", q: "", view: "list" };
  let shops = [], photos = {};

  // ---------- 読み込み ----------
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", inQ = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false; }
        else cell += c;
      } else if (c === '"') inQ = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    // 見出しは「gluten_free 小麦不使用…」のように説明付きなので、最初の空白までを項目名にする
    const head = (rows.shift() || []).map(h => h.trim().split(/\s/)[0]);
    return rows.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
  }

  function toShop(r) {
    const flags = new Set(CONDITIONS.map(c => c.key).filter(k => /^(1|true)$/i.test(r[k] || "")));
    [...flags].forEach(k => (IMPLIES[k] || []).forEach(x => flags.add(x)));
    const address = (r.postal_address || "").replace(/^〒?\s*\d{3}-?\d{4}\s*/, "");
    const ll = (r.lat_lng || "").split(/[,、\s]+/).map(Number);
    return {
      id: r.nickname, name: r.name_ja, address, phone: r.phone, hours: r.hours, closed: r.closed, text: r.main_text, flags,
      city: (/^(?:石川県)?(?:[^市町村]+郡)?(野々市市|.+?[市町村])/.exec(address) || [])[1] || "",
      // 緯度, 経度の順。石川県のあたりから外れた値（逆に貼ったものなど）は使わない
      latlng: ll[0] > 35 && ll[0] < 39 && ll[1] > 135 && ll[1] < 139 ? [ll[0], ll[1]] : null,
      links: (r.website || "").split(/\s+/).filter(u => /^https?:\/\//.test(u)),
    };
  }
  const photosOf = s => (Object.hasOwn(photos, s.id) ? photos[s.id] : []).map(f => `photos/${s.id}/${encodeURIComponent(f)}`);

  // ---------- 部品 ----------
  const plate = c => `<span class="plate${c.free ? " free" : ""}${c.mark.length > 1 ? " two" : ""}" style="--c:${c.color}" translate="no" aria-hidden="true">${c.mark}</span>`;
  const conds = s => CONDITIONS.filter(c => s.flags.has(c.key));
  // 店名は自動翻訳で別の言葉に変わらないようにし、ローマ字が店名に含まれないときだけ読みを添える
  function nameHtml(s) {
    const roman = s.id.replace(/_/g, " ");
    const has = s.name.toLowerCase().includes(roman.toLowerCase());
    return `<span class="notranslate" translate="no">${esc(s.name)}${has ? "" : ` <small>${esc(roman)}</small>`}</span>`;
  }
  function photoHtml(s) {
    const p = photosOf(s)[0];
    const c = conds(s)[0];
    return p ? `<img src="${esc(p)}" alt="" loading="lazy">`
      : `<span class="nophoto" style="--c:${c ? c.color : "#1f6b46"}"></span>`;
  }

  // ---------- 一覧 ----------
  function matches(s) {
    for (const k of state.on) if (!s.flags.has(k)) return false;
    if (state.city && s.city !== state.city) return false;
    return !state.q || [s.name, s.id, s.address, s.text].join(" ").toLowerCase().includes(state.q);
  }
  function render() {
    document.querySelectorAll("[data-key]").forEach(b => b.setAttribute("aria-pressed", state.on.has(b.dataset.key)));
    document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === state.view));
    const list = shops.filter(matches);
    $("count").textContent = `${list.length}件のお店`;
    $("clear").hidden = !(state.on.size || state.city || state.q);
    const onMap = state.view === "map";
    $("shops").hidden = onMap; $("map").hidden = !onMap;
    $("state").textContent = list.length ? "" : "条件に合うお店がありません。条件を減らしてみてください。";
    const missing = list.filter(s => !s.latlng).length;
    if (onMap && missing) $("state").textContent = `${missing}件は地図の位置が未登録のため、一覧だけに表示しています。`;
    if (onMap) return renderMap(list);
    $("shops").innerHTML = list.map(s => `<li><a class="shop" href="?shop=${esc(s.id)}" data-shop="${esc(s.id)}">
      <span class="photo">${photoHtml(s)}</span>
      <span class="shop-body">
        <span class="city">${esc(s.city)}</span>
        <strong class="shop-name">${nameHtml(s)}</strong>
        <span class="tags">${conds(s).map(c => `<span style="--c:${c.color}">${esc(c.label)}</span>`).join("")}</span>
      </span></a></li>`).join("");
  }

  // ---------- 地図 ----------
  let map = null, layer = null;
  function renderMap(list) {
    if (!window.L) { $("state").textContent = "地図を読み込めませんでした。"; return; }
    if (!map) {
      map = L.map("map", { scrollWheelZoom: false });
      L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル</a>',
      }).addTo(map);
      map.on("click", () => map.scrollWheelZoom.enable()); // 地図を一度押したら、ホイールで拡大縮小できる
    }
    if (layer) layer.remove();
    const icon = L.divIcon({ className: "pin", iconSize: [26, 26], popupAnchor: [0, -12] });
    const on = list.filter(s => s.latlng);
    layer = L.layerGroup(on.map(s => L.marker(s.latlng, { icon, title: s.name, alt: s.name })
      .bindPopup(`<a href="?shop=${esc(s.id)}" data-shop="${esc(s.id)}">${nameHtml(s)}</a><br>${esc(s.address)}`))).addTo(map);
    map.invalidateSize();
    if (on.length) map.fitBounds(on.map(s => s.latlng), { padding: [40, 40], maxZoom: 15 });
    else map.setView([36.5, 136.6], 10);
  }

  // ---------- お店の詳細（?shop=soya で直接開ける） ----------
  const dlg = $("detail");
  let pushed = false; // このページの中で開いたか（閉じるときに「戻る」でよいか）
  function syncDetail() {
    const s = shops.find(x => x.id === new URLSearchParams(location.search).get("shop"));
    document.title = s ? `${s.name} | ${SITE_TITLE}` : SITE_TITLE;
    if (!s) { if (dlg.open) dlg.close(); return; }
    const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : "";
    const q = encodeURIComponent(s.latlng ? s.latlng.join(",") : `${s.address} ${s.name}`);
    const pics = photosOf(s);
    dlg.innerHTML = `
      <button class="close" type="button" data-close>閉じる</button>
      ${pics.length ? `<div class="pics">${pics.map((p, i) => `<img src="${esc(p)}" alt="${esc(s.name)}の写真 ${i + 1}">`).join("")}</div>` : ""}
      <div class="d-body">
        <p class="city">${esc(s.city)}</p>
        <h2 id="d-name">${nameHtml(s)}</h2>
        ${s.text ? `<p class="d-text">${esc(s.text)}</p>` : ""}
        <ul class="d-conds">${conds(s).map(c => `<li>${plate(c)}<span>${esc(c.label)}</span></li>`).join("")}</ul>
        <p class="notice">書かれていない項目は「対応なし」ではなく「未確認」です。食物アレルギーのある方は、必ず来店前にお店へ直接お確かめください。</p>
        <dl>
          ${row("営業時間", esc(s.hours))}
          ${row("定休日", esc(s.closed))}
          ${row("電話", s.phone && `<a href="tel:${esc(s.phone.replace(/[^\d+]/g, ""))}">${esc(s.phone)}</a>`)}
          ${row("住所", esc(s.address))}
          ${row("リンク", s.links.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${/\/\/(www\.)?instagram\.com\//.test(u) ? "Instagram" : "ホームページ"}</a>`).join("　"))}
        </dl>
        <iframe title="${esc(s.name)}の地図" loading="lazy" src="https://maps.google.com/maps?q=${q}&z=15&output=embed"></iframe>
        <p class="acts">
          <a class="btn" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">Google マップで開く</a>
          <button class="btn line" type="button" data-copy>このお店のリンクをコピー</button>
        </p>
      </div>`;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  function closeDetail() {
    if (pushed) { pushed = false; history.back(); return; }
    history.replaceState(null, "", location.pathname); syncDetail();
  }
  dlg.addEventListener("cancel", e => { e.preventDefault(); closeDetail(); });
  dlg.addEventListener("click", async e => {
    if (e.target === dlg || e.target.closest("[data-close]")) return closeDetail();
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    try { await navigator.clipboard.writeText(location.href); b.textContent = "コピーしました"; }
    catch { b.textContent = "コピーできませんでした"; }
  });
  addEventListener("popstate", () => { pushed = false; syncDetail(); });

  // ---------- 操作 ----------
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-shop]");
    if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault(); history.pushState(null, "", a.getAttribute("href")); pushed = true; syncDetail(); return;
    }
    const k = e.target.closest("[data-key]")?.dataset.key;
    if (k) { state.on.has(k) ? state.on.delete(k) : state.on.add(k); render(); }
    const v = e.target.closest("[data-view]")?.dataset.view;
    if (v) { state.view = v; render(); }
  });
  $("city").addEventListener("change", e => { state.city = e.target.value; render(); });
  $("q").addEventListener("input", e => { state.q = e.target.value.trim().toLowerCase(); render(); });
  $("clear").addEventListener("click", () => {
    state.on.clear(); state.city = state.q = $("city").value = $("q").value = ""; render();
  });

  // ---------- はじめに ----------
  const get = async url => { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r; };
  Promise.all([
    get(CONFIG.SHOPS_CSV_URL).then(r => r.text()),
    get(CONFIG.PHOTO_LIST_URL).then(r => r.json()).catch(() => ({})), // 写真の一覧がなくても、お店は表示する
  ]).then(([csv, list]) => {
    photos = list;
    // 念のためページ側でも、公開可能（status が 0）で nickname の正しい行だけに絞る
    shops = parseCSV(csv).filter(r => r.status === "0" && r.name_ja && /^[\w-]+$/.test(r.nickname || "")).map(toShop);
    if (!shops.length) throw new Error("empty");
    $("plates").innerHTML = CONDITIONS.filter(c => shops.some(s => s.flags.has(c.key))).map(c =>
      `<li><button type="button" data-key="${c.key}" aria-pressed="false">${plate(c)}<span>${esc(c.label)}</span></button></li>`).join("");
    $("city").insertAdjacentHTML("beforeend", [...new Set(shops.map(s => s.city).filter(Boolean))].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join(""));
    $("views").hidden = !shops.some(s => s.latlng); // 位置の入ったお店が 1 件もないうちは、地図の切り替えを出さない
    $("tools").hidden = false;
    render(); syncDetail();
  }).catch(() => { $("state").textContent = "お店の情報を読み込めませんでした。時間をおいて、ページを再読み込みしてください。"; });
})();
