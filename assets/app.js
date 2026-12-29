// Search, filter and sort for the prerendered stylist cards.
// Every stylist is already in the HTML; this only hides, shows and reorders them.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var grid = $("grid"), thinGrid = $("thin");
  if (!grid) return;

  var cards = Array.prototype.slice.call(document.querySelectorAll(".card")).map(function (el) {
    var ds = el.dataset;
    return {
      el: el,
      n: ds.name || "",
      a: ds.area || "",
      s: ds.styles ? ds.styles.split("|") : [],
      t: ds.tags ? ds.tags.split("|") : [],
      p: ds.platform || "",
      m: Number(ds.mentions) || 0,
      x: ds.thin === "1",
      hay: (ds.hay || "").toLowerCase()
    };
  });

  var st = { q: "", area: "all", sort: "m", styles: new Set(), extras: new Set() };
  var KEY = "hairdir";

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v) {
        st.area = v.area || "all";
        st.sort = v.sort || "m";
        st.styles = new Set(v.styles || []);
        st.extras = new Set(v.extras || []);
      }
    } catch (e) {}
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        area: st.area, sort: st.sort, styles: Array.from(st.styles), extras: Array.from(st.extras)
      }));
    } catch (e) {}
  }

  function match(d) {
    if (st.area !== "all" && d.a !== st.area && !(st.area === "Mobile" && d.t.indexOf("mobile") !== -1)) return false;
    var ok = true;
    st.styles.forEach(function (s) { if (d.s.indexOf(s) === -1) ok = false; });
    if (!ok) return false;
    st.extras.forEach(function (e) {
      if (e === "ig" && !(d.p === "ig" || d.p === "both")) ok = false;
      if (e === "tt" && !(d.p === "tt" || d.p === "both")) ok = false;
      if ((e === "mobile" || e === "budget") && d.t.indexOf(e) === -1 && !(e === "mobile" && d.a === "Mobile")) ok = false;
    });
    if (!ok) return false;
    if (st.q) {
      var words = st.q.split(/\s+/);
      for (var i = 0; i < words.length; i++) if (d.hay.indexOf(words[i]) === -1) return false;
    }
    return true;
  }

  var plain = function (n) { return n.replace(/^@/, ""); };
  function sorter() {
    return st.sort === "m"
      ? function (a, b) { return b.m - a.m || plain(a.n).localeCompare(plain(b.n)); }
      : function (a, b) { return plain(a.n).localeCompare(plain(b.n)); };
  }

  function place(list, container) {
    var frag = document.createDocumentFragment();
    list.forEach(function (d) { d.el.hidden = false; frag.appendChild(d.el); });
    container.appendChild(frag);
  }

  function render() {
    var s = sorter();
    var main = [], thin = [];
    cards.forEach(function (d) {
      var hit = match(d);
      d.el.hidden = !hit;
      if (hit) (d.x ? thin : main).push(d);
    });
    main.sort(s); thin.sort(s);
    place(main, grid);
    if (thinGrid) place(thin, thinGrid);

    var thinWrap = $("thinSection");
    if (thinWrap) thinWrap.hidden = thin.length === 0;
    var n = main.length + thin.length;
    $("empty").hidden = n > 0;
    $("count").textContent = n + (n === 1 ? " stylist" : " stylists");

    document.querySelectorAll("[data-s]").forEach(function (b) { b.setAttribute("aria-pressed", String(st.styles.has(b.dataset.s))); });
    document.querySelectorAll("[data-e]").forEach(function (b) { b.setAttribute("aria-pressed", String(st.extras.has(b.dataset.e))); });
    $("area").value = st.area;
    $("sort").value = st.sort;
    $("clear").hidden = !(st.q || st.area !== "all" || st.styles.size || st.extras.size);
    save();
  }

  $("q").addEventListener("input", function (e) { st.q = e.target.value.trim().toLowerCase(); render(); });
  $("area").addEventListener("change", function (e) { st.area = e.target.value; render(); });
  $("sort").addEventListener("change", function (e) { st.sort = e.target.value; render(); });
  $("styles").addEventListener("click", function (e) {
    var b = e.target.closest("[data-s]"); if (!b) return;
    var s = b.dataset.s; st.styles.has(s) ? st.styles.delete(s) : st.styles.add(s); render();
  });
  $("extras").addEventListener("click", function (e) {
    var b = e.target.closest("[data-e]"); if (!b) return;
    var s = b.dataset.e; st.extras.has(s) ? st.extras.delete(s) : st.extras.add(s); render();
  });
  $("clear").addEventListener("click", function () {
    st.q = ""; $("q").value = ""; st.area = "all"; st.styles.clear(); st.extras.clear(); render();
  });

  // If someone arrives on a shared link to one stylist, don't hide that stylist behind saved filters.
  if (location.hash && document.getElementById(location.hash.slice(1))) {
    try { localStorage.removeItem(KEY); } catch (e) {}
  } else {
    load();
  }
  render();
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 0);
  }
})();

// Fade sections and cards in as they scroll into view. Runs on every page.
(function () {
  "use strict";
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  items.forEach(function (el) { io.observe(el); });
})();
