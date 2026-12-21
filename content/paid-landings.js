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
    facts: "4-ramp Sparkbrook B11 workshop · OE-spec wet belt kit & tensioner · " + wetBeltFacts,
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "ford-transit-ecoblue-wet-belt-birmingham": {
    job: "a Ford Transit 2.0 EcoBlue wet belt replacement",
    prompt: wetBeltPrompt,
    facts: "4-ramp Sparkbrook B11 workshop · Free oil & filter service included · " + wetBeltFacts,
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "peugeot-citroen-puretech-wet-belt-birmingham": {
    job: "a 1.2 PureTech wet belt replacement",
    prompt: wetBeltPrompt,
    facts: wetBeltFacts
  },
  "clutch-replacement": {
    ctaHeading: "Need a clutch or dual-mass flywheel replaced?",
    job: "a clutch and dual-mass flywheel replacement",
    prompt: "Vehicle (car or van) & symptoms (slipping, heavy pedal, noise):",
    price: "Clutch kit fitted from £449 (small cars) · Dual-mass flywheels & commercial vans quoted by reg",
    facts: "Cars & vans (Transit, Custom, Vivaro, Sprinter) · OE-spec clutch & DMF kits · £70/hr labour · 6 months or 10,000 miles warranty",
    showWorkshopMap: true
  },
  "gearbox-repairs": {
    ctaHeading: "Need a replacement gearbox fitted or gearbox oil change?",
    job: "a gearbox replacement or gearbox oil change",
    prompt: "Symptoms (whining, crunching, jumping out of gear):",
    facts: "Replacement fitting & gearbox oil changes (no internal rebuilds) · Parts quoted by registration · Written job terms confirmed before work",
    price: "Manual gearbox fitting labour from £315 · Automatic from £455 · Gearbox oil change labour from £45",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "dsg-service-birmingham": {
    ctaHeading: "Need a DSG service or gearbox oil change?",
    job: "a DSG gearbox service or gearbox oil change",
    prompt: "Car, year and gearbox type (wet-clutch DSG / auto / manual):",
    facts: "Same-day DSG & gearbox oil servicing, subject to parts and booking · Genuine or OEM-equivalent fluid and filter · Manual gearbox oil labour from £45",
    price: "6-speed wet-clutch DSG service £279 · 7-speed wet-clutch DSG, S tronic & gearbox oil changes quoted by reg",
    showWorkshopMap: true
  },
  "mot-failure-repairs": {
    job: "MOT failure repairs",
    prompt: "I can send my MOT failure sheet:",
    facts: "Same-day on routine MOT failure repairs, subject to parts and booking · We fix MOT failures before your retest elsewhere",
    price: "Brakes labour from £40/side · Wishbones from £70 · Wheel bearings from £70 · Exhausts from £55 · £70/hr labour",
    showStandardWarranty: true
  },
  "brakes": {
    ctaHeading: "Need your brake discs, pads or calipers sorted?",
    job: "brake discs, pads, calipers or pipe repairs",
    prompt: "Vehicle & symptoms (grinding, vibration, seized caliper, MOT fail):",
    price: "Brake fitting labour from £40 a side (parts quoted by reg)",
    facts: "Seized calipers, brake pipes & MOT brake failure repairs · Cars & commercial vans · Same-day available · Written job terms confirmed before work",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "suspension-steering-repairs": {
    ctaHeading: "Need a suspension or steering repair?",
    job: "suspension repairs",
    prompt: "Symptoms (knocking, clunking, MOT advisory):",
    facts: "Same-day on routine suspension repairs, subject to parts and booking · Parts priced by registration · Written job terms confirmed before work",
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
    ctaHeading: "Need a wheel bearing, driveshaft or CV joint replaced?",
    job: "a wheel bearing, driveshaft or CV joint replacement",
    prompt: "Symptoms (humming at speed, clicking on lock, vibration, MOT fail):",
    price: "Wheel bearing fitting labour from £70 · Driveshafts & CV joints quoted by reg",
    facts: "Same-day wheel bearings, hubs, driveshafts & CV joints, subject to parts and booking · Cars & vans · Written job terms confirmed before work",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "egr-valve-replacement-birmingham": {
    ctaHeading: "Need an EGR valve, cooler or intake manifold replaced?",
    job: "an EGR valve, EGR cooler or intake manifold replacement",
    prompt: "Fault codes or symptoms (EML, limp mode, coolant loss):",
    price: "Mechanical EGR valve & cooler replacement · £70/hr labour · £50 diagnostic credited on repair",
    facts: "OE-spec EGR valves, EGR coolers & intake manifolds · Cars & commercial vans · 6 months or 10,000 miles warranty",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "van-repairs-birmingham": {
    ctaHeading: "Need your commercial van repaired in Birmingham?",
    job: "commercial van mechanical repairs",
    prompt: "Van model & fault (clutch, brakes, bearing, gearbox, EcoBlue wet belt, MOT fail):",
    price: "Commercial van mechanical repairs · £70/hr labour · EcoBlue wet belt from £1,050",
    facts: "Transit, Custom, Vivaro, Sprinter & Transporter · 4-ramp Sparkbrook B11 workshop · Open Saturdays · 6 months or 10,000 miles warranty",
    showWorkshopMap: true,
    showStandardWarranty: true
  },
  "cambelt-replacement-birmingham": {
    job: "a cambelt and water pump replacement",
    prompt: "Last cambelt change (date or miles, if known):",
    facts: "Same-day routine cambelts, subject to parts & booking · 6-month / 10,000-mile warranty",
    showWorkshopMap: true,
    showStandardWarranty: true
  }
};
