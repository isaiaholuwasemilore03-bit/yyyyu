/* ORVEXA INNOVATIONS — site behaviour. No dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- announcement bar: pause / play ---- */
  var bar = document.querySelector("[data-announce]");
  if (bar) {
    var toggle = bar.querySelector("[data-announce-toggle]");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var paused = bar.classList.toggle("is-paused");
        toggle.setAttribute("aria-pressed", paused ? "true" : "false");
        toggle.setAttribute("aria-label", paused ? "Play scrolling announcements" : "Pause scrolling announcements");
      });
    }
  }

  /* ---- mobile menu ---- */
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("primary-nav");
  function setHeaderOffset() {
    var h = document.querySelector(".site-header");
    var a = document.querySelector(".announce");
    if (!h || !nav) return;
    var top = (a ? Math.max(0, a.getBoundingClientRect().bottom) : 0) + h.offsetHeight;
    nav.style.setProperty("--header-offset", (h.getBoundingClientRect().bottom) + "px");
  }
  function closeMenu() {
    if (!menuBtn) return;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") !== "true";
      if (open) setHeaderOffset();
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      if (open) { var first = nav.querySelector("a"); if (first) first.focus(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); menuBtn.focus(); }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1060) closeMenu(); });
  }

  /* ---- reveal on scroll ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---- portfolio filtering (progressive enhancement) ---- */
  var filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    filterBar.removeAttribute("data-js");
    var tiles = document.querySelectorAll("#gallery [data-category]"); /* gallery only: featured tiles are never hidden */
    var emptyMsg = document.querySelector("[data-filter-empty]");
    filterBar.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-filter]");
      if (!chip) return;
      var value = chip.getAttribute("data-filter");
      filterBar.querySelectorAll("[data-filter]").forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
      var shown = 0;
      tiles.forEach(function (t) {
        var match = value === "all" || t.getAttribute("data-category") === value;
        t.hidden = !match; if (match) shown++;
      });
      if (emptyMsg) emptyMsg.hidden = shown !== 0;
      var live = document.querySelector("[data-filter-live]");
      if (live) live.textContent = shown + (shown === 1 ? " project shown" : " projects shown");
    });
  }

  /* ---- services side-nav highlight ---- */
  var sNav = document.querySelectorAll(".service-nav a");
  if (sNav.length && "IntersectionObserver" in window) {
    var map = {};
    sNav.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          sNav.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
          var a = map[en.target.id]; if (a) { a.classList.add("is-active"); a.setAttribute("aria-current", "true"); }
        }
      });
    }, { rootMargin: "-20% 0px -65% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) so.observe(el); });
  }

  /* ---- contact form: preselect service from ?service=... ---- */
  try {
    var wanted = new URLSearchParams(window.location.search).get("service");
    var svcSel = document.querySelector("#project-form select[name=service]");
    if (wanted && svcSel) { Array.prototype.forEach.call(svcSel.options, function (o) { if (o.text === wanted) svcSel.value = o.value || o.text; }); }
    if (new URLSearchParams(window.location.search).get("sent") === "1") {
      var st = document.querySelector("#project-form [data-status]");
      if (st) { st.className = "form-status show ok"; st.textContent = "Thank you. Your message has been sent."; }
    }
  } catch (e) { /* ignore */ }

  /* ---- forms: validation + submission ---- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector("[data-status]");
    var submit = form.querySelector("button[type=submit]");
    var startedAt = Date.now();
    form.setAttribute("novalidate", "");

    function fieldError(field, msg) {
      var wrap = field.closest(".field") || field.closest(".check");
      var err = wrap && wrap.querySelector(".error");
      if (msg) {
        field.setAttribute("aria-invalid", "true");
        if (err) { err.textContent = msg; err.classList.add("show"); }
      } else {
        field.removeAttribute("aria-invalid");
        if (err) { err.textContent = ""; err.classList.remove("show"); }
      }
    }
    function validate(field) {
      var v = (field.value || "").trim();
      if (field.type === "checkbox") { if (field.required && !field.checked) return "Please confirm to continue."; return ""; }
      if (field.required && !v) return "This field is required.";
      if (field.type === "email" && v && !emailRe.test(v)) return "Please enter a valid email address.";
      var min = parseInt(field.getAttribute("data-min"), 10);
      if (min && v.length < min) return "Please enter at least " + min + " characters.";
      if (field.type === "tel" && v && !/^[0-9+()\-.\s]{6,}$/.test(v)) return "Please enter a valid phone number, or leave it blank.";
      return "";
    }
    function showStatus(kind, msg) {
      if (!status) return;
      status.className = "form-status show " + kind;
      status.textContent = msg;
      status.setAttribute("role", kind === "err" ? "alert" : "status");
    }
    form.querySelectorAll("input, select, textarea").forEach(function (f) {
      var choice = f.type === "radio" || f.type === "checkbox";
      /* Text fields validate on blur. Radios and checkboxes validate on change instead: clearing their error on blur
         would collapse the message and shift the layout between mouse-down and mouse-up, swallowing the next click. */
      if (!choice) f.addEventListener("blur", function () { if (f.name && !f.closest(".hp")) fieldError(f, validate(f)); });
      f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true") fieldError(f, validate(f)); });
      if (f.type === "radio") {
        f.addEventListener("change", function () {
          var fs = f.closest("fieldset"), err = fs && fs.querySelector(".error");
          if (err) { err.textContent = ""; err.classList.remove("show"); }
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (status) status.className = "form-status";
      var firstBad = null;
      form.querySelectorAll("input, select, textarea").forEach(function (f) {
        if (!f.name || f.closest(".hp")) return;
        var msg = validate(f); fieldError(f, msg);
        if (msg && !firstBad) firstBad = f;
      });
      var radios = form.querySelectorAll("fieldset[data-required-radio]");
      radios.forEach(function (fs) {
        var ok = fs.querySelector("input:checked");
        var err = fs.querySelector(".error");
        if (!ok) { if (err) { err.textContent = "Please choose an option."; err.classList.add("show"); } if (!firstBad) firstBad = fs.querySelector("input"); }
        else if (err) { err.textContent = ""; err.classList.remove("show"); }
      });
      if (firstBad) { firstBad.focus(); showStatus("err", "Please fix the highlighted fields and try again."); return; }

      var data = {};
      new FormData(form).forEach(function (val, key) { data[key] = typeof val === "string" ? val.trim() : val; });
      data._elapsed = Date.now() - startedAt;
      submit.disabled = true; form.classList.add("is-loading");
      var label = submit.querySelector(".label");
      var prev = label ? label.textContent : "";
      if (label) label.textContent = "Sending…";

      fetch(form.getAttribute("data-endpoint"), {
        method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, status: res.status, body: body }; });
      }).then(function (r) {
        if (r.ok) {
          form.reset();
          showStatus("ok", r.body.message || "Thank you. Your message has been sent.");
          status.focus && status.setAttribute("tabindex", "-1");
          status.focus();
        } else if (r.status === 400 && r.body.fields) {
          Object.keys(r.body.fields).forEach(function (name) { var f = form.elements[name]; if (f) fieldError(f, r.body.fields[name]); });
          showStatus("err", "Please check the highlighted fields.");
        } else {
          showStatus("err", r.body.error || "Sorry, something went wrong. Please try again shortly.");
        }
      }).catch(function () {
        showStatus("err", "We could not reach the server. Please check your connection and try again.");
      }).then(function () {
        submit.disabled = false; form.classList.remove("is-loading"); if (label) label.textContent = prev;
      });
    });
  });
})();
