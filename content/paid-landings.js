const wetBeltFacts = "Usually within 48 hours of drop-off, subject to parts and workshop availability · 6 months or 10,000 miles warranty";
const wetBeltPrompt = "Any warning lights:";

module.exports = {
  "wet-belt-replacement": {
    job: "a wet belt replacement",
    prompt: wetBeltPrompt,
    facts: "Free oil & filter service with every wet belt · " + wetBeltFacts
  },
  "ford-ecoboost-wet-belt-birmingham": {
    job: "a Ford 1.0 EcoBoost wet belt replacement",
    prompt: wetBeltPrompt,
    facts: wetBeltFacts
  },
  "ford-transit-ecoblue-wet-belt-birmingham": {
    job: "a Ford Transit 2.0 EcoBlue wet belt replacement",
    prompt: wetBeltPrompt,
    facts: wetBeltFacts
  },
  "peugeot-citroen-puretech-wet-belt-birmingham": {
    job: "a 1.2 PureTech wet belt replacement",
    prompt: wetBeltPrompt,
    facts: wetBeltFacts
  },
  "clutch-replacement": {
    ctaHeading: "Need your clutch replaced?",
    job: "a clutch replacement",
    prompt: "Symptoms (slipping, heavy pedal, noise):",
    facts: "Same-day on standard clutches, subject to parts and booking · Dual mass flywheels quoted by registration · 6 months or 10,000 miles warranty",
    showWorkshopMap: true
  },
  "gearbox-repairs": {
    ctaHeading: "Need your gearbox repaired or replaced?",
    job: "gearbox work",
    prompt: "Symptoms (whining, crunching, jumping out of gear):",
    facts: "Parts quoted by registration · 6 months or 10,000 miles warranty on the work",
    price: "Manual gearbox fitting labour from £315 · Automatic from £455 · Gearbox oil change labour from £45",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "dsg-service-birmingham": {
    ctaHeading: "Need your DSG gearbox serviced?",
    job: "a DSG gearbox service",
    prompt: "Car, year and mileage:",
    facts: "Same-day DSG servicing, subject to parts and booking · Genuine or OEM-equivalent fluid and filter",
    price: "6-speed DSG service £279 · 7-speed DSG & S tronic quoted by registration",
    showWorkshopMap: true
  },
  "mot-failure-repairs": {
    job: "MOT failure repairs",
    prompt: "I can send my MOT failure sheet:",
    facts: "Same-day on routine MOT failure repairs, subject to parts and booking · We fix MOT failures before your retest elsewhere",
    price: "Wishbone fitting labour from £70 · Drop links from £40 · Shocks & springs from £55",
    showStandardWarranty: true
  },
  "brakes": {
    ctaHeading: "Need your brakes sorted?",
    job: "brake work",
    prompt: "Symptoms (squealing, grinding, soft pedal, warning light):",
    facts: "Same-day on routine brake work, subject to parts and booking · Parts priced by registration · 6 months or 10,000 miles warranty on the work",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "suspension-steering-repairs": {
    ctaHeading: "Need a suspension or steering repair?",
    job: "suspension repairs",
    prompt: "Symptoms (knocking, clunking, MOT advisory):",
    facts: "Same-day on routine suspension repairs, subject to parts and booking · Parts priced by registration · 6 months or 10,000 miles warranty on the work",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "battery-starter-alternator-repairs": {
    ctaHeading: "Need a starter motor or alternator replacement?",
    job: "a starter motor or alternator replacement",
    prompt: "Symptoms (clicking, slow cranking, battery light):",
    price: "Alternator & starter motor replacement · Labour from £70 · Same day · Parts priced to your reg",
    facts: "Same-day on starter motors and alternators, subject to parts and booking · Parts priced by registration · 6-month / 10,000-mile warranty",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "wheel-bearing-replacement": {
    ctaHeading: "Need a wheel bearing replaced?",
    job: "a wheel bearing replacement",
    prompt: "Which corner is noisy:",
    facts: "Same-day available, subject to parts and booking · 6 months or 10,000 miles warranty on the work",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "cambelt-replacement-birmingham": {
    job: "a cambelt and water pump replacement",
    prompt: "Last cambelt change (date or miles, if known):",
    facts: "Same-day on routine cambelt changes, subject to parts and booking",
    showWorkshopMap: true
  }
};
