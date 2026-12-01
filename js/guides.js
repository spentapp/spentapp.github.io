/* SPENT guide pages: reading progress, contents highlight, gentle reveals, hero headline words. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) root.classList.add("g-js");

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }

  ready(function () {
    // Header behaviour shared with the rest of the site.
    var scrolled = false;
    function onScrollHeader() { var v = scrollY > 60; if (v !== scrolled) { scrolled = v; root.classList.toggle("scrolled", v); } }

    // Reading progress.
    var bar = document.createElement("div"); bar.className = "g-road"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
    document.body.appendChild(bar);
    var skater = null;
    if (!reduce) { skater = document.createElement("img"); skater.className = "g-skater idle"; skater.src = "/assets/r-skater.png"; skater.alt = ""; skater.setAttribute("aria-hidden", "true"); document.body.appendChild(skater); }
    var rtl = root.dir === "rtl";
    var heroEl = document.querySelector(".g-hero");
    var shots = [].slice.call(document.querySelectorAll(".guide-shot img"));
    var res = [];
    var articles = [].slice.call(document.querySelectorAll(".g-article"));
    var article = articles[0];
    function pickArticle() { for (var i = 0; i < articles.length; i++) if (articles[i].offsetParent !== null) return articles[i]; return articles[0]; }
    var ticking = false;
    function frame() {
      ticking = false;
      onScrollHeader();
      article = pickArticle();
      if (bar && article) {
        var r = article.getBoundingClientRect();
        var total = r.height - innerHeight * 0.6;
        var p = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
        bar.style.setProperty("--p", p.toFixed(4));
        if (skater) {
          var x = p * (innerWidth - 84);
          skater.style.setProperty("--sx", (rtl ? -x : x).toFixed(1) + "px");
          skater.classList.toggle("idle", scrollY < 120);
        }
      }
      if (heroEl && !reduce) {
        var hr = heroEl.getBoundingClientRect();
        heroEl.style.setProperty("--hs", Math.min(1, Math.max(0, -hr.top / (hr.height || 1))).toFixed(3));
      }
      if (!reduce) {
        shots.forEach(function (img) {
          var r = img.parentNode.getBoundingClientRect();
          var d = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          img.style.setProperty("--ps", (Math.max(-1, Math.min(1, d)) * 40).toFixed(1) + "px");
        });
        res.forEach(function (el) {
          var r = el.parentNode.getBoundingClientRect();
          el.style.setProperty("--rp", ((r.top - innerHeight / 2) * -0.08).toFixed(1));
        });
      }
    }
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    addEventListener("resize", frame);
    document.addEventListener("g:relayout", function () { requestAnimationFrame(frame); });
    frame();

    // Headline words rise one after another.
    var h1 = document.querySelector(".g-hero h1");
    if (h1 && !reduce && h1.children.length === 0) {
      var words = h1.textContent.trim().split(/\s+/);
      h1.setAttribute("aria-label", h1.textContent.trim());
      h1.innerHTML = words.map(function (w, i) {
        var safe = w.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        return '<span class="w" aria-hidden="true" style="--i:' + i + '">' + safe + "</span>";
      }).join(" ");
      h1.classList.add("split");
    }

    // Contents: mark the section being read.
    var links = [].slice.call(document.querySelectorAll(".g-toc a"));
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    if ("IntersectionObserver" in window && links.length) {
      var visible = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
        var current = null;
        for (var i = 0; i < links.length; i++) {
          var id = links[i].getAttribute("href").slice(1);
          if (visible[id]) { current = id; break; }
        }
        if (current) links.forEach(function (a) { a.classList.toggle("on", a === byId[current]); });
      }, { rootMargin: "-90px 0px -55% 0px" });
      Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }
    // On phones the contents start folded.
    var narrow = matchMedia("(max-width:980px)");
    var tocs = [].slice.call(document.querySelectorAll(".g-toc details"));
    function foldTocs() { if (narrow.matches) tocs.forEach(function (d) { d.removeAttribute("open"); }); }
    foldTocs();
    links.forEach(function (a) { a.addEventListener("click", foldTocs); });

    // Section headings rise word by word; items inside a section follow one another.
    if (articles.length && !reduce) articles.forEach(function (article) {
      [].slice.call(article.querySelectorAll("h2")).forEach(function (h) {
        if (h.children.length) return;
        var text = h.textContent.trim();
        h.setAttribute("aria-label", text);
        h.innerHTML = text.split(/\s+/).map(function (w, i) {
          return '<span class="w" aria-hidden="true" style="--i:' + i + '">' + w.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>";
        }).join(" ");
      });
      [].slice.call(article.children).forEach(function (sec) {
        var k = 0;
        [].slice.call(sec.querySelectorAll(":scope>p, li, tbody tr, .g-q, video")).forEach(function (el) { el.style.setProperty("--k", Math.min(k++, 8)); });
      });
      // A resident of the city for every other section (wide screens only, decorative).
      var people = ["r-dog", "r-balloon", "r-musician", "r-artist"];
      var n = 0;
      [].slice.call(article.querySelectorAll(":scope>section")).forEach(function (sec, i) {
        if (i % 2 !== 1 || sec.classList.contains("g-sources") || sec.classList.contains("guide-author") || sec.classList.contains("g-related")) return;
        var img = document.createElement("img");
        img.className = "g-res"; img.alt = ""; img.setAttribute("aria-hidden", "true"); img.loading = "lazy";
        img.src = "/assets/" + people[n++ % people.length] + ".png";
        sec.appendChild(img); res.push(img);
      });
    });

    // Sections appear as they come into view.
    if (root.classList.contains("g-js") && articles.length) {
      var rv = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
      var all = [];
      articles.forEach(function (a) { [].slice.call(a.children).forEach(function (el) { all.push(el); rv.observe(el); }); });
      // Jumping to a section shows everything at once.
      function showAll() { all.forEach(function (el) { el.classList.add("in"); }); }
      addEventListener("hashchange", showAll);
      if (location.hash) showAll();
    }

    // The district tile leans toward the pointer.
    var hero = document.querySelector(".g-hero");
    if (hero && !reduce && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        hero.style.setProperty("--lx", (dx * 14).toFixed(1) + "px");
        hero.style.setProperty("--ly", (dy * 10).toFixed(1) + "px");
      });
      hero.addEventListener("pointerleave", function () { hero.style.setProperty("--lx", "0px"); hero.style.setProperty("--ly", "0px"); });
    }
  });
})();
