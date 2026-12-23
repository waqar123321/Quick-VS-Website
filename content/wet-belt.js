const { priceCards, startingPrices, repairWarranty } = require("./landing-costs");

// Starting prices approved by the owner on 31 October 2026.
const service = {
  slug: 'wet-belt-replacement',
  title: 'Wet Belt Replacement in Birmingham',
  short: 'Ford EcoBoost from £850, Transit EcoBlue from £1,050 and PureTech from £650 — free oil & filter service included.',
  desc: 'Wet belt replacement in Birmingham: EcoBoost from £850, EcoBlue from £1,050, PureTech from £650. Free oil & filter service included, 6-month / 10k warranty.',
  metaTitle: 'Wet Belt Replacement Birmingham | Free Oil Service | QuickVS',
  related: [
    '/services/ford-ecoboost-wet-belt-birmingham/',
    '/services/ford-transit-ecoblue-wet-belt-birmingham/',
    '/services/peugeot-citroen-puretech-wet-belt-birmingham/',
    '/services/cambelt-replacement-birmingham/',
    '/services/engine-rebuild-birmingham/'
  ]
};

const engines = [
  { name: 'Ford 1.0 EcoBoost', makes: 'Fiesta · Focus · EcoSport · B-Max', price: '£850', label: 'Petrol wet belt', url: '/services/ford-ecoboost-wet-belt-birmingham/',
    detail: 'For the 1.0 EcoBoost engines that use a wet timing belt, including applicable Fiesta, Focus, EcoSport and B-Max models. Later versions can have a different timing layout, so the model badge alone is not enough.' },
  { name: 'Ford 2.0 EcoBlue', makes: 'Transit · Transit Custom', price: '£1,050', label: 'Diesel wet belt', url: '/services/ford-transit-ecoblue-wet-belt-birmingham/',
    detail: 'Wet belt replacement for applicable 2.0 EcoBlue Transit and Transit Custom vans. Tell us the mileage and how the van is used, along with its service history, so we can plan the right work.' },
  { name: '1.2 PureTech', makes: 'Peugeot · Citroën · DS · Vauxhall', price: '£650', label: 'Petrol wet belt', url: '/services/peugeot-citroen-puretech-wet-belt-birmingham/',
    detail: 'Wet-belt versions fitted to cars such as the Peugeot 208, 308 and 2008, Citroën C3 and C4, and selected Vauxhall Corsa, Crossland and Grandland models. We check the engine version before quoting.' }

];

const faqs = [
  ['When should a wet belt be replaced?', 'The interval depends on the engine, vehicle age and manufacturer’s current schedule. Send your registration, mileage and any belt replacement invoice so we can check the correct starting point. Do not wait for a warning light: a belt can deteriorate before there is an obvious driving problem.'],
  ['Does every EcoBoost or PureTech have a wet timing belt?', 'No. Some engine versions use a timing chain, and a wet oil-pump drive belt is a separate component. We identify the engine and timing layout before recommending the job. If you have a 1.5 EcoBoost or another version not listed above, send your registration for advice.'],
  ['How long does a wet belt replacement take?', "Usually within 48 hours of drop-off, subject to parts and workshop availability. We confirm timing when we quote, and extra checks can add time if there's oil-system debris or an oil-pressure fault."],
  ['Can you check a wet belt without removing it?', 'On applicable PureTech engines, an accessible section of the belt can be inspected and measured with the correct tool. Ford EcoBoost belts cannot be assessed in the same way. An accessible visual check does not reveal the entire belt or replace the manufacturer’s replacement schedule.'],
  ['Could my PureTech repair qualify for manufacturer support?', 'Some earlier PureTech engines may qualify for manufacturer support for certain belt-related faults, subject to the vehicle and service history. Check eligibility with the manufacturer before authorising a paid repair. We are an independent workshop; we cannot approve manufacturer claims.']
];

function render({ esc, breadcrumb, jumpMenu, business, maps, reviewSection, contactButtons, top, bottom, payment, whatsapp, facts, heroTrust }) {
  const buttons = location => contactButtons("wet_belt_" + location);
  return `<div class="wet-landing">
    <section class="wet-hero paid-landing-hero"><div class="wet-container wet-hero-grid"><div class="wet-hero-copy">
      ${breadcrumb}
      <p class="eyebrow" hidden>Quick Solution Vehicles · Sparkbrook</p>
      <h1>Ford &amp; PureTech wet belt replacement in Birmingham</h1>
      <p class="hero-offer">${engines.map(e => esc(e.name) + " from " + e.price).join(" · ")}</p>
      ${buttons('hero')}
      ${heroTrust}
      <p class="hero-facts">${esc(facts)}</p>
      <p class="cost-disclaimer">${startingPrices}</p>
      <p class="wet-hours">Mon–Sat, 10am–6pm <span aria-hidden="true">·</span> Sparkbrook, Birmingham B11</p>
    </div></div></section>
    ${jumpMenu([["#wet-prices", "Prices"], ["#wet-work", "What’s involved"], ["#wet-engines", "Your engine"], ["#wet-reviews", "Reviews"], ["#wet-questions", "FAQs"], ["#wet-quote", "Get a quote", true]], "On this page", true)}
    ${top}
    <section class="wet-section wet-container" id="wet-prices"><div class="wet-heading"><p class="section-kicker">Clear starting prices · Free oil &amp; filter service included</p><h2>Ford &amp; PureTech wet belt replacement cost</h2><p>Choose your engine below — Fiesta, Focus, Transit, Transit Custom, Peugeot, Citroën or Vauxhall. Every wet belt replacement includes a free oil and filter service. We confirm your exact written price within 30 minutes before booking.</p></div>
      ${priceCards(engines.map(e => ({ ...e, detail: e.makes, action: `<a href="${e.url}">View ${esc(e.name)} page <span aria-hidden="true">→</span></a>` })), esc)}
      <p class="cost-disclaimer">${startingPrices}</p>
      <div class="wet-included"><h3>Choose your dedicated wet belt engine page</h3>
        <p>This hub compares our three main belt-in-oil services side by side. For model-specific symptoms, oil pickup strainer checks and turnaround details, go straight to the dedicated Birmingham page for your engine:</p>
        <ul class="check-list"><li><a href="/services/ford-ecoboost-wet-belt-birmingham/">Ford 1.0 EcoBoost wet belt replacement in Birmingham (from £850)</a> — Fiesta, Focus, EcoSport, B-Max and C-Max petrol wet-belt engines.</li><li><a href="/services/ford-transit-ecoblue-wet-belt-birmingham/">Ford Transit &amp; Custom 2.0 EcoBlue wet belt replacement in Birmingham (from £1,050)</a> — Transit and Transit Custom 2.0 diesel commercial vans.</li><li><a href="/services/peugeot-citroen-puretech-wet-belt-birmingham/">Peugeot, Citroën, DS &amp; Vauxhall 1.2 PureTech wet belt replacement in Birmingham (from £650)</a> — 208, 308, 2008, C3, C4, Corsa and Crossland 1.2 wet-belt engines.</li></ul>
      </div>
      <aside class="wet-warning"><div class="wet-warning-mark" aria-hidden="true">!</div><div><h3>Oil-pressure warning or a suspected belt failure?</h3><p>Stop safely and switch the engine off. Do not keep restarting it. Call us before arranging delivery: our £50 diagnostic fee is credited in full against any repair booked on the same visit, and if an engine rebuild is needed, recovery is free within 10 miles of Sparkbrook B11 (UK-wide recovery quoted upfront).</p><a class="text-link" href="/services/engine-diagnostics/">Read about engine diagnosis and assessment <span aria-hidden="true">→</span></a></div></aside>
      <div class="wet-included"><h3>What's included in the price</h3>
        <ul class="check-list"><li>Timing belt and applicable oil-pump drive belt.</li><li>Tensioners, seals and required fixings for your engine.</li><li><strong>Free oil and filter service</strong> with correct-specification oil and a new filter.</li></ul>
        <p>Usually completed within 48 hours of drop-off (subject to parts and workshop availability) · 6 months or 10,000 miles warranty</p>
        <p>Warranty: ${repairWarranty}.</p><p>${payment}.</p></div>
      <p class="wet-price-note">Starting prices are for planned wet belt replacement on applicable engines. An existing oil-pressure fault, failed belt or engine damage needs a separate assessment. Any additional work is agreed with you first.</p>
    </section>
    <section class="wet-soft" id="wet-work"><div class="wet-container wet-section"><div class="wet-heading"><p class="section-kicker">The job, explained</p><h2>More than changing a belt</h2><p>A wet timing belt runs inside the engine oil. If it starts to break down, belt material can collect in the oil system. The replacement needs to account for that, as well as the timing itself.</p></div>
      <div class="wet-work-grid">
      <ol class="wet-steps"><li><span aria-hidden="true">01</span><div><h3>Confirm the engine and the job</h3><p>We check the vehicle details, service history and any symptoms. Planned replacement and a belt-related breakdown need different repair plans.</p></div></li><li><span aria-hidden="true">02</span><div><h3>Replace the right components</h3><p>The timing belt, applicable oil-pump drive belt, tensioners, seals and required fixings are identified for your engine. Your quote confirms the parts and work involved.</p></div></li><li><span aria-hidden="true">03</span><div><h3>Check the oil system</h3><p>The oil pickup and relevant lubrication components need attention where belt debris is present. Blockages or wear can require further cleaning, testing or replacement.</p></div></li><li><span aria-hidden="true">04</span><div><h3>Refill and check</h3><p>Correct-specification oil and a new filter form part of the repair. Timing, sealing and the relevant running checks are completed before handover.</p></div></li></ol></div>
    </div></section>
    <section class="wet-section wet-container" id="wet-engines"><div class="wet-heading"><p class="section-kicker">Cars and vans</p><h2>Which engine do you have?</h2><p>These are the main wet-belt applications we cover. A registration check helps us avoid quoting for the wrong engine version.</p></div><div class="wet-engine-list">${engines.map(e => `<article><h3><a href="${e.url}">${e.name}</a></h3><p>${e.detail}</p><p><a class="text-link" href="${e.url}">View ${e.name} wet belt details →</a></p></article>`).join('')}</div><p class="wet-inline-help">Not sure? <a data-contact-location="wet_belt_identify" href="${whatsapp}">Send us your registration</a> or read our <a href="/blog/ford-ecoboost-wet-belt-cost-warning-signs/">EcoBoost wet belt guide</a> and <a href="/blog/ford-transit-custom-ecoblue-wet-belt-failure-guide/">Transit EcoBlue failure guide</a>. Dry cambelt? See <a href="/services/cambelt-replacement-birmingham/">cambelt replacement.</a></p>
    </section>
    <div id="wet-reviews">${reviewSection()}</div>
    <section class="wet-soft" id="wet-questions"><div class="wet-container wet-section wet-faq-grid"><div class="wet-heading"><p class="section-kicker">Before you book</p><h2>A few useful answers</h2><p>Unsure about your service history or a warning light? Tell us what you know when you get in touch.</p></div><div class="faq-list">${faqs.map(([q,a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>
    <section class="wet-section wet-container" id="wet-quote"><div class="wet-booking"><div><p class="section-kicker">Talk to the workshop</p><h2>Get a quote for your wet belt</h2><p>Send your registration, mileage and any warning lights or symptoms. If you have a service history or an earlier quote, include that too. We’ll confirm the next step for your vehicle.</p>${buttons('booking')}<p class="wet-email">Prefer email? <a href="mailto:${business.email}?subject=Wet%20belt%20replacement%20quote">${business.email}</a></p></div><div class="wet-visit"><h3>Visit Quick Solution Vehicles</h3><p>${business.address}</p><p>${business.hours}</p><a href="${maps}" data-contact-location="wet_belt_visit">Directions to the workshop <span aria-hidden="true">↗</span></a><p class="wet-local">Serving drivers from Birmingham, Solihull and across the West Midlands.</p></div></div></section>
    ${bottom}
  </div>`;
}

module.exports = { service, engines, faqs, render };

