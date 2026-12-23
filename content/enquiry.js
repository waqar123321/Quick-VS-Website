const jobs = {
  servicing_repair: "Car servicing (interim / full)",
  brakes: "Brakes (pads, discs or calipers)",
  suspension: "Suspension, wishbones, springs or steering",
  mot_repairs: "MOT failure or advisory repairs",
  clutch: "Clutch & flywheel",
  gearbox: "Gearbox replacement or oil change",
  wheel_bearing_exhaust_electrical: "Wheel bearing, driveshaft, exhaust or electrical",
  egr_emissions: "EGR valve, cooler or intake manifold replacement",
  van_repairs: "Commercial van mechanical repair",
  cooling: "Cooling system, water pump or thermostat",
  diagnostics: "Engine diagnostics (£50 — credited on same-visit repair)",
  cambelt: "Cambelt & water pump",
  wet_belt: "Wet belt replacement (free oil & filter service)",
  timing_chain: "Timing chain replacement",
  vag_engine_timing: "VW/Audi engine or timing",
  engine_rebuild: "Engine rebuild / replacement",
  other: "Other mechanical repair"
};

const replyTime = "within 30 minutes, Mon–Sat 10am–6pm";
const warranty = "6 months or 10,000 miles, whichever comes first; exact cover confirmed in writing";
const payment = "Pay by debit card or bank transfer";
const reviewSummary = "5.0 from 20 Google reviews";
const recoveryOffer = "Free recovery within 10 miles of B11 on engine rebuilds · UK-wide recovery quoted upfront";
const diagOffer = "£50 diagnostic credited in full against any repair booked on the same visit";
const sameDayOffer = "Same-day turnaround available on routine servicing, brakes, diagnostics, clutches, cambelts, suspension, wheel bearings and MOT failure repairs, subject to parts and booking";

const sameDayJobs = new Set(["servicing_repair", "brakes", "diagnostics", "clutch", "cambelt", "suspension", "mot_repairs"]);

function quoteForm({ job, jobLabel = jobs[job], id = "quote", business, whatsapp, engine = false, standardWarranty = false, sameDay = false }) {
  const field = (name, label, control, full = false) => {
    const fieldId = id + "-" + name;
    return `<div class="quote-field${full ? " quote-field-full" : ""}"><label for="${fieldId}">${label}</label>${control.replace("FIELD_ID", fieldId)}<span class="quote-error" id="${fieldId}-error" hidden></span></div>`;
  };
  const options = Object.entries(jobs).map(([value, label]) =>
    `<option value="${value}"${value === job ? " selected" : ""}>${value === job ? jobLabel : label}</option>`).join("");
  const recoveryOptions = [
    ["drives", "Vehicle drives safely"],
    ["free_local_recovery", engine ? "Non-runner, free recovery within 10 miles of B11 if we rebuild the engine" : "Non-runner, recovery quoted upfront"],
    ["uk_recovery", "Non-runner, UK-wide recovery quoted upfront"]
  ].map(([value, label]) => `<option value="${value}">${label}</option>`).join("");
  const referralOptions = [
    ["", "Prefer not to say"],
    ["Google Search", "Google Search"],
    ["Google Maps", "Google Maps"],
    ["ChatGPT / AI assistant", "ChatGPT / AI assistant"],
    ["YouTube", "YouTube"],
    ["Returning customer / recommendation", "Returning customer / recommendation"],
    ["Other", "Other"]
  ].map(([value, label]) => `<option value="${value}">${label}</option>`).join("");

  const offers = ["£50 diagnostic credited on any same-visit repair"];
  if (engine) offers.push("Free recovery within 10 miles of B11 (rebuilds)");
  if (job === "wet_belt") offers.push("Free oil &amp; filter service with every wet belt");
  if (standardWarranty || ["wet_belt", "cambelt", "clutch", "timing_chain"].includes(job)) {
    offers.push("6 months or 10,000 miles warranty, subject to written job terms");
  }
  if (sameDay || sameDayJobs.has(job)) offers.push("Same-day on routine repairs, subject to parts and booking");

  return `<section class="section quote-section" id="${id}" aria-labelledby="${id}-heading">
    <div class="contact-card quote-card">
      <h2 id="${id}-heading">Get a free quote</h2>
      <p>We reply ${replyTime}. Messages after 6pm are answered from 10am.</p>
      <ul class="quote-offer-pills" aria-label="Workshop guarantees">
        ${offers.map(offer => `<li>${offer}</li>`).join("")}
      </ul>
      <form data-quote-form action="https://api.web3forms.com/submit" method="post" novalidate>
        <div class="quote-fields">
          ${field("registration", "Registration (required)", '<input id="FIELD_ID" name="registration" required maxlength="10" autocapitalize="characters" spellcheck="false" placeholder="e.g. AB12 CDE">')}
          ${field("name", "Name (required)", '<input id="FIELD_ID" name="name" autocomplete="name" required maxlength="100">')}
          ${field("phone", "Phone (required)", '<input id="FIELD_ID" name="phone" type="tel" autocomplete="tel" required maxlength="24">')}
          ${field("email", "Email (optional — for written quotes)", '<input id="FIELD_ID" name="email" type="email" autocomplete="email" maxlength="120">')}
          ${field("job", "Job", `<select id="FIELD_ID" name="job" required>${options}</select>`)}
          ${field("recovery", "Running status / recovery (optional)", `<select id="FIELD_ID" name="recovery">${recoveryOptions}</select>`)}
          ${field("mileage", "Mileage (optional)", '<input id="FIELD_ID" name="mileage" inputmode="numeric" maxlength="9">')}
          ${field("referral_source", "How did you find us? (optional)", `<select id="FIELD_ID" name="referral_source">${referralOptions}</select>`)}
          ${field("message", "Fault symptoms or job details (optional, up to 500 characters)", '<textarea id="FIELD_ID" name="message" rows="3" maxlength="500"></textarea>', true)}
        </div>
        <input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off">
        <button class="button button-primary" type="submit" disabled>Send quote request</button>
        <p class="quote-privacy">${payment}. We use your details to reply to your enquiry. <a href="/privacy/">Privacy &amp; cookies</a></p>
        <div class="quote-feedback" role="status" aria-live="polite" aria-atomic="true"></div>
        <template data-quote-success>Thanks – we'll reply within 30 minutes in opening hours. Need us now? <a data-contact-location="form" href="tel:${business.primaryTel}">Call ${business.primaryPhone}</a></template>
        <template data-quote-failure>We couldn't send your request. Your details are still here. Try again, <a data-contact-location="form" href="tel:${business.primaryTel}">call ${business.primaryPhone}</a> or <a data-contact-location="form" href="${whatsapp}">use WhatsApp</a>.</template>
      </form>
      <noscript><p>To get a quote, <a href="tel:${business.primaryTel}">call ${business.primaryPhone}</a> or <a href="${whatsapp}">use WhatsApp</a>.</p></noscript>
    </div>
  </section>`;
}

const trustOffers = {
  upfront: "UK-wide recovery quoted upfront (free within 10 miles of B11 on rebuilds)",
  rebuild: "Free 10-mile recovery from B11 (rebuilds) &amp; UK-wide quoted upfront",
  general: "Free 10-mile recovery from B11 on rebuilds",
  warranty: "6-month / 10,000-mile warranty",
  none: ""
};

function trustStrip(maps, offer = "general", coverage = "") {
  const items = [
    `<a href="${maps}">★ ${reviewSummary}</a>`,
    "Written price before work",
    trustOffers[offer],
    "Diagnostic credited on any same-visit repair",
    coverage || "Same-day routine repairs",
    "Sparkbrook B11 · Open Saturdays"
  ];
  return `<div class="trust-strip quote-trust"><span>${items.filter(Boolean).join(" · ")}</span></div>`;
}

function offerBand(beyondTenMiles = false) {
  const recoveryTitle = beyondTenMiles ? "Upfront recovery arranged" : "Free recovery within 10 miles";
  const recoveryBody = beyondTenMiles
    ? "Flatbed vehicle recovery from outside our 10-mile radius is quoted upfront before collection. Addresses within 10 miles of Sparkbrook B11 qualify for free recovery when booking an engine rebuild."
    : "Free collection within 10 miles of 56a Stratford Street North, Sparkbrook, Birmingham B11 1BP when you go ahead with an engine rebuild. UK-wide flatbed recovery quoted upfront.";
  return `<section class="section offer-band" aria-label="Workshop guarantees and offers">
    <div class="offer-grid">
      <article class="offer-card">
        <p class="offer-tag">Rebuilds &amp; non-runners</p>
        <h3>${recoveryTitle}</h3>
        <p>${recoveryBody}</p>
      </article>
      <article class="offer-card">
        <p class="offer-tag">Zero-risk diagnosis</p>
        <h3>£50 diagnostic credited on any repair</h3>
        <p>Snap-on fault finding and mechanical assessment is £50 — credited in full against any repair you book on the same visit.</p>
      </article>
      <article class="offer-card">
        <p class="offer-tag">4-ramp Birmingham workshop</p>
        <h3>Same-day routine repairs &amp; wet-belt bonus</h3>
        <p>${sameDayOffer}. Every wet belt includes a free oil and filter service.</p>
      </article>
      <article class="offer-card">
        <p class="offer-tag">Clear written terms</p>
        <h3>6-month / 10,000-mile warranty</h3>
        <p>Written quote agreed before work begins. Returning customers also get £15 off an oil and filter service booked within 12 months of any repair. ${payment}.</p>
      </article>
    </div>
  </section>`;
}

function nextSteps() {
  return '<section class="section next-steps"><h2>What happens next</h2><ol><li>Call, WhatsApp or send your reg</li><li>We reply within 30 minutes in opening hours, or book a diagnostic (credited in full against any same-visit repair)</li><li>Approve the written price before any work starts — pay by debit card or bank transfer</li></ol></section>';
}

module.exports = { quoteForm, trustStrip, offerBand, nextSteps, replyTime, warranty, payment, reviewSummary, recoveryOffer, diagOffer, sameDayOffer };
