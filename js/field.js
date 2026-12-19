/* Ambient linked-dot field, scoped to the hero (Direction A, subtle) */
(function () {
  var cv = document.getElementById("hero-field");
  var host = document.getElementById("hero");
  if (!cv || !host) return;
  var ctx = cv.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var parts = [], raf = null, dotRGB = "30,28,24", dotA = 0.16, lineA = 0.11;
  var LINK = 130, SPEED = 0.18;

  function readColors() {
    var cs = getComputedStyle(document.body);
    dotRGB = (cs.getPropertyValue("--dot") || "30,28,24").trim();
    dotA = parseFloat(cs.getPropertyValue("--field-dot")) || 0.16;
    lineA = parseFloat(cs.getPropertyValue("--field-line")) || 0.11;
  }
  function build() {
    var n = Math.max(16, Math.min(90, Math.round((W * H) / 17000)));
    parts = [];
    for (var i = 0; i < n; i++) parts.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() * 2 - 1) * SPEED, vy: (Math.random() * 2 - 1) * SPEED,
      r: 0.8 + Math.random() * 1.0
    });
  }
  function resize() {
    var r = host.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }
  function step() {
    ctx.clearRect(0, 0, W, H);
    var i, j, a, b;
    for (i = 0; i < parts.length; i++) { a = parts[i];
      if (!reduce) { a.x += a.vx; a.y += a.vy;
        if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20; } }
    for (i = 0; i < parts.length; i++) for (j = i + 1; j < parts.length; j++) {
      a = parts[i]; b = parts[j];
      var dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
      if (d < LINK) { var t = 1 - d / LINK;
        ctx.strokeStyle = "rgba(" + dotRGB + "," + (lineA * t).toFixed(3) + ")";
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (i = 0; i < parts.length; i++) { a = parts[i];
      ctx.fillStyle = "rgba(" + dotRGB + "," + dotA.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill(); }
    if (!reduce) raf = requestAnimationFrame(step);
  }
  function run() { if (raf) cancelAnimationFrame(raf); readColors(); if (reduce) step(); else raf = requestAnimationFrame(step); }
  var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(resize, 150); });
  new MutationObserver(readColors).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    else if (!reduce && !raf) raf = requestAnimationFrame(step);
  });
  resize(); run();
})();
