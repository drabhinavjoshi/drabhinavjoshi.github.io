/* Abhinav Joshi — portfolio behaviour (guarded; runs on home, archive, blog pages) */
(function () {
  "use strict";

  /* ---------- theme ---------- */
  var toggle = document.getElementById("themeToggle");
  function paintToggle() { if (toggle) toggle.textContent = document.body.classList.contains("dark") ? "☀" : "◐"; }
  try { if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark"); } catch (e) {}
  paintToggle();
  if (toggle) toggle.addEventListener("click", function () {
    document.body.classList.toggle("dark");
    try { localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light"); } catch (e) {}
    paintToggle();
  });

  /* ---------- year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function active(list) { return (list || []).filter(function (x) { return x && x.show !== false && x.disabled !== true; }); }
  function load(path) { return fetch(path).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function thumb(src) { return src ? '<img class="thumb" src="' + esc(src) + '" alt="" loading="lazy">' : '<span class="thumb thumb-ph" aria-hidden="true"></span>'; }
  var LABELS = { pdf: "PDF", arxiv: "arXiv", code: "Code", page: "Page", demo: "Demo", source: "Source", paper: "Paper" };
  function linkRow(links, order) {
    if (!links) return "";
    var out = order.filter(function (k) { return links[k]; }).map(function (k) {
      return '<a href="' + esc(links[k]) + '" target="_blank" rel="noopener">' + LABELS[k] + " ↗</a>";
    });
    return out.length ? '<div class="link-row">' + out.join("") + "</div>" : "";
  }
  /* ---------- tag colours (data/tag-colors.json) ---------- */
  var TAGC = {};
  var PRESETS = ["green", "blue", "purple", "amber", "red", "teal", "pink", "indigo", "gray"];
  function tagColor(name) {
    var k = String(name || "").trim().toLowerCase();
    return TAGC[k] || TAGC["_default"] || "";
  }
  function tag(name) {
    var c = tagColor(name), cls = "tag", style = "";
    if (!c) cls += " plain";
    else if (PRESETS.indexOf(c.toLowerCase()) >= 0) cls += " tc-" + c.toLowerCase();
    else if (/^(#[0-9a-f]{3,8}|rgb|hsl|oklch)/i.test(c)) style = ' style="--tc:' + esc(c) + '"';
    return '<span class="' + cls + '"' + style + ">" + esc(name) + "</span>";
  }
  function tagRow(tags) {
    return (tags && tags.length) ? '<div class="tags">' + tags.map(tag).join("") + "</div>" : "";
  }
  function foot(parts) {
    var inner = parts.filter(Boolean).join("");
    return inner ? '<div class="card-foot"><div class="card-foot-inner">' + inner + "</div></div>" : "";
  }
  function parseDate(s) {
    if (!s) return 0;
    var m = String(s).match(/(\d{1,2})[-./](\d{1,2})[-./](\d{4})/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
    var t = Date.parse(s); return isNaN(t) ? 0 : t;
  }
  function byDateDesc(a, b) { return parseDate(b.date) - parseDate(a.date); }
  function uniqueCats(list) { return list.map(function (b) { return b.category; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }); }

  /* ---------- item renderers (cards) ---------- */
  function blogCard(b) {
    var href = b.url ? esc(b.url) : "blogs.html?post=blogs/" + esc(b.file);
    var ext = b.url ? ' target="_blank" rel="noopener"' : "";
    return '<a class="card blog-card" href="' + href + '"' + ext + ">" + thumb(b.preview) +
      '<div class="card-body"><div class="card-meta">' + (b.category ? tag(b.category) : "") + "<span>" + esc(b.date) + "</span></div>" +
      "<h3>" + esc(b.title) + "</h3><p>" + esc(b.subtitle) + "</p>" +
      foot(['<span class="more">Read →</span>']) + "</div></a>";
  }
  function projCard(p) {
    return '<div class="card project-card">' + thumb(p.preview) + '<div class="card-body"><h3>' + esc(p.title) + "</h3>" +
      (p.subtitle ? '<p class="sub">' + esc(p.subtitle) + "</p>" : "") +
      (p.points && p.points.length ? "<ul>" + p.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
      foot([tagRow(p.tech), linkRow(p.links, ["demo", "source", "paper"])]) + "</div></div>";
  }
  function researchItem(p) {
    var meta = [p.authors, p.venue, p.year].filter(Boolean).map(esc).join(" · ");
    return '<div class="card research-item">' + thumb(p.preview) +
      '<div class="card-body"><h3>' + esc(p.title) + "</h3>" +
      (meta ? '<p class="card-meta2">' + meta + "</p>" : "") +
      (p.status ? '<div class="status-row">' + tag(p.status) + "</div>" : "") +
      foot([linkRow(p.links, ["pdf", "arxiv", "code", "page"]), tagRow(p.tags)]) + "</div></div>";
  }
  function honorCard(h) {
    var media = h.preview ? '<img class="honor-img" src="' + esc(h.preview) + '" alt="" loading="lazy">' : '<span class="ico">' + esc(h.icon || "✦") + "</span>";
    var sub = [h.subtitle, h.year].filter(Boolean).map(esc).join(" · ");
    var inner = media + "<div><h3>" + esc(h.title) + "</h3>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>";
    return h.link ? '<a class="card honor-card" href="' + esc(h.link) + '" target="_blank" rel="noopener">' + inner + "</a>"
                  : '<div class="card honor-card">' + inner + "</div>";
  }
  function tlCard(t) {
    return '<div class="card tl-card"><span class="tl-when">' + esc(t.meta) + "</span><h3>" + esc(t.title) + '</h3><p class="place">' + esc(t.subtitle) + "</p>" +
      (t.points && t.points.length ? "<ul>" + t.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
  }

  var LIMIT = { blogs: 6, projects: 6, research: 6 };
  function viewAll(type, total) { return '<a class="view-all" href="list.html?type=' + type + '">View all ' + total + " →</a>"; }

  function mount(el, items, fn, type, emptyMsg, archive) {
    if (!el) return;
    if (!items.length) { el.innerHTML = '<p class="empty-note">' + emptyMsg + "</p>"; return; }
    var wide = (type === "timeline") ? " card-grid--wide" : "";
    var lim = archive ? items.length : (LIMIT[type] || items.length);
    var html = '<div class="card-grid' + wide + '">' + items.slice(0, lim).map(fn).join("") + "</div>";
    if (items.length > lim) html += viewAll(type, items.length);
    el.innerHTML = html;
  }

  /* ---------- active nav on scroll (home only) ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
  if (navLinks.length && "IntersectionObserver" in window) {
    var map = {};
    navLinks.forEach(function (a) { var h = a.getAttribute("href"); if (h && h.charAt(0) === "#") map[h.slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove("active"); });
          map[en.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    ["research", "blogs", "projects", "honors", "timeline", "contact"].forEach(function (id) {
      var el = document.getElementById(id); if (el) obs.observe(el);
    });
  }

  /* ---------- reveal header name only after the hero ---------- */
  (function () {
    var head = document.querySelector(".site-head");
    var heroEl = document.getElementById("hero");
    if (!head || !heroEl) return;               /* archive/blog pages keep the name visible */
    head.classList.add("has-hero");
    var onScroll = function () {
      head.classList.toggle("scrolled", window.scrollY > heroEl.offsetHeight - 80);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- visitor counter ---------- */
  (function () {
    var vc = document.getElementById("visit-count");
    if (!vc) return;
    var base = "https://api.counterapi.dev/v1/abhinav-joshis-team/portfolio-visits";
    var counted; try { counted = sessionStorage.getItem("counted"); } catch (e) {}
    fetch(counted ? base : base + "/up", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { try { sessionStorage.setItem("counted", "1"); } catch (e) {} vc.textContent = d.count; })
      .catch(function () { var f = document.querySelector(".foot-visits"); if (f) f.style.display = "none"; });
  })();

  function render() {
  /* ================= ARCHIVE PAGE ================= */
  if (document.body.getAttribute("data-page") === "archive") {
    var type = new URLSearchParams(location.search).get("type") || "blogs";
    var cfg = {
      blogs:    { file: "blogs.json",    fn: blogCard,     title: "Blogs",    filters: true,  empty: "Posts coming soon." },
      projects: { file: "projects.json", fn: projCard,     title: "Projects", filters: false, empty: "Projects coming soon." },
      research: { file: "research.json", fn: researchItem, title: "Research", filters: false, empty: "Publications coming soon." }
    }[type] || null;
    var titleEl = document.getElementById("archive-title");
    var listEl = document.getElementById("archive-list");
    var filtEl = document.getElementById("archive-filters");
    if (!cfg) { if (titleEl) titleEl.textContent = "Not found"; return; }
    if (titleEl) titleEl.textContent = cfg.title;
    document.title = cfg.title + " | Abhinav Joshi";
    load("./data/" + cfg.file).then(function (d) {
      var items = active(d);
      if (type === "blogs") items.sort(byDateDesc);
      if (cfg.filters && filtEl) {
        var cats = ["All"].concat(uniqueCats(items));
        filtEl.innerHTML = cats.map(function (c, i) { return '<span class="filter' + (i === 0 ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</span>"; }).join("");
        filtEl.addEventListener("click", function (e) {
          var b = e.target.closest(".filter"); if (!b) return;
          filtEl.querySelectorAll(".filter").forEach(function (f) { f.classList.remove("active"); });
          b.classList.add("active");
          var c = b.dataset.cat;
          mount(listEl, c === "All" ? items : items.filter(function (x) { return x.category === c; }), cfg.fn, type, cfg.empty, true);
        });
      }
      mount(listEl, items, cfg.fn, type, cfg.empty, true);
    }).catch(function () { if (listEl) listEl.innerHTML = '<p class="empty-note">' + cfg.empty + "</p>"; });
    return;
  }

  /* ================= HOME PAGE ================= */
  var researchEl = document.getElementById("research-container");
  if (researchEl) load("./data/research.json")
    .then(function (d) { mount(researchEl, active(d), researchItem, "research", "Publications and preprints will be listed here soon.", false); })
    .catch(function () { researchEl.innerHTML = '<p class="empty-note">Publications and preprints will be listed here soon.</p>'; });

  var blogsEl = document.getElementById("blogs-container");
  if (blogsEl) load("./data/blogs.json")
    .then(function (d) { var items = active(d).sort(byDateDesc); mount(blogsEl, items, blogCard, "blogs", "Posts coming soon.", false); })
    .catch(function () { blogsEl.innerHTML = '<p class="empty-note">Posts coming soon.</p>'; });

  var projEl = document.getElementById("projects-container");
  if (projEl) load("./data/projects.json")
    .then(function (d) { mount(projEl, active(d), projCard, "projects", "Selected projects will appear here soon.", false); })
    .catch(function () { projEl.innerHTML = '<p class="empty-note">Selected projects will appear here soon.</p>'; });

  var honEl = document.getElementById("honors-container");
  if (honEl) load("./data/honors.json")
    .then(function (d) { mount(honEl, active(d), honorCard, "honors", "Honors &amp; awards will appear here soon.", true); })
    .catch(function () { honEl.innerHTML = '<p class="empty-note">Honors &amp; awards will appear here soon.</p>'; });

  var tlEl = document.getElementById("timeline-container");
  if (tlEl) load("./data/timeline.json")
    .then(function (d) { mount(tlEl, active(d), tlCard, "timeline", "Timeline entries will appear here soon.", true); })
    .catch(function () {});
  }

  /* load tag colours first, then render */
  load("./data/tag-colors.json").then(function (d) {
    Object.keys(d || {}).forEach(function (k) { if (typeof d[k] === "string") TAGC[k.trim().toLowerCase()] = d[k].trim(); });
  }).catch(function () {}).then(render);
})();
