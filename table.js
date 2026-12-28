/* ============================================================
   beyond×MINGLE table

   設定（ここだけ書き換える）
   SHOPS_CSV_URL: スプレッドシートの public シートを「ウェブに公開」した CSV の URL
   ============================================================ */
const CONFIG = {
  SHOPS_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzD9IC4M1iWWfDXahh74szT4TV0YpSBDjSFZbYkrqd7fwT9KOTFVeRCKUx8hZSiG0qDgOc7oZop2Bt/pub?gid=772752586&single=true&output=csv",
  PHOTO_LIST_URL: "shops/list.json", // 写真の一覧（shops/<nickname>/ に写真を入れると自動で作られる）
  // 地図を動かす部品（MapLibre）。地図を開いたときだけ読み込む。版を変えるときは integrity も変える
  MAPLIBRE: "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl",
  MAPLIBRE_JS_INTEGRITY: "sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF",
  MAPLIBRE_CSS_INTEGRITY: "sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK",
};

/* アイコンの部品（32×32）。色の円の上に、線の絵を重ねる */
const GLYPH = {
  wheat: '<path d="M16 25V8"/><path d="M16 12C12.5 12 10.5 9.5 11.5 6.8C14.2 6.8 16 9.2 16 12Z"/><path d="M16 15.5C19.5 15.5 21.5 13 20.5 10.3C17.8 10.3 16 12.7 16 15.5Z"/><path d="M16 19C12.5 19 10.5 16.5 11.5 13.8C14.2 13.8 16 16.2 16 19Z"/>',
  milk: '<path d="M13 6.5H19V10.5L21.5 14.5V24A1.5 1.5 0 0 1 20 25.5H12A1.5 1.5 0 0 1 10.5 24V14.5L13 10.5Z"/><path d="M13 9.5H19M10.5 17H21.5"/>',
  egg: '<path d="M16 7C19.8 7 22.5 13.2 22.5 17.8A6.5 6.7 0 0 1 9.5 17.8C9.5 13.2 12.2 7 16 7Z"/>',
  leaf: '<path d="M16 26V13"/><path d="M16 15C16 9.2 21.2 6 26 6C26 11.8 22.4 15 16 15Z" fill="#168F55" fill-opacity=".35"/><path d="M16 20C16 15 10.8 12 6 12C6 17.2 9.6 20 16 20Z" fill="#168F55" fill-opacity=".35"/>',
  jar: '<rect x="11" y="6" width="10" height="3.5" rx="1.5"/><path d="M9.5 13C9.5 11 11.5 9.5 16 9.5C20.5 9.5 22.5 11 22.5 13V23C22.5 25 20.5 26.5 16 26.5C11.5 26.5 9.5 25 9.5 23V13Z"/><g fill="#F26444" stroke="none"><circle cx="14" cy="16" r="1.4"/><circle cx="18.2" cy="19.5" r="1.7"/><circle cx="14.5" cy="22.2" r="1.2"/></g>',
  field: '<circle cx="21" cy="10.5" r="3" fill="#FFE03D"/><path d="M5.5 23L13 13.5L18.5 20L21.5 16.5L26.5 23H5.5Z" fill="#168F55" fill-opacity=".3"/>',
  talk: '<path d="M7 14.5C7 10.3 11 7 16 7C21 7 25 10.3 25 14.5C25 18.7 21 22 16 22C14.5 22 13 21.7 11.7 21.1L7.5 24L8.9 19.6C7.7 18.2 7 16.4 7 14.5Z" fill="#fff"/><path d="M12 13.5H20"/><path d="M12 17H17.5" stroke="#F26444"/>',
  sprout: '<path d="M16 21V12M16 15C16 11 19 9 22.5 9C22.5 13 20 15 16 15ZM16 13C16 9.5 13 7.5 9.5 7.5C9.5 11 12 13 16 13Z"/><path d="M7 21H25C24 24.5 20.5 26 16 26S8 24.5 7 21Z" fill="#C98A14" fill-opacity=".35"/>',
  kids: '<rect x="7.5" y="16.5" width="8" height="8" rx="1"/><path d="M17.5 24.5L21.5 16.5L25.5 24.5Z"/><circle cx="16" cy="10.5" r="4" fill="#FFE03D"/>',
  car: '<path d="M6.5 21.5V17L9 15.5L11 10.5H21L23 15.5L25.5 17V21.5Z"/><path d="M9 15.5H23"/><g fill="#fff"><circle cx="11" cy="21.8" r="2.3"/><circle cx="21" cy="21.8" r="2.3"/></g>',
};

/* 条件。key はシートの見出し、glyph は上の絵（2 つ以上なら並べる）、free は「不使用」の斜線を付けるもの、bg は円の色。
   当てはまるお店が 1 件もない条件は、画面に出ない */
const CONDITIONS = [
  { key: "gluten_free",           glyph: ["wheat"], free: true, bg: "#FFEC85", label: "小麦不使用の商品あり" },
  { key: "dairy_free",            glyph: ["milk"],  free: true, bg: "#CDEBFA", label: "乳製品不使用の商品あり" },
  { key: "eggs_free",             glyph: ["egg"],   free: true, bg: "#FFDFC2", label: "卵不使用の商品あり" },
  { key: "egg_milk_free",         glyph: ["egg", "milk"],   free: true, bg: "#FFDFC2", label: "卵と乳製品が不使用の商品あり" },
  { key: "egg_wheat_free",        glyph: ["egg", "wheat"],  free: true, bg: "#FFEC85", label: "卵と小麦が不使用の商品あり" },
  { key: "milk_wheat_free",       glyph: ["milk", "wheat"], free: true, bg: "#CDEBFA", label: "乳製品と小麦が不使用の商品あり" },
  { key: "egg_milk_wheat_free",   glyph: ["egg", "milk", "wheat"], free: true, bg: "#FFEC85", label: "卵と乳製品と小麦が不使用の商品あり" },
  { key: "plant_based",           glyph: ["leaf"],   bg: "#C1F7DE", label: "植物由来の商品あり" },
  { key: "ingredients_conscious", glyph: ["talk"],   bg: "#FFDDE0", label: "原材料の確認や相談ができる" },
  { key: "organic_conscious",     glyph: ["sprout"], bg: "#DDF3C8", label: "有機や無添加を意識" },
  { key: "fermented",             glyph: ["jar"],    bg: "#FFE0BD", label: "発酵食品あり" },
  { key: "eat_local_conscious",   glyph: ["field"],  bg: "#CBECFC", label: "地産地消を意識" },
  { key: "kids_space",            glyph: ["kids"],   bg: "#FFDDE0", label: "キッズスペースあり" },
  { key: "has_parking",           glyph: ["car"],    bg: "#E9E4D8", label: "駐車場あり" },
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
  let shops = [], photos = new Map();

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
  const photosOf = s => photos.get(s.id.toLowerCase()) || [];
  // ["shops/qui/1.jpg", …] をお店ごとにまとめ、名前の順（1、2、10）に並べる
  function groupPhotos(paths) {
    const m = new Map();
    paths.filter(Boolean).sort((a, b) => a.localeCompare(b, "ja", { numeric: true })).forEach(p => {
      const id = p.split("/")[1].toLowerCase();
      m.set(id, [...(m.get(id) || []), p.split("/").map(encodeURIComponent).join("/")]);
    });
    return m;
  }

  // ---------- 部品 ----------
  const icon = c => {
    const n = c.glyph.length, k = n === 1 ? 1 : n === 2 ? .66 : .5;
    const art = c.glyph.map((g, i) => {
      const x = 16 + (i - (n - 1) / 2) * (n === 2 ? 10 : 8.4);
      return `<g transform="translate(${x} 16) scale(${k}) translate(-16 -16)">${GLYPH[g]}</g>`;
    }).join("");
    return `<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="${c.bg}"/>
      <g fill="none" stroke="#121212" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${art}${c.free ? '<path d="M6.5 6.5L25.5 25.5" stroke="#F26444" stroke-width="2.6"/>' : ""}</g></svg>`;
  };
  const conds = s => CONDITIONS.filter(c => s.flags.has(c.key));
  // 店名は自動翻訳で別の言葉に変わらないようにし、ローマ字が店名に含まれないときだけ読みを添える
  function nameHtml(s) {
    const roman = s.id.replace(/_/g, " ");
    const has = s.name.toLowerCase().includes(roman.toLowerCase());
    return `<span class="notranslate" translate="no">${esc(s.name)}${has ? "" : ` <small>${esc(roman)}</small>`}</span>`;
  }
  const photoHtml = s => {
    const p = photosOf(s)[0];
    return p ? `<img src="${esc(p)}" alt="" loading="lazy">` : '<span class="nophoto"></span>';
  };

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
    $("shops").hidden = onMap; $("map-area").hidden = !onMap;
    $("state").textContent = list.length ? "" : "条件に合うお店がありません。条件を減らしてみてください。";
    const missing = list.filter(s => !s.latlng).length;
    if (onMap && missing) $("state").textContent = `${missing}件は地図の位置が未登録のため、一覧だけに表示しています。`;
    if (onMap) return renderMap();
    $("shops").innerHTML = list.map(s => `<li><a class="shop" href="?shop=${esc(s.id)}" data-shop="${esc(s.id)}">
      <span class="photo">${photoHtml(s)}${s.city ? `<span class="city">${esc(s.city)}</span>` : ""}</span>
      <span class="shop-body">
        <strong class="shop-name">${nameHtml(s)}</strong>
        ${s.text ? `<span class="excerpt">${esc(s.text)}</span>` : ""}
        <span class="tags">${conds(s).map(c => `<span class="tag">${icon(c)}${esc(c.label)}</span>`).join("")}</span>
      </span>
      <span class="shop-foot"><span>${esc(s.address)}</span><span class="more">詳しく見る</span></span></a></li>`).join("");
  }

  // ---------- 地図 ----------
  let map = null, markers = [], loading = null;
  const CLOVER = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#168F55"><circle cx="8.5" cy="8.5" r="4"/><circle cx="15.5" cy="8.5" r="4"/><circle cx="8.5" cy="15.5" r="4"/><circle cx="15.5" cy="15.5" r="4"/></g><circle cx="12" cy="12" r="2" fill="#FFE03D"/></svg>';

  function loadMapLibre() {
    const add = (tag, props) => new Promise((ok, ng) => {
      const el = Object.assign(document.createElement(tag), { crossOrigin: "anonymous", ...props, onload: ok, onerror: ng });
      document.head.append(el);
    });
    return loading ||= Promise.all([
      add("link", { rel: "stylesheet", href: CONFIG.MAPLIBRE + ".css", integrity: CONFIG.MAPLIBRE_CSS_INTEGRITY }),
      add("script", { src: CONFIG.MAPLIBRE + ".js", integrity: CONFIG.MAPLIBRE_JS_INTEGRITY }),
    ]).catch(e => { loading = null; throw e; }); // 失敗したら、次に開いたときにもう一度試す
  }
  function createMap() {
    map = new maplibregl.Map({
      container: "map", style: MAP_STYLE, center: [136.6, 36.5], zoom: 9, maxZoom: 18,
      dragRotate: false, pitchWithRotate: false, touchPitch: false,
      localIdeographFontFamily: '"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif',
      cooperativeGestures: true, // ページを上下に動かす途中で、地図が勝手に拡大縮小しないようにする
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": "Ctrl キーを押しながら動かすと、地図を拡大縮小できます",
        "CooperativeGesturesHandler.MacHelpText": "⌘ キーを押しながら動かすと、地図を拡大縮小できます",
        "CooperativeGesturesHandler.MobileHelpText": "地図は 2 本の指で動かせます",
        "NavigationControl.ZoomIn": "拡大", "NavigationControl.ZoomOut": "縮小", "Popup.Close": "閉じる",
      },
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
    map.on("zoom", showNames);
    map.on("error", e => { if (e.sourceId) $("map-state").textContent = "地図の背景を読み込めませんでした。お店の位置だけを表示しています。"; });
  }
  // 店名は、重なりにくいときだけピンの上に出す
  const showNames = () => $("map").classList.toggle("names", map.getZoom() >= (markers.length <= 10 ? 10.5 : 13));

  function marker(s) {
    const el = document.createElement("button");
    el.type = "button"; el.className = "pin"; el.setAttribute("aria-label", s.name);
    el.innerHTML = `${CLOVER}<span class="pin-name notranslate" translate="no" aria-hidden="true">${esc(s.name)}</span>`;
    const popup = new maplibregl.Popup({ offset: 24, maxWidth: "270px" }).setHTML(`<a class="pop" href="?shop=${esc(s.id)}" data-shop="${esc(s.id)}">
      ${photosOf(s)[0] ? `<img src="${esc(photosOf(s)[0])}" alt="">` : ""}
      <span class="pop-body"><strong>${nameHtml(s)}</strong><span>${esc(s.address)}</span>
      <span class="pop-icons">${conds(s).map(icon).join("")}</span><span class="more">詳しく見る</span></span></a>`);
    return new maplibregl.Marker({ element: el }).setLngLat([s.latlng[1], s.latlng[0]]).setPopup(popup).addTo(map);
  }
  async function renderMap() {
    $("map-state").textContent = map ? $("map-state").textContent : "地図を読み込んでいます…";
    try {
      await loadMapLibre();
      if (state.view !== "map") return;
      if (!map) { $("map-state").textContent = ""; createMap(); }
    } catch {
      $("map-state").textContent = "地図を読み込めませんでした。一覧からお店をご覧ください。"; return;
    }
    // 読み込みを待つ間に条件が変わることがあるので、ここで改めて絞り込む
    const on = shops.filter(s => matches(s) && s.latlng);
    markers.forEach(m => m.remove());
    markers = on.map(marker);
    map.resize();
    if (on.length) {
      const b = new maplibregl.LngLatBounds();
      on.forEach(s => b.extend([s.latlng[1], s.latlng[0]]));
      const side = Math.min(120, $("map").clientWidth * .16); // 端のお店の名前が切れないようにする
      map.fitBounds(b, { padding: { top: 90, bottom: 60, left: side, right: side }, maxZoom: 14, animate: false });
    }
    showNames();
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
        <ul class="d-conds">${conds(s).map(c => `<li class="tag">${icon(c)}${esc(c.label)}</li>`).join("")}</ul>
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
    get(CONFIG.PHOTO_LIST_URL).then(r => r.json()).then(groupPhotos).catch(() => new Map()), // 写真の一覧がなくても、お店は表示する
  ]).then(([csv, list]) => {
    photos = list;
    // 念のためページ側でも、公開可能（status が 0）で nickname の正しい行だけに絞る
    shops = parseCSV(csv).filter(r => r.status === "0" && r.name_ja && /^[\w-]+$/.test(r.nickname || "")).map(toShop);
    if (!shops.length) throw new Error("empty");
    $("conds").innerHTML = CONDITIONS.filter(c => shops.some(s => s.flags.has(c.key))).map(c =>
      `<li><button type="button" data-key="${c.key}" aria-pressed="false">${icon(c)}<span>${esc(c.label)}</span></button></li>`).join("");
    $("city").insertAdjacentHTML("beforeend", [...new Set(shops.map(s => s.city).filter(Boolean))].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join(""));
    $("views").hidden = !shops.some(s => s.latlng); // 位置の入ったお店が 1 件もないうちは、地図の切り替えを出さない
    $("tools").hidden = false;
    render(); syncDetail();
  }).catch(() => { $("state").textContent = "お店の情報を読み込めませんでした。時間をおいて、ページを再読み込みしてください。"; });
})();
