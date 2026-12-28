/* Grow Together — site behaviour */
(function () {
  "use strict";
  var CONFIG = window.GT_CONFIG || {};

  /* ---------- Year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById("header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("menuToggle");
  var nav = document.getElementById("nav");
  function closeMenu() { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });

  /* ---------- Services dropdown (mobile tap) ---------- */
  document.querySelectorAll(".drop-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.parentElement.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Active nav link ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']:not(.btn)"));
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) {
      var s = document.querySelector(l.getAttribute("href"));
      if (s) secObs.observe(s);
    });
    var home = document.getElementById("home");
    if (home) secObs.observe(home); // clears the highlight when back at the top
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 80 + "ms";
      obs.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Contact page: map from config ---------- */
  var mapFrame = document.getElementById("officeMap");
  if (mapFrame && CONFIG.MAP_EMBED_URL) mapFrame.src = CONFIG.MAP_EMBED_URL;

  /* ---------- Thank-you page: greet by name ---------- */
  var thanksName = document.getElementById("thanksName");
  if (thanksName) {
    try {
      var n = sessionStorage.getItem("gt_lead_name");
      if (n) thanksName.textContent = ", " + n.split(" ")[0];
    } catch (e) {}
  }

  /* ---------- Thank-you page: fire lead conversion once ---------- */
  if (thanksName) {
    try {
      var pending = sessionStorage.getItem("gt_lead_pending");
      if (pending) {
        sessionStorage.removeItem("gt_lead_pending");
        var lead = JSON.parse(pending);
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "generate_lead", lead_service: lead.service, lead_budget: lead.budget });
        if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { service: lead.service });
        if (typeof window.fbq === "function") window.fbq("track", "Lead");
      }
    } catch (e) {}
  }

  /* ---------- Lead form ---------- */
  var form = document.getElementById("leadForm");
  if (!form) return;
  var statusBox = document.getElementById("formStatus");
  var submitBtn = document.getElementById("submitBtn");
  var serviceSelect = document.getElementById("service");

  // Pre-select service: from the page (service pages) or from links like contact.html?service=SEO%20%26%20Tracking
  try {
    var wanted = new URLSearchParams(window.location.search).get("service") || form.getAttribute("data-service");
    if (wanted) {
      Array.prototype.forEach.call(serviceSelect.options, function (o) {
        if (o.text === wanted) serviceSelect.value = o.value || o.text;
      });
    }
  } catch (e) {}

  function setError(id, msg) {
    var input = document.getElementById(id);
    var field = input.closest(".field");
    var holder = field ? field.querySelector(".error-msg") : document.getElementById("consentError");
    if (field) field.classList.toggle("invalid", !!msg);
    if (holder) holder.textContent = msg || "";
  }

  function validate(data) {
    var ok = true;
    ["name", "phone", "email", "service"].forEach(function (k) { setError(k, ""); });
    document.getElementById("consentError").textContent = "";
    if (data.name.length < 2) { setError("name", "Please enter your name."); ok = false; }
    var digits = data.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) { setError("phone", "Please enter a valid phone number."); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { setError("email", "Please enter a valid email."); ok = false; }
    if (!data.service) { setError("service", "Please choose a service."); ok = false; }
    if (!document.getElementById("consent").checked) {
      document.getElementById("consentError").textContent = "Please tick the box so we can contact you.";
      ok = false;
    }
    return ok;
  }

  function goToThankYou(name) {
    try { sessionStorage.setItem("gt_lead_name", name); } catch (e) {}
    window.location.href = CONFIG.THANK_YOU_PAGE || "thank-you.html";
  }

  function send(data) {
    // Main route: Google Apps Script → email + WhatsApp + Google Sheet
    if (CONFIG.FORM_ENDPOINT) {
      var body = new URLSearchParams();
      Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
      // no-cors: Google receives the data; the browser just doesn't read the reply.
      return fetch(CONFIG.FORM_ENDPOINT, { method: "POST", mode: "no-cors", body: body });
    }
    // Backup route: email only, via FormSubmit.co
    var payload = {
      _subject: "New Website Lead: " + data.name + " — " + data.service,
      _template: "table",
      _captcha: "false",
      Name: data.name, Phone: data.phone, Email: data.email, Business: data.business || "-",
      Service: data.service, Budget: data.budget || "-", Message: data.message || "-", Page: data.page
    };
    return fetch("https://formsubmit.co/ajax/" + (CONFIG.FALLBACK_EMAIL || "growtogether2163@gmail.com"), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { if (!r.ok) throw new Error("FormSubmit " + r.status); return r; });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    statusBox.className = "form-status";

    var fd = new FormData(form);
    var data = {
      name: (fd.get("name") || "").trim(),
      phone: (fd.get("phone") || "").trim(),
      email: (fd.get("email") || "").trim(),
      business: (fd.get("business") || "").trim(),
      service: fd.get("service") || "",
      budget: fd.get("budget") || "",
      message: (fd.get("message") || "").trim(),
      page: document.title
    };

    if (!validate(data)) {
      var firstBad = form.querySelector(".invalid input, .invalid select");
      if (firstBad) firstBad.focus();
      return;
    }

    // Spam bot filled the hidden field → skip sending.
    if (fd.get("website_url")) { goToThankYou(data.name); return; }

    submitBtn.classList.add("loading");
    submitBtn.querySelector(".btn-label").textContent = "Sending…";

    send(data)
      .then(function () {
        // Conversion fires on the thank-you page (avoids the redirect race).
        try { sessionStorage.setItem("gt_lead_pending", JSON.stringify({ service: data.service, budget: data.budget })); } catch (e) {}
        form.reset();
        goToThankYou(data.name);
      })
      .catch(function () {
        submitBtn.classList.remove("loading");
        submitBtn.querySelector(".btn-label").textContent = "Send My Enquiry";
        statusBox.className = "form-status error";
        var waText = "Hi Grow Together, I'd like a free audit.\n" +
          "Name: " + data.name + "\nPhone: " + data.phone + "\nEmail: " + data.email +
          (data.business ? "\nBusiness: " + data.business : "") +
          "\nService: " + data.service +
          (data.budget ? "\nBudget: " + data.budget : "") +
          (data.message ? "\nMessage: " + data.message : "");
        var waLink = "https://wa.me/" + (CONFIG.WHATSAPP_NUMBER || "917016592217") +
          "?text=" + encodeURIComponent(waText);
        statusBox.innerHTML = "Sorry, your enquiry could not be sent. Please check your internet and try again, " +
          "call us on <a href='tel:+917016592217'>+91 70165 92217</a>, or send it on WhatsApp instead:" +
          "<br><a class='btn btn-whatsapp' style='margin-top:10px' href='" + waLink +
          "' target='_blank' rel='noopener'>Send on WhatsApp</a>";
      });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
})();

/* ===== Portfolio + Reviews ===== */
(function () {
  "use strict";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Portfolio ---------- */
  var items = window.GT_PORTFOLIO || [];
  var grids = document.querySelectorAll("[data-portfolio]");
  grids.forEach(function (grid) {
    var limit = parseInt(grid.getAttribute("data-limit"), 10) || items.length;
    grid.innerHTML = items.slice(0, limit).map(function (p, i) {
      return '<button type="button" class="pf-card" data-index="' + i + '" data-cat="' + esc(p.category) + '">' +
        '<div class="pf-thumb"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" /></div>' +
        '<div class="pf-body"><span class="pf-cat">' + esc(p.category) + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(p.client) + '</p></div>' +
        '</button>';
    }).join("");
  });

  // Filters
  var filterBox = document.querySelector("[data-portfolio-filters]");
  if (filterBox && items.length) {
    var cats = ["All"];
    items.forEach(function (p) { if (cats.indexOf(p.category) === -1) cats.push(p.category); });
    filterBox.innerHTML = cats.map(function (c, i) {
      return '<button type="button" class="pf-filter' + (i === 0 ? " active" : "") + '" data-filter="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("");
    filterBox.addEventListener("click", function (e) {
      var b = e.target.closest(".pf-filter"); if (!b) return;
      filterBox.querySelectorAll(".pf-filter").forEach(function (x) { x.classList.toggle("active", x === b); });
      var f = b.getAttribute("data-filter");
      document.querySelectorAll("[data-portfolio] .pf-card").forEach(function (card) {
        card.classList.toggle("hide", f !== "All" && card.getAttribute("data-cat") !== f);
      });
    });
  }

  // Lightbox
  if (grids.length && items.length) {
    var lb = document.createElement("div");
    lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button>' +
      '<div class="lb-inner"><div class="lb-media"><button class="lb-nav lb-prev" aria-label="Previous image">&#8249;</button>' +
      '<img alt="" /><button class="lb-nav lb-next" aria-label="Next image">&#8250;</button></div>' +
      '<div class="lb-info"></div></div>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector(".lb-media img"), info = lb.querySelector(".lb-info");
    var cur = null, gi = 0;

    function show(i) {
      var g = cur.gallery && cur.gallery.length ? cur.gallery : [cur.image];
      gi = (i + g.length) % g.length;
      lbImg.src = g[gi]; lbImg.alt = cur.title + " – image " + (gi + 1);
      lb.querySelectorAll(".lb-nav").forEach(function (n) { n.style.display = g.length > 1 ? "" : "none"; });
      info.querySelectorAll(".lb-thumbs button").forEach(function (t, k) { t.classList.toggle("active", k === gi); });
    }
    function open(p) {
      cur = p;
      var g = p.gallery && p.gallery.length ? p.gallery : [p.image];
      info.innerHTML = '<span class="pf-cat">' + esc(p.category) + '</span><h3>' + esc(p.title) + '</h3>' +
        '<p class="client">Client: ' + esc(p.client) + '</p><p>' + esc(p.description) + '</p>' +
        (g.length > 1 ? '<div class="lb-thumbs">' + g.map(function (src, k) {
          return '<button type="button" data-k="' + k + '" aria-label="Image ' + (k + 1) + '"><img src="' + esc(src) + '" alt="" /></button>';
        }).join("") + "</div>" : "") +
        (p.link ? '<a class="btn btn-outline" href="' + esc(p.link) + '" target="_blank" rel="noopener">View Live</a> ' : "") +
        '<a class="btn btn-primary" href="contact.html">Start a Similar Project</a>';
      show(0);
      lb.classList.add("open"); document.body.style.overflow = "hidden";
      lb.querySelector(".lb-close").focus();
    }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; }

    document.addEventListener("click", function (e) {
      var card = e.target.closest(".pf-card");
      if (card) open(items[+card.getAttribute("data-index")]);
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest(".lb-close")) close();
      else if (e.target.closest(".lb-prev")) show(gi - 1);
      else if (e.target.closest(".lb-next")) show(gi + 1);
      else if (e.target.closest(".lb-thumbs button")) show(+e.target.closest("button").getAttribute("data-k"));
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(gi - 1);
      if (e.key === "ArrowRight") show(gi + 1);
    });
  }

  /* ---------- Reviews ---------- */
  var reviews = (window.GT_REVIEWS || []).filter(function (r) { return r && r.text && r.name; });
  var link = window.GT_REVIEW_LINK || "#";
  var G = '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M21.6 12.2c0-.7-.06-1.4-.18-2.05H12v3.88h5.4a4.6 4.6 0 0 1-2 3.03v2.5h3.24c1.9-1.75 2.96-4.33 2.96-7.36z"/><path fill="#34A853" d="M12 22c2.7 0 4.98-.9 6.64-2.43l-3.24-2.5c-.9.6-2.05.96-3.4.96-2.6 0-4.82-1.76-5.6-4.13H3.06v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.06a10 10 0 0 0 0 9z"/><path fill="#EA4335" d="M12 5.98c1.47 0 2.8.5 3.84 1.5l2.88-2.88A9.7 9.7 0 0 0 12 2 10 10 0 0 0 3.06 7.5l3.34 2.6C7.18 7.74 9.4 5.98 12 5.98z"/></svg>';
  document.querySelectorAll("[data-reviews]").forEach(function (box) {
    if (!reviews.length) {
      box.innerHTML = '<div class="rv-empty"><div class="g-badge">' + G + '</div>' +
        '<h3>Worked with Grow Together?</h3><p class="muted">Your review helps other Ahmedabad businesses find us.</p>' +
        '<div class="rv-actions"><a class="btn btn-primary" href="' + esc(link) + '" target="_blank" rel="noopener">Review Us on Google</a></div></div>';
      return;
    }
    box.innerHTML = '<div class="rv-grid">' + reviews.map(function (r) {
      var n = Math.max(1, Math.min(5, parseInt(r.rating, 10) || 5));
      return '<figure class="rv-card reveal visible"><div class="rv-stars" aria-label="' + n + ' out of 5 stars">' +
        "★★★★★".slice(0, n) + '<span style="color:#E3E8F4">' + "★★★★★".slice(n) + "</span></div>" +
        '<blockquote class="rv-text">' + esc(r.text) + "</blockquote>" +
        '<figcaption class="rv-who"><span class="rv-avatar">' + esc(r.name.charAt(0).toUpperCase()) + "</span>" +
        "<div><strong>" + esc(r.name) + "</strong><small>" + esc(r.business || "") + "</small></div>" +
        (r.source ? '<span class="rv-src">via ' + esc(r.source) + "</span>" : "") + "</figcaption></figure>";
    }).join("") + '</div><div class="rv-actions"><a class="btn btn-primary" href="' + esc(link) + '" target="_blank" rel="noopener">See All Reviews on Google</a>' +
      '<a class="btn btn-ghost" href="' + esc(link) + '" target="_blank" rel="noopener">Write a Review</a></div>';
  });
})();
