(function () {
  "use strict";

  var CONTACT_EMAIL = "cyle@brotherllbrother.com";
  var CONTACT_PHONE = "(248) 986-4546";
  var CONTACT_TEL = "tel:+12489864546";
  var DESKTOP = window.matchMedia("(min-width: 1100px)");
  var body = document.body;

  // ---------- Header + mobile menu ----------
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var callBar = document.querySelector(".call-bar");
  var hasHero = body.classList.contains("has-hero");
  var subToggles = Array.prototype.slice.call(document.querySelectorAll(".nav-sub-toggle"));

  function updateHeader() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-solid", y > 40 || body.classList.contains("nav-open"));
    if (callBar) callBar.classList.toggle("is-visible", !hasHero || y > 480);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  function setNav(open) {
    if (!toggle) return;
    if (open) document.documentElement.style.setProperty("--nav-top", header.getBoundingClientRect().bottom + "px");
    body.classList.toggle("nav-open", open);
    body.style.overflow = open ? "hidden" : "";
    toggle.setAttribute("aria-expanded", String(open));
    var label = toggle.querySelector(".label");
    if (label) label.textContent = open ? "Close" : "Menu";
    updateHeader();
  }
  function closeSubs(except) {
    subToggles.forEach(function (b) { if (b !== except) b.setAttribute("aria-expanded", "false"); });
  }
  if (toggle) toggle.addEventListener("click", function () { setNav(!body.classList.contains("nav-open")); });
  subToggles.forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      closeSubs(b);
      b.setAttribute("aria-expanded", String(!open));
    });
  });
  document.addEventListener("click", function (e) {
    if (DESKTOP.matches && !e.target.closest(".has-sub")) closeSubs();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = subToggles.filter(function (b) { return b.getAttribute("aria-expanded") === "true"; });
    if (open.length) { closeSubs(); open[0].focus(); }
    else if (body.classList.contains("nav-open")) { setNav(false); toggle.focus(); }
  });
  document.querySelectorAll(".site-nav a").forEach(function (a) {
    a.addEventListener("click", function () { setNav(false); closeSubs(); });
  });
  function onBreakpoint() { if (DESKTOP.matches) setNav(false); closeSubs(); }
  if (DESKTOP.addEventListener) DESKTOP.addEventListener("change", onBreakpoint);
  else if (DESKTOP.addListener) DESKTOP.addListener(onBreakpoint);

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  // ---------- Reveal on scroll ----------
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ---------- Homes explorer (tabs) ----------
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        if (on) {
          panels[j].classList.remove("is-entering");
          void panels[j].offsetWidth;
          panels[j].classList.add("is-entering");
        }
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = n - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
  });

  // ---------- Photo gallery viewer ----------
  var dialog = document.querySelector(".lightbox");
  var gallery = document.querySelector("[data-gallery]");
  if (dialog && gallery && typeof dialog.showModal === "function") {
    var items = Array.prototype.slice.call(gallery.querySelectorAll(".g-item"));
    var lbImg = dialog.querySelector(".lb-img");
    var lbCap = dialog.querySelector(".lb-caption");
    var lbCount = dialog.querySelector(".lb-count");
    var index = 0, opener = null;
    function show(i) {
      index = (i + items.length) % items.length;
      var it = items[index];
      var alt = it.querySelector("img").getAttribute("alt");
      lbImg.src = it.getAttribute("data-full");
      lbImg.alt = alt;
      lbCap.textContent = alt;
      lbCount.textContent = (index + 1) + " / " + items.length;
      var pre = new Image();
      pre.src = items[(index + 1) % items.length].getAttribute("data-full");
    }
    function open(i, from) {
      opener = from || null;
      show(i);
      dialog.showModal();
      body.style.overflow = "hidden";
    }
    items.forEach(function (it, i) { it.addEventListener("click", function () { open(i, it); }); });
    document.querySelectorAll("[data-open-gallery]").forEach(function (b) {
      b.addEventListener("click", function () { open(0, b); });
    });
    dialog.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
    dialog.querySelector(".lb-close").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () {
      body.style.overflow = "";
      if (opener) opener.focus();
    });
    var touchX = null;
    dialog.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  // ---------- Forms ----------
  var params = new URLSearchParams(window.location.search);
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var kind = form.getAttribute("data-form");
    var statusEl = form.querySelector(".form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitHtml = submitBtn.innerHTML;
    var el = form.elements;

    if (el.home && params.get("home")) {
      var wanted = params.get("home");
      Array.prototype.forEach.call(el.home.options, function (o) { if (o.value === wanted) el.home.value = wanted; });
    }

    function setError(input, msg) {
      var err = document.getElementById("e-" + input.name);
      if (msg) { input.setAttribute("aria-invalid", "true"); if (err) err.textContent = msg; }
      else { input.removeAttribute("aria-invalid"); if (err) err.textContent = ""; }
    }
    function availability() {
      return Array.prototype.filter.call(form.querySelectorAll('input[name="availability"]'), function (c) { return c.checked; })
        .map(function (c) { return c.value; });
    }
    function validate() {
      var ok = true;
      var name = el.name.value.trim(), phone = el.phone.value.trim(), email = el.email.value.trim();
      var digits = phone.replace(/\D/g, "");
      setError(el.name, name ? "" : "Please enter your name.");
      if (!name) ok = false;
      setError(el.phone, ""); setError(el.email, "");
      if (!phone && !email) {
        setError(el.phone, "Please enter a phone number or an email.");
        setError(el.email, "Please enter an email or a phone number.");
        ok = false;
      }
      if (phone && (digits.length < 10 || digits.length > 11)) { setError(el.phone, "Please enter a 10-digit phone number."); ok = false; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(el.email, "Please enter a valid email address."); ok = false; }
      if (kind === "careers") {
        var err = document.getElementById("e-availability");
        var fs = form.querySelector(".checks-field");
        if (!availability().length) { err.textContent = "Please choose at least one time you're available."; fs.setAttribute("aria-invalid", "true"); ok = false; }
        else { err.textContent = ""; fs.removeAttribute("aria-invalid"); }
      }
      if (!ok) {
        var first = form.querySelector('[aria-invalid="true"]');
        if (first) (first.matches("fieldset") ? first.querySelector("input") : first).focus();
      }
      return ok;
    }
    ["name", "phone", "email"].forEach(function (k) {
      el[k].addEventListener("input", function () { if (el[k].getAttribute("aria-invalid") === "true") validate(); });
    });

    function homeLabel() {
      return el.home && el.home.value ? el.home.options[el.home.selectedIndex].text : (kind === "careers" ? "Any location" : "Not sure yet");
    }
    function lines() {
      var out = ["Name: " + el.name.value.trim(), "Phone: " + (el.phone.value.trim() || "(not provided)"),
        "Email: " + (el.email.value.trim() || "(not provided)")];
      if (kind === "careers") out.push("Availability: " + availability().join(", "), "Preferred location: " + homeLabel());
      else out.push("Preferred home: " + homeLabel(), "Care is for: " + el.relation.value);
      out.push("", el.message.value.trim() || "(no message)");
      return out;
    }
    function showStatus(cls, title, html) {
      statusEl.className = "form-status is-visible " + cls;
      statusEl.innerHTML = "<strong>" + title + "</strong>" + html;
      statusEl.focus();
    }
    function emailDraft() {
      var subject = kind === "careers" ? "Job application - " + el.name.value.trim() : "Residential inquiry - " + homeLabel();
      var a = document.createElement("a");
      a.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines().join("\n"));
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
      showStatus("success", "Almost done!", "Your email app should open with your details filled in. Just press <em>Send</em>. " +
        "If it didn&rsquo;t open, email <a href=\"mailto:" + CONTACT_EMAIL + "\">" + CONTACT_EMAIL + "</a> or call <a href=\"" +
        CONTACT_TEL + "\">" + CONTACT_PHONE + "</a>.");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) return;
      if (el["bot-field"] && el["bot-field"].value) { showStatus("success", "Thank you!", "We&rsquo;ll be in touch soon."); form.reset(); return; }
      var endpoint = (form.getAttribute("data-endpoint") || "").trim();
      if (!endpoint) { emailDraft(); return; }
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      fetch(endpoint, { method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          form.reset();
          showStatus("success", "Thank you! We received your " + (kind === "careers" ? "application." : "inquiry."),
            "We&rsquo;ll reach out soon. Need us sooner? Call <a href=\"" + CONTACT_TEL + "\">" + CONTACT_PHONE + "</a>.");
        })
        .catch(function () {
          showStatus("error", "Sorry, that didn&rsquo;t go through.", "Please call <a href=\"" + CONTACT_TEL + "\">" + CONTACT_PHONE +
            "</a> or email <a href=\"mailto:" + CONTACT_EMAIL + "\">" + CONTACT_EMAIL + "</a>.");
        })
        .then(function () { submitBtn.disabled = false; submitBtn.innerHTML = submitHtml; });
    });
  });
})();
