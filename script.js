(() => {
  "use strict";
  const nav = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const servicesMenu = document.querySelector("[data-services-menu]");
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
  const backdrop = document.querySelector("[data-nav-backdrop]");
  const background = document.querySelectorAll(".skip-link, .holiday-banner, main, .site-footer, .mobile-dock, .brand, .header-actions");
  const mobileNav = window.matchMedia?.("(max-width: 1200px)");
  let navOpen = false;
  function setNav(open) {
    const wasOpen = navOpen;
    navOpen = open;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    for (const element of background) element.inert = open;
    if (!open && servicesMenu) servicesMenu.open = false;
    if ((open || wasOpen) && mobileNav?.matches !== false) toggle.focus({ preventScroll: true });
  }
  if (nav && toggle) {
    toggle.addEventListener("click", () => setNav(!navOpen));
    backdrop?.addEventListener("click", () => setNav(false));
    nav.addEventListener("click", event => { if (navOpen && event.target.closest("a")) setNav(false); });
    mobileNav?.addEventListener?.("change", () => { if (navOpen) setNav(false); });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      if (navOpen) setNav(false);
      else if (servicesMenu?.open) {
        servicesMenu.open = false;
        servicesMenu.querySelector("summary")?.focus();
      }
    });
    toggle.hidden = false;
  }
  if (servicesMenu) {
    document.addEventListener("click", event => {
      if (!servicesMenu.contains(event.target)) servicesMenu.open = false;
    });
  }

  const mobileBar = document.querySelector(".mobile-call-bar");
  const heroButtons = [...document.querySelectorAll(".page-hero .call-first, .wet-hero .call-first")]
    .flatMap(group => [...group.querySelectorAll(".button-primary, .button-whatsapp")]);
  if (mobileBar && heroButtons.length === 2 && "IntersectionObserver" in window) {
    const visibleButtons = new Set();
    const headerHeight = document.querySelector(".site-header")?.offsetHeight || 0;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.99) visibleButtons.add(entry.target);
        else visibleButtons.delete(entry.target);
      }
      mobileBar.hidden = visibleButtons.size === heroButtons.length;
    }, { rootMargin: "-"+headerHeight+"px 0px 0px", threshold: 0.99 });
    heroButtons.forEach(button => observer.observe(button));
  }

  const consentKey = window.qsvConsentKey;
  const measurementId = window.qsvAnalyticsId;
  const panel = document.querySelector("[data-consent-panel]");
  const forwardingLinks = new WeakSet();
  let settingsTrigger = null;
  function safePageUrl(value) {
    try {
      const url = new URL(value);
      const allowed = new Set(["gclid", "gbraid", "wbraid", "gad_source", "gad_campaignid",
        "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]);
      // Keep attribution values as supplied, including their original URL encoding.
      // All other query parameters and the fragment remain excluded.
      const query = url.search.slice(1).split("&").filter(part =>
        allowed.has(new URLSearchParams(part).keys().next().value)).join("&");
      return url.origin + url.pathname + (query ? "?" + query : "");
    } catch (_) { return ""; }
  }
  function workshopCampaign() {
    // Retain only the fixed, non-personal labels used by our GBP post links.
    // Arbitrary query strings, registration numbers and messages remain excluded.
    const query = new URL(location.href).searchParams;
    const content = query.get("utm_content");
    const campaign = query.get("utm_campaign");
    if (query.get("utm_source") !== "google" || query.get("utm_medium") !== "organic") return {};
    if (campaign === "gbp_workshop" &&
        ["block_assessment", "vito_workshop", "top_end_inspection", "rebuild_quote"].includes(content)) {
      return {campaign_source: "google", campaign_medium: "organic", campaign_name: campaign, campaign_content: content};
    }
    if (campaign === "gbp_easy_jobs" && /^week_(?:0[1-9]|10)$/.test(content || "")) {
      return {campaign_source: "google", campaign_medium: "organic", campaign_name: campaign, campaign_content: content};
    }
    return {};
  }
  function clearAnalyticsCookies() {
    const hostname = location.hostname;
    const domains = ["", hostname, "." + hostname];
    if (hostname.endsWith("quickvs.com")) domains.push(".quickvs.com");
    document.cookie.split(";").forEach(cookie => {
      const name = cookie.split("=")[0].trim();
      if (!/^_ga(?:_|$)|^_gcl_/.test(name)) return;
      domains.forEach(domain => {
        document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax" + (domain ? "; domain=" + domain : "");
      });
    });
  }
  function applyChoice(allow) {
    if (!allow) clearAnalyticsCookies();
    if (!measurementId || typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      analytics_storage: allow ? "granted" : "denied",
      ad_storage: allow ? "granted" : "denied",
      ad_user_data: allow ? "granted" : "denied", ad_personalization: "denied"
    });
  }
  // Google calls this only when a forwarding number is available for the visit.
  function qsvSwapPhone(formattedNumber, mobileNumber) {
    const digits = String(mobileNumber || formattedNumber || "").replace(/\D/g, "");
    if (!digits) return;
    document.querySelectorAll('a[href^="tel:"]').forEach(anchor => {
      if (anchor.getAttribute("href").replace(/\D/g, "") !== "447522179040") return;
      forwardingLinks.add(anchor);
      anchor.setAttribute("href", "tel:" + digits);
      // Update text nodes so icons and other button markup stay intact.
      function replaceText(node) {
        if (node.nodeType === 3) node.textContent = node.textContent.replace(/07522 179040/g, formattedNumber);
        else node.childNodes.forEach(replaceText);
      }
      replaceText(anchor);
    });
  }
  window.qsvSwapPhone = qsvSwapPhone;
  function configurePhoneConversion() {
    if (!measurementId || typeof window.gtag !== "function") return;
    window.gtag("config", "AW-18511720683/utxvCO-MtLQdEOvhiftE", {
      phone_conversion_number: "07522 179040",
      phone_conversion_callback: qsvSwapPhone
    });
  }
  function startGoogleTags() {
    if (!measurementId || typeof window.gtag !== "function") return;
    // Apply the existing URL allowlist to the new Ads destination as well.
    window.gtag("set", {
      page_location: safePageUrl(location.href),
      page_referrer: safePageUrl(document.referrer)
    });
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: safePageUrl(location.href),
      page_referrer: safePageUrl(document.referrer),
      ...workshopCampaign()
    });
    window.gtag("config", "AW-18511720683");
    configurePhoneConversion();
  }
  function saveChoice(allow) {
    try { localStorage.setItem(consentKey, JSON.stringify({analytics: allow, expiresAt: Date.now() + 180 * 86400000})); } catch (_) {}
    applyChoice(allow);
    if (allow) configurePhoneConversion();
    if (panel) panel.hidden = true;
    if (settingsTrigger) { settingsTrigger.focus(); settingsTrigger = null; }
  }
  const choice = window.qsvSavedConsent;
  if (choice) applyChoice(choice.analytics);
  else {
    clearAnalyticsCookies();
    if (panel) panel.hidden = false;
  }
  startGoogleTags();
  document.documentElement.removeAttribute("data-consent-pending");
  document.querySelectorAll("[data-consent]").forEach(button => button.addEventListener("click", () => saveChoice(button.dataset.consent === "accept")));
  document.querySelectorAll("[data-cookie-settings]").forEach(button => button.addEventListener("click", () => {
    settingsTrigger = button;
    if (panel) { panel.hidden = false; panel.querySelector("button").focus(); }
  }));

  document.addEventListener("qsv:quote-success", event => {
    if (typeof window.gtag !== "function") return;
    if (measurementId) window.gtag("event", "generate_lead", {
      send_to: measurementId,
      job_type: event.detail,
      page_path: location.pathname
    });
    window.gtag("event", "conversion", {
      send_to: "AW-18511720683/kmhrCKGm_sodEOvhiftE",
      transport_type: "beacon"
    });
  });

  document.addEventListener("click", event => {
    const anchor = event.target.closest("a[href]");
    if (!anchor || typeof window.gtag !== "function" || event.defaultPrevented) return;
    if (event.target.closest(".quote-trust")) return;
    let url;
    try { url = new URL(anchor.getAttribute("href"), location.href); } catch (_) { return; }
    let name;
    if (url.protocol === "tel:" && (url.pathname.replace(/\D/g, "") === "447522179040" || forwardingLinks.has(anchor))) name = "phone_call_click";
    else if (url.protocol === "https:" && url.hostname === "wa.me" && url.pathname === "/447522179040") name = "whatsapp_click";
    else if (url.protocol === "mailto:" && url.pathname.toLowerCase() === "info@quickvs.com") name = "email_click";
    else if (url.protocol === "https:" && url.hostname === "maps.google.com" && url.searchParams.get("cid") === "2157141621358514254") name = "directions_click";
    if (!name) return;
    // Track the channel and page only; never the customer's registration or message.
    window.gtag("event", name, {
      send_to: measurementId,
      contact_location: anchor.dataset.contactLocation || "content",
      page_path: location.pathname,
      transport_type: "beacon"
    });
    if (name === "whatsapp_click") window.gtag("event", "conversion", {
      send_to: "AW-18511720683/EnYACPKMtLQdEOvhiftE",
      transport_type: "beacon"
    });
  });
})();
