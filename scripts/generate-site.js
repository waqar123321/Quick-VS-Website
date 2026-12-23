const fs = require("fs");
const costs = require("../content/landing-costs");
const mobileSections = require("../content/mobile-service-sections");
const path = require("path");
const { contentForDateComparison, stripInternalComments } = require("./performance-html");
const { sourceRoot: root, publicRoot, preparePublicOutput } = require("./public-output");

const updateBaseline = process.argv.includes("--update-baseline");
const output = updateBaseline ? root : publicRoot;
const today = new Date().toISOString().slice(0, 10);
const siteUrl = "https://quickvs.com";
const photos = require("../content/workshop-photos.json");
const serviceNavigation = require("../content/service-navigation");
const { quoteForm, trustStrip, offerBand, nextSteps, replyTime, warranty, payment, reviewSummary } = require("../content/enquiry");
const growthServices = require("../content/growth-services");
const paidLandings = require("../content/paid-landings");
const areaPages = require("../content/areas");
const servicingPlans = require("../content/servicing-plans");
const oilServicePrice = servicingPlans.oilAndFilter.price;
const fullServicePrice = servicingPlans.full.price;
const heroImage = siteUrl + photos["0441"].fallback;
const showHolidayBanner = true;

function socialPhotoForPath(pathname) {
  if (/bmw|severe-engine-block-damage|edgbaston-harborne-moseley|oldbury-smethwick-quinton/.test(pathname)) return photos["5842"];
  if (/transit/.test(pathname)) return photos["0423"];
  if (/wet-belt|ecoboost|puretech/.test(pathname)) return photos["0429"];
  if (/dsg-service/.test(pathname)) return photos["2148"] || photos["5291"];
  if (/vw-audi|timing-chain/.test(pathname)) return photos["5291"];
  if (/clutch-replacement/.test(pathname)) return photos["2364"] || photos["0441"];
  if (/van-repairs/.test(pathname)) return photos["0839"];
  if (/jlr|land-rover|range-rover|ingenium/.test(pathname)) {
    return photos["2185"] || Object.values(photos).find(p => /jlr|range-rover|land-rover|ingenium/.test(p.slug)) || photos["0438"];
  }
  return photos["0441"];
}

const business = {
  legalName: "Quick Solution Vehicles LTD",
  name: "Quick Solution Vehicles",
  address: "56a Stratford Street North, Sparkbrook, Birmingham, B11 1BP, United Kingdom",
  streetAddress: "56a Stratford Street North",
  locality: "Sparkbrook",
  city: "Birmingham",
  postcode: "B11 1BP",
  country: "United Kingdom",
  primaryPhone: "07522 179040",
  primaryTel: "+447522179040",
  email: "info@quickvs.com",
  hours: "Monday-Saturday 10:00-18:00. Closed Sundays.",
  companiesHouse: "16525397",
  incorporated: "June 2025",
  warranty,
  timeframe: "1-3 weeks depending on parts availability and damage extent"
};

const areas = [
  "Birmingham",
  "Sparkbrook",
  "B11",
  "Solihull",
  "Edgbaston",
  "Harborne",
  "Moseley",
  "Selly Oak",
  "Hall Green",
  "Quinton",
  "Oldbury",
  "Smethwick",
  "Bearwood",
  "Sutton Coldfield",
  "Bromsgrove",
  "Dudley",
  "Tipton",
  "Walsall",
  "Sandwell",
  "Coventry",
  "Wolverhampton",
  "West Bromwich"
];

const nav = [
  ["Home", "/"], ["Services", "/services/"],
  ["Servicing", "/services/servicing/"],
  ["Brakes", "/services/brakes/"],
  ["MOT Repairs", "/services/mot-failure-repairs/"],
  ["Engine Rebuilds", "/services/engine-rebuild-birmingham/"],
  ["Pricing", "/pricing/"],
  ["Contact", "/contact/"]
];

const serviceMenuGroups = [
  ["Everyday garage jobs", [
    ["Car servicing", "/services/servicing/"],
    ["Brakes, discs & calipers", "/services/brakes/"],
    ["Suspension & wishbones", "/services/suspension-steering-repairs/"],
    ["MOT failure repairs", "/services/mot-failure-repairs/"],
    ["Clutch & flywheel", "/services/clutch-replacement/"],
    ["Gearbox replacement & oil changes", "/services/gearbox-repairs/"],
    ["DSG & gearbox oil service (£279)", "/services/dsg-service-birmingham/"],
    ["Wheel bearings & driveshafts", "/services/wheel-bearing-replacement/"],
    ["Commercial van repairs", "/services/van-repairs-birmingham/"],
    ["Diagnostics (£50)", "/services/engine-diagnostics/"],
    ["Customer-supplied tyre fitting", "/services/customer-supplied-tyre-fitting/"]
  ]],
  ["Wet belts, chains & cambelts", [
    ["Wet belt replacement hub", "/services/wet-belt-replacement/"],
    ["Ford 1.0 EcoBoost wet belt", "/services/ford-ecoboost-wet-belt-birmingham/"],
    ["Ford Transit 2.0 EcoBlue wet belt", "/services/ford-transit-ecoblue-wet-belt-birmingham/"],
    ["1.2 PureTech wet belt", "/services/peugeot-citroen-puretech-wet-belt-birmingham/"],
    ["Timing chains", "/services/timing-chain-replacement/"],
    ["Cambelt & water pump", "/services/cambelt-replacement-birmingham/"],
    ["VW Group engine & timing", "/services/vw-audi-engine-repairs-birmingham/"]
  ]],
  ["Mechanical & brand specialists", [
    ["Independent BMW specialist", "/services/bmw-specialist-birmingham/"],
    ["Independent Land Rover & Jaguar", "/services/land-rover-jaguar-specialist-birmingham/"],
    ["Cooling, water pumps & thermostats", "/services/cooling-system-repairs/"],
    ["Head gasket repair", "/services/head-gasket-repair-birmingham/"],
    ["Battery, starter & alternator", "/services/battery-starter-alternator-repairs/"],
    ["Diesel injector repairs", "/services/diesel-injector-repairs/"],
    ["Exhaust repairs", "/services/exhaust-repairs/"],
    ["EGR valve & cooler replacement", "/services/egr-valve-replacement-birmingham/"],
    ["DPF & EGR faults", "/services/dpf-egr-emissions/"],
    ["Trade & warranty repairs", "/services/trade-warranty-repairs/"]
  ]],
  ["Engine rebuild specialists", [
    ["Engine rebuilds Birmingham", "/services/engine-rebuild-birmingham/"],
    ["UK-wide rebuilds & recovery", "/services/uk-nationwide-engine-rebuild-recovery/"],
    ["JLR 2.0 Ingenium rebuild", "/services/jlr-ingenium-engine-rebuild/"],
    ["JLR 3.0 TDV6 & SDV6 rebuild", "/services/jlr-tdv6-sdv6-engine-rebuild-uk/"],
    ["Range Rover rebuilds", "/services/range-rover-engine-rebuild/"],
    ["BMW N47 rebuild", "/services/bmw-n47-engine-rebuild/"],
    ["BMW N57 rebuild", "/services/bmw-n57-engine-rebuild/"],
    ["Ford Transit EcoBlue rebuild", "/services/ford-transit-ecoblue-engine-rebuild-uk/"],
    ["All-makes car & van engines", "/services/all-makes-engine-rebuilds/"],
    ["Performance & prestige", "/services/performance-engine-rebuilds/"],
    ["Used engines supplied & fitted", "/services/used-engine-supply-and-fit-birmingham/"],
    ["Rebuild process & options", "/services/engine-rebuilds/"]
  ]]
];

const coreLinks = [
  ["BMW N47 engine rebuild", "/services/bmw-n47-engine-rebuild/"],
  ["BMW N57 engine rebuild", "/services/bmw-n57-engine-rebuild/"],
  ["JLR Ingenium engine rebuild", "/services/jlr-ingenium-engine-rebuild/"],
  ["Range Rover engine rebuild", "/services/range-rover-engine-rebuild/"],
  ["Engine rebuilds Birmingham", "/services/engine-rebuild-birmingham/"]
];

const generalServices = [
  {
    slug: "engine-rebuilds",
    title: "Engine Rebuild Process & Repair Options in Birmingham",
    short: "Petrol and diesel engine rebuilds where rebuilding is commercially sensible.",
    desc: "Engine rebuilds in Birmingham for BMW, JLR, Range Rover and other petrol or diesel engines where repair makes commercial sense.",
    intro:
      "When an engine has failed, the expensive part is not just the repair. It is choosing the right repair. Quick Solution Vehicles inspects the fault, explains the damage and helps you decide whether a rebuild, replacement or further testing is the sensible route.",
    points: ["Strip-down inspection", "OEM-grade components where suitable", "Warranty included on rebuilds"],
    related: ["/services/bmw-n47-engine-rebuild/", "/services/jlr-ingenium-engine-rebuild/"]
  },
  {
    slug: "engine-diagnostics",
    title: "Engine Diagnostics in Birmingham",
    short: "Fault finding for warning lights, limp mode, smoke, no-start and poor running.",
    desc: "Engine diagnostics in Birmingham for warning lights, limp mode, misfires, smoke, no-start issues and serious mechanical faults.",
    intro:
      "Good repair work starts with the right diagnosis. We investigate warning lights, limp mode, poor running, smoke, overheating and no-start faults before parts are fitted or major labour begins.",
    points: ["Fault code and live data checks", "Mechanical checks where needed", "Clear findings before repair"],
    related: ["/services/battery-starter-alternator-repairs/", "/services/diesel-injector-repairs/", "/services/cooling-system-repairs/", "/services/engine-rebuilds/"]
  },
  {
    slug: "timing-chain-replacement",
    title: "Timing Chain Replacement in Birmingham",
    short: "Timing chains from £549 · BMW N47 from £1,195 · JLR Ingenium from £1,495.",
    desc: "Timing chain replacement in Birmingham: VW/Audi from £549, BMW N47 from £1,195, JLR Ingenium (Evoque & Discovery Sport) from £1,495. 6-month / 10k warranty.",
    intro:
      "Cold-start rattle or stretched timing chain? Speak straight to our Sparkbrook, Birmingham B11 workshop. We replace timing chains on VW/Audi TSI/TFSI (from £549), BMW N47 (from £1,195), JLR 2.0 Ingenium — including Range Rover Evoque & Discovery Sport (from £1,495) — plus BMW N57, Mercedes and all makes, backed by our 6-month / 10,000-mile written warranty.",
    points: ["VW/Audi from £549 · BMW N47 from £1,195 · JLR Ingenium from £1,495", "Full chain, guide and tensioner kits — written price agreed before work", "6-month / 10,000-mile warranty · £50 diagnostic credited on any same-visit repair"],
    related: ["/services/bmw-n47-engine-rebuild/", "/services/bmw-n57-engine-rebuild/", "/services/jlr-ingenium-engine-rebuild/", "/services/land-rover-jaguar-specialist-birmingham/"]
  },
  {
    slug: "clutch-replacement",
    title: "Clutch & Dual-Mass Flywheel Replacement in Birmingham",
    short: "Clutch & dual-mass flywheel (DMF) replacement from £449 (small cars) — cars & commercial vans.",
    desc: "Clutch and dual-mass flywheel (DMF) replacement in Sparkbrook, Birmingham for cars and commercial vans (Transit, Custom, Vivaro, Sprinter), with OE-spec kits and 6-month / 10k warranty.",
    intro:
      "Clutch slipping, heavy pedal, rattling dual-mass flywheel or lost drive? Our 4-ramp Sparkbrook, Birmingham B11 workshop replaces clutches, concentric slave cylinders and dual-mass flywheels (DMF) on cars and commercial vans — including Ford Transit, Transit Custom, Vauxhall Vivaro and Mercedes Sprinter — using OE-spec kits at £70/hour mechanical labour, backed by a 6-month or 10,000-mile written warranty.",
    points: ["Small-car clutch kits fitted from £449 · DMF & commercial vans quoted by registration", "OE-spec clutch plates, pressure plates, slave cylinders & dual-mass flywheels", "£70/hr transparent mechanical labour · 6-month / 10,000-mile written warranty"],
    related: ["/services/gearbox-repairs/", "/services/van-repairs-birmingham/", "/services/engine-diagnostics/"]
  },
  {
    slug: "brakes",
    title: "Brake Discs, Pads & Caliper Repairs in Birmingham",
    short: "Brake discs, pads, calipers, brake pipes & van brakes — labour from £40 a side (parts by reg).",
    desc: "Brake disc, pad, caliper and brake pipe repairs in Sparkbrook, Birmingham for cars and commercial vans. Brake fitting labour from £40 a side (parts by reg).",
    intro:
      "Same-day front and rear brake discs and pads fitted at our 4-ramp Sparkbrook, Birmingham B11 workshop (brake fitting labour from £40 a side, parts confirmed by registration). We also replace seized brake calipers, corroded brake pipes, handbrake cables and MOT brake failure items for cars and commercial vans.",
    points: ["Front & rear discs & pads fitting (labour from £40 a side, parts by reg)", "Seized brake calipers, slider pins, flexi hoses & corroded brake pipes", "Cars & commercial vans (Transit, Custom, Vivaro, Sprinter) · Same-day MOT brake repairs"],
    related: ["/services/mot-failure-repairs/", "/services/suspension-steering-repairs/", "/services/wheel-bearing-replacement/", "/services/van-repairs-birmingham/"]
  },
  {
    slug: "suspension-steering-repairs",
    title: "Suspension, Wishbone and Steering Repairs in Birmingham",
    short: "Wishbones & control arms (labour from £70), drop links (from £40), shocks & springs (from £55).",
    desc: "Suspension and steering repairs in Sparkbrook, Birmingham, including wishbones, control arms, drop links, shocks, springs, bushes, ball joints and MOT failure repairs.",
    intro:
      "Knocking over bumps, vague steering, uneven tyre wear or a failed MOT suspension item? Quick Solution Vehicles inspects and replaces wishbones (control arms), drop links, ball joints, coil springs and shock absorbers at our Sparkbrook workshop. Wishbone fitting labour starts from £70, drop links from £40, and rear shocks/springs from £55 (parts confirmed by registration), with same-day turnaround available subject to parts and booking.",
    points: ["Wishbone / control arm fitting labour from £70 · Drop links from £40", "Coil springs & shock absorbers fitting labour from £55 (rear) / £90 (front)", "Same-day MOT suspension failure repairs (subject to parts & booking)"],
    related: ["/services/wheel-bearing-replacement/", "/services/mot-failure-repairs/", "/services/brakes/", "/services/servicing/"]
  },
  {
    slug: "gearbox-repairs",
    title: "Gearbox Replacement Fitting & Oil Changes in Birmingham",
    short: "Manual & automatic gearbox replacement fitting (from £315) & gearbox oil changes (from £45).",
    desc: "Gearbox replacement fitting, fault diagnosis and gearbox oil changes in Sparkbrook, Birmingham for whining, gear-selection faults and driveline issues.",
    intro:
      "If your gearbox whines, crunches or jumps out of gear, tell us when it happens. We diagnose clutch, linkage and driveline faults first, and carry out manual and automatic gearbox replacement fitting (labour from £315 manual, £455 automatic) and gearbox oil changes (from £45 labour). We do not carry out internal gearbox rebuilds.",
    points: ["Manual gearbox replacement fitting labour from £315 (auto from £455)", "Manual gearbox oil change labour from £45 · Clutch & flywheel checks combined", "Honest diagnosis before ordering a replacement gearbox"],
    related: ["/services/clutch-replacement/", "/services/dsg-service-birmingham/", "/services/engine-diagnostics/"]
  },
  {
    slug: "dpf-egr-emissions",
    title: "DPF, EGR and Emissions Investigation in Birmingham",
    short: "Diagnosis for DPF, EGR, boost, sensor and poor running faults.",
    desc: "DPF, EGR and emissions investigation in Birmingham for warning lights, limp mode, poor running, boost leaks and sensor faults.",
    intro:
      "Emissions faults are often misdiagnosed. We investigate DPF, EGR, boost, sensor and poor running issues so the repair is based on evidence rather than guesswork.",
    points: ["DPF and EGR diagnosis", "Boost and sensor checks", "No unnecessary parts advice"],
    related: ["/services/egr-valve-replacement-birmingham/", "/services/diesel-injector-repairs/", "/services/engine-diagnostics/", "/services/servicing/"]
  },
  {
    slug: "exhaust-repairs",
    title: "Exhaust Repairs in Birmingham",
    short: "Blowing exhausts, flexi pipes, replacement sections (labour from £55) & MOT repairs.",
    desc: "Exhaust repairs in Sparkbrook, Birmingham for blowing exhausts, loose components, corrosion and mechanical MOT failure items.",
    intro:
      "A louder exhaust, a rattle underneath the car or an exhaust-related MOT failure needs the source of the leak checked. Exhaust repair and section fitting labour starts from £55 (parts confirmed by registration), with same-day turnaround available subject to parts and booking.",
    points: ["Exhaust repair & section fitting labour from £55 (parts by reg)", "Flexi pipes, back boxes, clamps, hangers & leaking joints", "Same-day mechanical MOT exhaust failure repairs"],
    related: ["/services/mot-failure-repairs/", "/services/dpf-egr-emissions/", "/services/engine-diagnostics/"]
  },
  {
    slug: "servicing",
    title: "Vehicle Servicing in Birmingham",
    short: `Oil and filter from ${oilServicePrice}, full service from ${fullServicePrice} · £15 off for returning customers.`,
    desc: "Vehicle servicing in Birmingham for oil, filters, fluids, spark plugs and preventative maintenance. Returning customers get £15 off an oil & filter service within 12 months.",
    intro:
      "Regular servicing keeps small issues from becoming expensive ones. We carry out same-day oil, filter, fluid, plug and inspection work (subject to parts and booking) with clear advice on what needs attention now and what can wait. Returning customers receive £15 off an oil and filter service booked within 12 months of any repair.",
    points: ["Servicing prices include parts and labour", "Returning customers: £15 off an oil and filter service booked within 12 months of any repair", "Same-day turnaround available, subject to parts and booking"],
    related: ["/services/brakes/", "/services/suspension-steering-repairs/", "/services/cooling-system-repairs/", "/services/cambelt-replacement-birmingham/", "/services/engine-diagnostics/"]
  },
  {
    slug: "mot-failure-repairs",
    title: "MOT Failure Repairs in Birmingham",
    short: "Fast mechanical MOT repairs for brakes, wishbones, wheel bearings & exhausts (£70/hr labour).",
    desc: "MOT failure repairs in Birmingham for mechanical faults and advisories so customers can return for an MOT test elsewhere.",
    intro:
      "Send a photo of your MOT failure sheet on WhatsApp for a quote on mechanical failures or advisories.",
    points: ["Brakes, wishbones, springs, wheel bearings, exhausts & emissions", "Transparent £70/hour mechanical labour — written price before work", "Same-day turnaround on routine MOT items (subject to parts & booking)"],
    related: ["/services/brakes/", "/services/suspension-steering-repairs/", "/services/wheel-bearing-replacement/", "/services/exhaust-repairs/", "/services/cooling-system-repairs/", "/services/servicing/"]
  },
  {
    slug: "customer-supplied-tyre-fitting",
    title: "Customer-Supplied Tyre Fitting in Birmingham",
    short: "Tyre fitting only for tyres supplied by the customer.",
    desc: "Customer-supplied tyre fitting in Birmingham. Quick Solution Vehicles fits tyres supplied by customers and does not stock or sell tyres.",
    intro:
      "We can fit tyres supplied by the customer. We do not stock tyres and we do not sell tyres, so please arrange the correct tyres before booking fitting.",
    points: ["Customer supplies tyres", "Fitting only", "No tyre stock held"],
    related: ["/services/brakes/", "/contact/"]
  },
  {
    slug: "trade-warranty-repairs",
    title: "Trade and Warranty Company Repairs",
    short: "Mechanical repair work for trade customers and warranty companies.",
    desc: "Trade and warranty-company repair work for engine rebuilds, diagnostics and serious mechanical repairs, with UK-wide recovery support where funded by the customer.",
    intro:
      "We support trade customers and warranty companies with serious mechanical repair work, diagnostics and engine rebuild enquiries. UK-wide recovery can be arranged for suitable work where the customer funds recovery.",
    points: ["Trade repair support", "Warranty-company communication", "UK-wide recovery support"],
    related: ["/services/engine-rebuilds/", "/services/engine-diagnostics/"]
  }
];

const timingServices = require("../content/timing-services");
const wetBelt = require("../content/wet-belt");
generalServices.push(...require("../content/additional-services"), wetBelt.service, ...timingServices.services);

const specialistServices = [
  {
    slug: "bmw-n47-engine-rebuild",
    title: "BMW N47 Engine Rebuild Specialist in Birmingham",
    desc: "BMW N47 engine rebuilds and timing chain failure repair in Birmingham, with recovery support, OEM-grade parts and rebuild warranty.",
    keyword: "BMW N47 engine rebuild",
    opening:
      "BMW N47 engines are often booked in after chain rattle, non-start faults, oil pressure concerns or sudden engine failure. Quick Solution Vehicles helps owners understand whether timing chain repair, engine rebuild or further diagnosis is the sensible route before committing to major spend.",
    why:
      "The BMW N47 is well known for timing chain wear and chain-related failures. Damage can affect guides, tensioners, valves and internal components if the chain jumps or fails.",
    symptoms: ["Rattle from the rear of the engine", "Non-start after chain failure", "Engine management light or timing faults", "Poor running, smoke or loss of power", "Metal contamination in oil"],
    process: ["Initial symptom and fault-code assessment", "Mechanical testing where appropriate", "Strip-down and damage report", "Rebuild with OEM-grade components where commercially sensible", "Final checks before handover"],
    parts: "OEM-grade components are used where suitable. IWIS chain kits may be used where appropriate, but final parts choice depends on vehicle, availability and confirmed repair plan.",
    faqs: [
      ["Can an N47 timing chain failure be repaired?", "Often yes, but the engine must be inspected so the extent of damage is clear."],
      ["Do you replace N47 timing chains?", "Yes. We handle N47 timing chain replacement and chain-related engine repair."],
      ["Should I keep driving if the chain is rattling?", "No. Continuing to drive can increase the damage and cost."],
      ["How long does an N47 rebuild take?", `Typical rebuild timeframe is ${business.timeframe}.`],
      ["What warranty is included?", `Engine rebuilds include ${business.warranty}.`],
      ["Can you arrange recovery?", "Yes. We provide free recovery within 10 miles of Sparkbrook B11 when you go ahead with an engine rebuild, and UK-wide recovery is arranged with upfront pricing."]
    ],
    related: ["/services/bmw-n57-engine-rebuild/", "/services/timing-chain-replacement/", "/services/engine-diagnostics/"]
  },
  {
    slug: "bmw-n57-engine-rebuild",
    title: "BMW N57 Engine Rebuild Specialist in Birmingham",
    desc: "BMW N57 3.0 diesel engine rebuilds in Birmingham for serious mechanical faults, timing issues and rebuild assessment.",
    keyword: "BMW N57 engine rebuild",
    opening:
      "BMW N57 owners usually contact us when the car has a serious noise, poor running, oil pressure concern or suspected internal damage. We inspect the fault and explain whether rebuild, repair or replacement is the commercially sensible path.",
    why:
      "BMW N57 failures can involve timing components, oil-related damage, overheating, turbo-related issues or wear from high mileage and poor maintenance history.",
    symptoms: ["Heavy engine noise", "Timing-related fault codes", "Oil pressure warnings", "Smoke, misfire or poor running", "Non-start or seized engine"],
    process: ["Diagnostic assessment", "Oil and mechanical checks", "Strip-down if rebuild is viable", "Rebuild plan and parts approval", "Road test and final checks where possible"],
    parts: "We use OEM-grade components where suitable and agree the parts route before major work begins.",
    faqs: [
      ["Is an N57 worth rebuilding?", "It can be, depending on the vehicle value, damage extent and parts availability."],
      ["Do you inspect before quoting final cost?", "Yes. Final cost depends on confirmed internal damage."],
      ["Can you work with warranty companies?", "Yes, we handle trade and warranty-company repair work."],
      ["How long does an N57 rebuild take?", `Typical rebuild timeframe is ${business.timeframe}.`],
      ["What warranty is included?", `Engine rebuilds include ${business.warranty}.`],
      ["Can recovery be arranged?", "Yes. Recovery is free within 10 miles of Birmingham B11 when proceeding with an engine rebuild, and we arrange UK-wide recovery with clear upfront pricing."]
    ],
    related: ["/services/bmw-n47-engine-rebuild/", "/services/engine-rebuilds/", "/services/timing-chain-replacement/"]
  },
  {
    slug: "jlr-ingenium-engine-rebuild",
    title: "JLR Ingenium Engine Rebuild Specialist in Birmingham",
    desc: "JLR 2.0 Ingenium AJ200D/AJ200P engine rebuilds in Birmingham for timing chain, balance shaft, turbo and oil dilution faults. Call 07522 179040.",
    keyword: "JLR Ingenium engine rebuild",
    opening: "JLR Ingenium timing chain, balance shaft, turbo & oil dilution faults need an engine-specific diagnosis. We assess AJ200D diesel and AJ200P petrol engines, explain the damage and agree a repair or rebuild route before major work proceeds.",
    why: "The 2.0 Ingenium uses timing chains, not a wet timing belt. The diesel's rear-mounted chain, lubrication condition and associated internal components need assessment around the actual symptoms.",
    symptoms: ["Timing chain rattle", "Balance-shaft noise or whine", "Oil warning or rising oil level", "Turbo-related smoke or loss of power", "Non-start or internal damage"],
    process: ["Identify the engine and failure history", "Timing, lubrication and mechanical assessment", "Strip-down and damage confirmation where needed", "Agree parts and machining before rebuilding", "Final lubrication, cooling and running checks"],
    parts: "Components are selected for the fitted engine and the confirmed damage, with OEM-grade parts where suitable.",
    faqs: [
      ["Do Ingenium engines use wet timing belts?", "No. The 2.0 AJ200D diesel and AJ200P petrol are chain-driven. Wet-belt enquiries relate to other engine families."],
      ["Is the 2.2 TD4 an Ingenium engine?", "No. The older 2.2 TD4/SD4 is a separate family. We assess those engines through our all-makes rebuild service."],
      ["Can oil dilution damage the engine?", "Fuel dilution can compromise lubrication. The cause and any associated damage need assessment."],
      ["How long does an Ingenium rebuild take?", `Typical rebuild timeframe is ${business.timeframe}.`],
      ["What warranty is included?", `Engine rebuilds include ${business.warranty}.`]
    ],
    related: ["/services/all-makes-engine-rebuilds/", "/services/range-rover-engine-rebuild/", "/services/timing-chain-replacement/", "/services/dpf-egr-emissions/"]
  },
  {
    slug: "range-rover-engine-rebuild",
    title: "Range Rover Engine Rebuild Specialist in Birmingham",
    desc: "Range Rover engine rebuilds in Birmingham for serious mechanical faults, non-running vehicles and JLR-related engine failure.",
    keyword: "Range Rover engine rebuild specialist",
    opening:
      "Range Rover engine faults are rarely cheap, so diagnosis and repair planning matter. We help owners understand the fault, the likely damage and whether rebuild work is the right decision before major parts are ordered.",
    why:
      "Range Rover engine failures may relate to timing, lubrication, overheating, oil dilution, emissions-system issues or wear.",
    symptoms: ["Engine knock or rattle", "Oil pressure warning", "Smoke or loss of power", "Timing chain or lubrication concern", "Non-running vehicle"],
    process: ["Initial diagnosis", "Mechanical and oil checks", "Strip-down where rebuild is viable", "OEM-grade rebuild parts where suitable", "Warranty-backed handover"],
    parts: "OEM-grade components are used where suitable, with parts choices confirmed before major work starts.",
    faqs: [
      ["Do you rebuild Range Rover engines?", "Yes, where rebuilding is commercially sensible after inspection."],
      ["Can you arrange recovery for a non-running Range Rover?", "Yes. Recovery is free within 10 miles of Birmingham B11 when you book an engine rebuild, and UK-wide flatbed recovery is arranged with upfront pricing."],
      ["Do you work with warranty companies?", "Yes, we handle warranty-company repair work."],
      ["How long does a Range Rover rebuild take?", `Typical rebuild timeframe is ${business.timeframe}.`],
      ["What warranty is included?", `Engine rebuilds include ${business.warranty}.`],
      ["Do you give a fixed price online?", "No. Costs are confirmed after inspection because damage and parts requirements vary."]
    ],
    related: ["/services/jlr-ingenium-engine-rebuild/", "/services/engine-rebuilds/", "/services/engine-diagnostics/"]
  },
  {
    slug: "engine-rebuild-birmingham",
    title: "Engine Rebuild & Replacement Specialist in Birmingham",
    desc: "Engine rebuilds from £3,000 & used engine replacements from £1,395 in Sparkbrook, Birmingham. Free 10-mile B11 recovery, £50 diagnostic credited on repair.",
    keyword: "engine rebuild Birmingham",
    opening:
      "Engine failed, knocking or non-running? Speak straight to our 4-ramp Sparkbrook, Birmingham workshop for honest advice on rebuild vs replacement. Engine rebuilds start from £3,000 (JLR Ingenium from £3,500, BMW N47 from £3,250, BMW N57 from £4,200, TDV6/SDV6 from £4,750) and used engines supplied & fitted start from £1,395 — with FREE recovery within 10 miles of B11 1BP on rebuilds, UK-wide collection quoted upfront, and our £50 diagnostic credited in full against any repair booked on the same visit.",
    why:
      "Engines fail for many reasons: timing faults, lubrication problems, overheating, oil contamination, component wear or previous poor repairs. The correct route depends on the damage found during inspection.",
    symptoms: ["Knocking or rattling", "Smoke or overheating", "Oil pressure warnings", "Loss of compression", "Non-start or seized engine"],
    process: ["Initial checks", "Damage assessment", "Repair route and cost discussion", "Rebuild using suitable OEM-grade parts", "Final checks before return"],
    parts: "We use OEM-grade components where suitable and agree the parts plan before work proceeds.",
    faqs: [
      ["Is rebuilding cheaper than replacing an engine?", "Sometimes. It depends on the damage, vehicle value and parts availability."],
      ["Do you rebuild petrol and diesel engines?", "Yes, where rebuilding is commercially sensible."],
      ["Do you provide prices online?", "Yes. Our pricing page lists starting prices for selected engines. A final quote is confirmed after inspection."],
      ["How long does an engine rebuild take?", `Typical rebuild timeframe is ${business.timeframe}.`],
      ["What warranty is included?", `Engine rebuilds include ${business.warranty}.`],
      ["Can you recover the vehicle?", "Yes. Recovery is free within 10 miles of our Sparkbrook B11 workshop when you book an engine rebuild, and UK-wide recovery can be arranged with clear upfront pricing."]
    ],
    related: ["/services/engine-rebuilds/", "/services/engine-diagnostics/", "/contact/"]
  }
];


const landingPages = require("../content/landing-pages");
const serviceDetails = require("../content/service-details");
const guides = require("../content/guides");
const customerServices = [
  require("../content/bmw-specialist"),
  require("../content/jlr-specialist"),
  require("../content/head-gasket"),
  require("../content/used-engine"),
  ...growthServices
];
const allServices = [...landingPages, ...specialistServices, ...generalServices, ...customerServices];
const seoMetadata = require("../content/seo-metadata");
for (const service of allServices) {
  const meta = seoMetadata[service.slug];
  if (meta) { service.metaTitle = meta[0]; service.metaDescription = meta[1]; }
}
const rebuildSlugs = new Set(allServices.filter(s => Boolean(s.rebuild) || /rebuild/.test(s.slug)).map(s => s.slug));
const reviews = JSON.parse(fs.readFileSync(path.join(root, "content/reviews.json"), "utf8")).reviews;
const datesFile = path.join(root, "content/page-dates.json");
const dates = fs.existsSync(datesFile) ? JSON.parse(fs.readFileSync(datesFile, "utf8")) : {};
const sitePages = [];
const whatsapp = "https://wa.me/447522179040?text=Hi%20Quick%20Solution%20Vehicles,%20my%20reg%20is%20";
const maps = "https://maps.google.com/maps?cid=2157141621358514254";
const measurementId = "G-GEJR9VMEYV";

function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function urlFor(pathname) { return siteUrl + pathname; }
function jsonLd(value) { return '<script type="application/ld+json">\n' + JSON.stringify(value, null, 2).replace(/</g, "\\u003c") + "\n</script>"; }
const previousPublicHtml = new Map();
function snapshotPublicHtml(dir, prefix = "/") {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) snapshotPublicHtml(full, prefix + entry.name + "/");
    else if (entry.name === "index.html") previousPublicHtml.set(prefix, fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n"));
  }
}
function writePage(pathname, content) {
  const relativeFile = path.join(pathname.slice(1), "index.html");
  const file = path.join(output, relativeFile);
  const rootFallback = path.join(root, relativeFile);
  const previous = previousPublicHtml.get(pathname) || (fs.existsSync(rootFallback) ? fs.readFileSync(rootFallback, "utf8").replace(/\r\n/g, "\n") : null);
  content = stripInternalComments(content);
  if (!dates[pathname] || (previous && contentForDateComparison(previous) !== contentForDateComparison(content))) dates[pathname] = today;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
  sitePages.push(pathname);
}
function businessSchema() {
  const legalName = business.legalName;
  const offer = (name, price, pathname) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name, url: urlFor(pathname) },
    priceSpecification: { "@type": "PriceSpecification", minPrice: price, priceCurrency: "GBP" }
  });
  const schema = {
    "@context": "https://schema.org", "@type": "AutoRepair", "@id": urlFor("/#business"),
    name: legalName, legalName, url: urlFor("/"),
    logo: urlFor("/assets/qsv-logo.svg"), image: heroImage, telephone: business.primaryTel,
    email: business.email, address: { "@type": "PostalAddress", streetAddress: business.streetAddress,
      addressLocality: "Birmingham", addressRegion: "West Midlands", postalCode: business.postcode, addressCountry: "GB" },
    geo: { "@type": "GeoCoordinates", latitude: 52.4686661, longitude: -1.877204 },
    hasMap: maps,
    sameAs: [
      maps,
      "https://find-and-update.company-information.service.gov.uk/company/16525397",
      "https://birmingham.cylex-uk.co.uk/company/quick-solution-vehicles-ltd-29119915.html",
      "https://www.youtube.com/@QuickSolutionVehiclesLTD",
      "https://www.ebay.co.uk/usr/quickvs-parts"
    ],
    priceRange: "££", paymentAccepted: ["Debit Card", "Bank Transfer"],
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], opens: "10:00", closes: "18:00" }],
    areaServed: [...areas, "United Kingdom"],
    knowsAbout: [
      "Car servicing and general mechanical repairs",
      "Snap-on engine diagnostics",
      "Brake discs, pads and caliper repairs",
      "Clutch and dual-mass flywheel replacement",
      "Suspension, wishbones, shocks and springs",
      "Mechanical MOT failure repairs",
      "Commercial van mechanical repairs",
      "Timing chain replacement",
      "Cambelt and water pump replacement",
      "Wet timing belt replacement",
      "Ford 1.0 EcoBoost wet belt replacement",
      "Ford Transit 2.0 EcoBlue wet belt and engine rebuilds",
      "Peugeot and Citroen 1.2 PureTech wet belt replacement",
      "BMW N47, B47 and N57 timing chains and engine rebuilds",
      "JLR 2.0 Ingenium and 3.0 TDV6/SDV6 engine rebuilds",
      "VW, Audi, Skoda and SEAT engine, timing and 6-speed wet-clutch DSG servicing"
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Quick Solution Vehicles workshop services",
      itemListElement: [
        offer("Engine diagnostics (credited against same-visit repair)", 50, "/services/engine-diagnostics/"),
        offer("Oil and filter service", 79.95, "/services/servicing/"),
        offer("Interim car service", 100, "/services/servicing/"),
        offer("Full car service", 130, "/services/servicing/"),
        offer("Major car service", 150, "/services/servicing/"),
        offer("Brake pad fitting labour (per side)", 40, "/services/brakes/"),
        offer("Wishbone and control arm fitting labour", 70, "/services/suspension-steering-repairs/"),
        offer("Wheel bearing fitting labour", 70, "/services/wheel-bearing-replacement/"),
        offer("Standalone auxiliary-driven water pump fitting labour", 105, "/services/cooling-system-repairs/"),
        offer("6-speed wet-clutch DSG gearbox service", 279, "/services/dsg-service-birmingham/"),
        offer("Cambelt and water pump replacement (small petrol)", 299, "/services/cambelt-replacement-birmingham/"),
        offer("Cambelt and water pump replacement (VW/Audi 1.6/2.0 TDI)", 399, "/services/cambelt-replacement-birmingham/"),
        offer("Clutch kit fitted (small cars)", 449, "/services/clutch-replacement/"),
        offer("VW/Audi 1.2 and 1.4 TSI timing chain replacement", 549, "/services/timing-chain-replacement/"),
        offer("VW/Audi 1.8 and 2.0 TSI/TFSI timing chain replacement", 795, "/services/timing-chain-replacement/"),
        offer("BMW N47 timing chain replacement", 1195, "/services/timing-chain-replacement/"),
        offer("JLR 2.0 Ingenium diesel timing chain replacement", 1495, "/services/timing-chain-replacement/"),
        offer("1.2 PureTech wet belt replacement", 650, "/services/peugeot-citroen-puretech-wet-belt-birmingham/"),
        offer("Ford 1.0 EcoBoost wet belt replacement", 850, "/services/ford-ecoboost-wet-belt-birmingham/"),
        offer("Ford Transit 2.0 EcoBlue wet belt replacement", 1050, "/services/ford-transit-ecoblue-wet-belt-birmingham/"),
        offer("Used engine supplied and fitted", 1395, "/services/used-engine-supply-and-fit-birmingham/"),
        offer("Ford Transit 2.0 EcoBlue engine rebuild", 3000, "/services/ford-transit-ecoblue-engine-rebuild-uk/"),
        offer("BMW N47 engine rebuild", 3250, "/services/bmw-n47-engine-rebuild/"),
        offer("BMW B47 engine rebuild", 3500, "/services/all-makes-engine-rebuilds/"),
        offer("JLR 2.0 Ingenium engine rebuild", 3500, "/services/jlr-ingenium-engine-rebuild/"),
        offer("BMW N57 engine rebuild", 4200, "/services/bmw-n57-engine-rebuild/"),
        offer("JLR 3.0 TDV6 / SDV6 engine rebuild", 4750, "/services/jlr-tdv6-sdv6-engine-rebuild-uk/")
      ]
    },
    identifier: { "@type": "PropertyValue", propertyID: "Companies House", value: business.companiesHouse }
  };
  return schema;
}
function breadcrumbSchema(pathname, title) {
  const crumbs = [["Home","/"]];
  if (pathname.startsWith("/services/") && pathname !== "/services/") crumbs.push(["Services","/services/"]);
  if (pathname.startsWith("/blog/") && pathname !== "/blog/") crumbs.push(["Repair advice","/blog/"]);
  if (pathname.startsWith("/areas/") && pathname !== "/areas/") crumbs.push(["Areas covered","/areas/"]);
  if (pathname !== "/") crumbs.push([title,pathname]);
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([name,url], i) => ({
    "@type": "ListItem", position: i+1, name, item: urlFor(url) })) };
}
function faqSchema(faqs) { return { "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map(([name,text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: text.replace(/\[([^\]]+)\]\(\/[^\s)]+\)/g, "$1") } })) }; }
function serviceSchema(service) {
  const nationwide = Boolean(service.rebuild) || rebuildSlugs.has(service.slug) || service.slug === "trade-warranty-repairs" || service.slug === "used-engine-supply-and-fit-birmingham";
  return { "@context": "https://schema.org", "@type": "Service",
    "@id": urlFor("/services/" + service.slug + "/#service"), url: urlFor("/services/" + service.slug + "/"),
    name: service.title, description: service.metaDescription || service.desc,
    serviceType: service.keyword || service.title, provider: { "@id": urlFor("/#business") },
    areaServed: nationwide ? [...areas, "West Midlands", "United Kingdom"] : [...areas, "West Midlands"] };
}
function analyticsSnippet() {
  return '<script>\nwindow.dataLayer=window.dataLayer||[];\nfunction gtag(){dataLayer.push(arguments);}\n' +
    'gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",wait_for_update:500});\n' +
    'gtag("set","url_passthrough",true);\ngtag("set","ads_data_redaction",true);\n' +
    'window.qsvAnalyticsId="' + measurementId + '";\n' + "window.qsvConsentKey=\"qsv-analytics-consent-v2\";\ntry {\n  const choice=JSON.parse(localStorage.getItem(window.qsvConsentKey));\n  if (choice && typeof choice.analytics === \"boolean\" && choice.expiresAt > Date.now()) window.qsvSavedConsent=choice;\n} catch (_) {}\nif (!window.qsvSavedConsent) document.documentElement.setAttribute(\"data-consent-pending\",\"\");\n" + '</script>\n<script async src="https://www.googletagmanager.com/gtag/js?id=' + measurementId + '"></script>';
}
function serviceDropdown() {
  const groups = serviceMenuGroups.map(([heading, links]) =>
    '<div class="services-dropdown-group"><p class="services-dropdown-heading">'+esc(heading)+'</p><ul>'+
    links.map(([label, href]) => '<li><a href="'+href+'">'+esc(label)+'</a></li>').join('')+
    '</ul></div>'
  ).join('');
  return '<details class="services-nav-item" data-services-menu><summary>Workshop Services<span class="services-menu-chevron" aria-hidden="true"></span></summary>'+
    '<div class="services-dropdown"><div class="services-dropdown-grid">'+groups+'</div>'+
    '<a class="services-all-link" href="/services/">View all workshop services</a></div></details>';
}
function header(pathname) {
  return '<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header"><div class="header-inner">' +
    '<a class="brand" href="/" aria-label="Quick Solution Vehicles home"><img class="brand-logo" src="/assets/qsv-logo.svg" width="94" height="44" alt="Quick Solution Vehicles logo"><span><strong>Quick Solution Vehicles</strong><small>Car repairs &amp; engine rebuilds</small></span></a>' +
    '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-nav-toggle aria-label="Open navigation" hidden><span></span><span></span><span></span></button>' +
    '<a class="nav-fallback" href="/services/">Services</a>' +
    '<div class="nav-backdrop" data-nav-backdrop aria-hidden="true"></div>' +
    '<nav id="site-nav" class="site-nav" data-nav aria-label="Main navigation">' + nav.map(([label,href]) => href==="/services/" ? serviceDropdown() : '<a href="'+href+'"'+(href===pathname?' aria-current="page"':'')+'>'+label+'</a>').join("") +
    '</nav><div class="header-actions"><a class="button button-light" data-contact-location="header" href="tel:'+business.primaryTel+'">'+business.primaryPhone+'</a></div></div></header>';
}
function emailLink(className, label = "Email "+business.email) {
  return '<a'+(className ? ' class="'+className+'"' : '')+' href="mailto:'+business.email+'">'+label+'</a>';
}
function contactButtons(location = "content", quoteHref = "/contact/#quote", messageLink = whatsapp, showEmail = false) {
  return '<div class="contact-actions call-first"><a class="button button-primary" data-contact-location="'+location+'" href="tel:'+business.primaryTel+'">Call '+business.primaryPhone+'</a>' +
    '<a class="button button-whatsapp" data-contact-location="'+location+'" href="'+messageLink+'">WhatsApp</a>' +
    '<a class="button button-quote" data-contact-location="'+location+'" href="'+quoteHref+'">Get a free quote</a>'+(showEmail ? emailLink("button button-light", "Email us") : "")+'</div>';
}
const quotePages = new Set(["/", "/contact/", "/pricing/"]);
function form(job = "servicing_repair", id, context = {}) { return quoteForm({ job, id, business, whatsapp, ...context }); }
function holidayBanner(quoteHref, messageLink) {
  if (!showHolidayBanner) return "";
  return '<div class="holiday-banner" role="region" aria-label="Festive booking notice"><p>Festive hours: booking early January slots now — send your registration on <a data-contact-location="holiday_banner" href="'+messageLink+'">WhatsApp</a> or via our <a data-contact-location="holiday_banner" href="'+quoteHref+'">quote form</a> and we&#39;ll confirm your slot.</p></div>';
}
function workshopLocationMap(location) {
  const contactLocation = location ? ' data-contact-location="'+esc(location)+'"' : "";
  return '<figure class="contact-map"><a href="'+maps+'"'+contactLocation+' aria-label="Open workshop location in Google Maps"><picture><source type="image/webp" srcset="/assets/workshop-location-map.webp 640w" sizes="(max-width: 760px) calc(100vw - 36px), 640px"><img src="/assets/workshop-location-map.png" width="640" height="320" loading="lazy" decoding="async" alt="Location map showing the workshop on Stratford Street North, Sparkbrook"></picture></a><figcaption>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · Humanitarian map style</figcaption></figure>';
}
function footer(quoteHref, hasJumpMenu, messageLink) {
  const repairLinks = [
    ["Servicing", "servicing"], ["Brakes", "brakes"], ["Suspension & wishbones", "suspension-steering-repairs"],
    ["MOT repairs", "mot-failure-repairs"], ["Clutch", "clutch-replacement"], ["Gearbox replacement", "gearbox-repairs"],
    ["Timing chains", "timing-chain-replacement"], ["Wet belts", wetBelt.service.slug], ["Cambelt", timingServices.cambeltSlug], ["Engine rebuilds", "engine-rebuild-birmingham"]
  ];
  const companyLinks = [
    ["About", "/about/"], ["Pricing", "/pricing/"], ["Areas we cover", "/areas/"], ["Reviews", "/testimonials/"],
    ["Repair advice", "/blog/"], ["Contact", "/contact/"], ["Privacy & cookies", "/privacy/"]
  ];
  const links = entries => entries.map(([label, href]) => '<li><a href="'+href+'">'+esc(label)+'</a></li>').join("");
  const repairGuides = guides.map(({ title, slug }) => [title, "/blog/"+slug+"/"]);
  const areaLinks = areaPages.map(({ name, slug }) => [name, "/areas/"+slug+"/"]);
  const directory = allServices.map(s => [s.title.replace(/(?: in|,) Birmingham| Birmingham$/, ""), "/services/"+s.slug+"/"]);
  return '<footer class="site-footer"><div class="footer-main"><div class="footer-grid">'+
    '<div class="footer-contact"><h2>'+business.legalName+'</h2><ul class="footer-contact-links"><li><a data-contact-location="footer" href="tel:'+business.primaryTel+'">'+business.primaryPhone+'</a></li><li><a data-contact-location="footer" href="'+messageLink+'">WhatsApp</a></li><li><a href="mailto:'+business.email+'">'+business.email+'</a></li></ul><address>'+business.address+'</address><p>'+business.hours+'</p><a class="text-link" href="'+maps+'">Directions</a></div>'+
    '<div class="footer-column"><h3>Popular repairs</h3><ul>'+links(repairLinks.map(([label, slug]) => [label, "/services/"+slug+"/"]))+'</ul><a class="text-link" href="/services/">All services →</a></div>'+
    '<div class="footer-column"><h3>Company</h3><ul>'+links(companyLinks)+'<li><button class="cookie-settings" type="button" data-cookie-settings>Cookie settings</button></li></ul></div>'+
    '</div><details class="footer-directory"><summary>All services &amp; areas</summary><ul>'+links(directory)+'</ul><h3>West Midlands areas</h3><ul>'+links(areaLinks)+'</ul><h3>Repair guides</h3><ul>'+links(repairGuides)+'</ul></details></div>'+
    '<div class="footer-bottom">&copy; <span data-year>2026</span> '+business.legalName+' · Company No. '+business.companiesHouse+' · <a href="/sitemap.xml">Sitemap</a></div></footer></div>'+
    '<div class="mobile-dock">' +
    (hasJumpMenu ? '<a class="back-to-top" href="#top" hidden><span aria-hidden="true">↑</span> Back to top</a>' : '') +
    '<section class="consent-panel" data-consent-panel hidden aria-labelledby="consent-title"><h2 id="consent-title">Analytics and ad measurement cookies</h2><p>We use optional cookies to measure website use and Google Ads enquiries. <a href="/privacy/">Privacy &amp; cookies</a></p><div class="consent-actions"><button type="button" data-consent="accept">Accept</button><button type="button" data-consent="reject">Reject</button></div></section>' +
    '<div class="mobile-call-bar" aria-label="Contact the workshop"><a data-contact-location="mobile_bar" aria-label="Call '+business.primaryPhone+'" href="tel:'+business.primaryTel+'">Call</a><a data-contact-location="mobile_bar" class="mobile-whatsapp" href="'+messageLink+'">WhatsApp</a><a class="mobile-quote" data-contact-location="sticky" aria-label="Get a free quote" href="'+quoteHref+'">Quote</a></div></div>';
}
const jumpLabels = new Map([
  ["Engine rebuild starting prices", "Rebuild prices"],
  ["Engine replacement cost", "Replacement prices"],
  ["Timing chain replacement cost", "Chain prices"],
  ["Cambelt replacement cost", "Cambelt prices"],
  ["Clutch replacement cost", "Clutch prices"],
  ["Engines we commonly see", "Engine types"],
  ["Chain rattle needs an engine-specific diagnosis", "Chain rattle"],
  ["Replacement scope and damage checks", "Repair scope"],
  ["Lubrication and handover checks", "Final checks"],
  ["What happens next", "Next steps"],
  ["Before you book", "FAQs"],
  ["Five-star Google reviews", "Reviews"],
  ["Inside our Birmingham workshop", "Workshop photos"],
  ["Workshop inspection in pictures", "Workshop photos"],
  ["BMW X5 M: damage uncovered during strip-down", "Workshop photos"],
  ["A non-start does not always mean a new battery", "Non-start checks"],
  ["Replacement matched to your vehicle", "Correct parts"],
  ["When the engine turns but will not start", "Cranking faults"],
  ["N47 chain damage and lubrication assessment", "N47 checks"],
  ["N57 bottom-end, turbo and cooling checks", "N57 checks"],
  ["Chain repair and internal damage are separate questions", "Internal damage"],
  ["Assess the lubrication concern as well as the damage", "Oil pressure"],
  ["Noise, vibration and pulling under braking", "Brake symptoms"],
  ["Front and rear brake discs and pads fitted in Birmingham", "Discs & pads"],
  ["Seized brake calipers, brake pipes and commercial van brakes", "Calipers & van brakes"],
  ["Condition checks and the agreed repair", "Brake checks"],
  ["MOT items and safe collection", "MOT and collection"],
  ["MOT brake failure repairs and safe collection", "MOT & collection"],
  ["Conventional dry cambelts", "Dry cambelts"],
  ["When is your cambelt due?", "Replacement intervals"],
  ["What is normally replaced?", "Parts replaced"],
  ["Warning signs and the risk of failure", "Warning signs"],
  ["Common makes and how we quote", "Vehicle makes"],
  ["Slipping, judder and a changing bite point", "Clutch symptoms"],
  ["Clutch, flywheel and release-system checks", "Flywheel checks"],
  ["Clutch, dual-mass flywheel (DMF) and release-system checks", "DMF & clutch checks"],
  ["Commercial van clutches: Transit, Custom, Vivaro and Sprinter", "Van clutches"],
  ["Planning the repair and checking operation", "Repair process"],
  ["Planning the repair, warranty and checking operation", "Warranty & booking"],
  ["Coolant loss and overheating checks", "Cooling checks"],
  ["Coolant loss, water pumps and thermostat checks", "Water pumps & stats"],
  ["Signs of a failing water pump", "Water pump signs"],
  ["Stop safely if the engine overheats", "Overheating"],
  ["Cooling repair or engine assessment?", "Repair options"],
  ["Check the tyre specification before booking", "Tyre specification"],
  ["Wheel condition, valves and fitting suitability", "Wheel checks"],
  ["Bring the details needed for a fitting enquiry", "What to send"],
  ["Check the fuelling fault before replacing injectors", "Fuelling checks"],
  ["A repair suited to the fitted diesel engine", "Injector repair"],
  ["Poor running and emissions warnings", "Related symptoms"],
  ["Understand why a diesel warning returns", "Warning lights"],
  ["Regeneration, fuelling and oil condition", "Regeneration"],
  ["A repair route that retains emissions equipment", "Emissions equipment"],
  ["Warning lights, live data and mechanical evidence", "Fault finding"],
  ["Non-start, knocking and oil-pressure warnings", "Engine symptoms"],
  ["Bring useful information to the workshop", "What to send"],
  ["Planning a local workshop rebuild in Birmingham", "Planning a rebuild"],
  ["From first enquiry to collection", "Repair process"],
  ["What a complete engine rebuild involves", "Rebuild scope"],
  ["Find the failure cause before rebuilding", "Failure diagnosis"],
  ["Repair, rebuild or replace: agreeing the scope", "Repair options"],
  ["Blowing exhausts, rattles and loose mountings", "Exhaust noise"],
  ["Corrosion, replacement sections and repair scope", "Repair scope"],
  ["Exhaust-related MOT failures and safe driving", "MOT failures"],
  ["Gearbox replacements, repairs and oil changes", "Gearbox prices"],
  ["Gearbox replacements and gearbox oil changes", "Gearbox prices"],
  ["Separate gearbox faults from related components", "Gear selection"],
  ["Leaks, noises and mechanical inspection", "Gearbox checks"],
  ["Agree the route before removal", "Repair process"],
  ["Identify AJ200D and AJ200P correctly", "Engine identification"],
  ["Chain, balance shaft, turbo and oil dilution faults", "Ingenium faults"],
  ["The fitted engine changes the diagnosis", "Engine identification"],
  ["Choose an engine-specific assessment", "Assessment options"],
  ["Failed your MOT? Send your failure sheet on WhatsApp", "MOT prices & quote"],
  ["Start with the exact failure wording", "Failure report"],
  ["BMW servicing and everyday repairs in Birmingham", "BMW servicing"],
  ["Mechanical defects and related checks", "Related checks"],
  ["Repair planning and your retest", "MOT retest"],
  ["OEM Spec Restoration vs. Forged Builds", "Build options"],
  ["Measured assessment, repair scope and final checks", "Repair scope"],
  ["Turnaround, warranty and recovery", "Warranty and turnaround"],
  ["Turnaround, warranty and workshop details", "Warranty and turnaround"],
  ["A rebuild plan for the engine you actually have", "Rebuild planning"],
  ["Which service does your car need?", "Service menu"],
  ["Match the service to the engine and its history", "Service history"],
  ["Oil, filters, plugs and practical inspections", "Service checks"],
  ["Maintenance after an engine repair", "After a repair"],
  ["Shock absorbers and coil springs", "Shocks and springs"],
  ["Control arms, wishbones, bushes and ball joints", "Control arms"],
  ["Steering play, vibration and uneven tyre wear", "Steering symptoms"],
  ["Mechanical MOT failure and advisory repairs", "MOT repairs"],
  ["Evidence for a major mechanical authorisation", "Authorisation"],
  ["Scope, parts and communication during repair", "Repair scope"],
  ["Recovery and workshop planning", "Recovery"],
  ["Start with the engine, not just the badge", "Engine identification"],
  ["TSI and TFSI timing chain concerns", "Timing chains"],
  ["Cambelts on later TSI and TDI engines", "Cambelts"],
  ["When there may be internal engine damage", "Internal damage"],
  ["Find the noisy or worn component", "Bearing checks"],
  ["Find the noisy or worn wheel-end component", "Bearing checks"],
  ["Bearing or complete hub replacement", "Hub replacement"],
  ["Driveshaft, CV joint and CV boot replacement", "Driveshafts & CV joints"],
  ["Wheel noise, brakes and suspension", "Related symptoms"],
  ["Wheel noise, driveshafts, brakes and suspension", "Related symptoms"],
  ["What the £279 DSG service includes", "£279 DSG service"],
  ["Gearbox oil change and automatic transmission fluid service", "Gearbox oil & ATF"],
  ["Is your DSG or gearbox oil due?", "Service intervals"],
  ["Routine fluid service or gearbox fault?", "Service or fault"],
  ["Ford wet belt replacement cost", "EcoBoost cost"],
  ["Which Ford 1.0 EcoBoost engines use a wet timing belt", "Belt vs chain"],
  ["OE-spec wet belt kit, sump checks and oil pickup strainer", "Sump & oil pickup"],
  ["Warning signs: stop immediately if the red oil light appears", "Warning signs"],
  ["Clear pricing, 48-hour turnaround and written warranty", "Turnaround & warranty"],
  ["Mechanical EGR valve replacement for cars and vans", "EGR valve replacement"],
  ["EGR cooler replacement and unexplained coolant loss", "EGR coolers"],
  ["Intake manifold replacement and boost-leak checks", "Intake manifolds"],
  ["Diagnostics, £70/hr labour and Sparkbrook B11 booking", "Pricing & booking"],
  ["Commercial vans we repair in Sparkbrook, Birmingham", "Vans covered"],
  ["Van clutches, dual-mass flywheels, gearboxes and drivelines", "Clutches & gearboxes"],
  ["Van brakes, suspension and mechanical MOT failure repairs", "Brakes & MOT repairs"],
  ["Ford Transit 2.0 EcoBlue wet belts, EGR valves and van servicing", "EcoBlue & servicing"],
  ["Everyday garage work", "Everyday prices"],
  ["Engine rebuilds", "Rebuild prices"],
  ["Need another repair?", "Other repairs"],
  ["Everyday car repairs, servicing and MOT work", "Everyday repairs"],
  ["All-makes and performance engine rebuilds", "Engine rebuilds"],
  ["BMW, JLR and engine rebuild planning", "BMW and JLR"],
  ["Start with the registration and running status", "Vehicle details"],
  ["Describe the sequence rather than guessing the failed part", "Describe symptoms"],
  ["Agree the initial inspection and authorisation", "Initial inspection"],
  ["Compare the scope of two quotes", "Compare quotes"],
  ["Check the rebuild terms and timescale", "Warranty and timescale"],
  ["Plan delivery before arranging recovery", "Delivery"],
  ["A BMW X5 M arrived with a dead engine", "Initial symptoms"],
  ["The engine block damage was extensive", "Block damage"],
  ["The customer decided on a replacement engine", "Repair decision"],
  ["What can cause damage on this scale?", "Possible causes"],
  ["What matters when fitting a replacement engine?", "Replacement checks"],
  ["A noise is a symptom, not a confirmed diagnosis", "Noise and symptoms"],
  ["Identify the engine before choosing a timing procedure", "Identify the engine"],
  ["What a timing repair is intended to address", "Timing repair"],
  ["Why timing loss can require further inspection", "Timing failure"],
  ["When rebuilding or replacement becomes the discussion", "Repair options"],
  ["Keep the original cause in the repair plan", "Failure diagnosis"],
  ["How much does a Ford 1.0 EcoBoost wet belt replacement cost?", "EcoBoost cost"],
  ["Does every 1.0 EcoBoost engine use a wet timing belt?", "Belt vs chain"],
  ["Why degraded EcoBoost belts block the oil pickup strainer", "Oil pickup risk"],
  ["EcoBoost warning signs that mean switch off immediately", "Warning signs"],
  ["Book a planned EcoBoost wet belt in Birmingham", "Book in Birmingham"],
  ["JLR 2.0 Ingenium timing chain vs full rebuild starting prices", "Ingenium prices"],
  ["Why JLR Ingenium timing chains are rear-mounted (and not wet belts)", "Chain layout"],
  ["Early rattle vs non-start: when a chain swap is enough", "Chain vs rebuild"],
  ["Oil dilution, balance shafts and related JLR checks", "Related faults"],
  ["Recovery options and booking an Ingenium assessment", "Recovery & booking"],
  ["BMW N47, B47 and N57 starting prices in Birmingham", "BMW prices"],
  ["How N47 and N57 timing chain noise develops", "Chain symptoms"],
  ["Timing chain swap vs full BMW engine rebuild", "Chain vs rebuild"],
  ["Local 10-mile free rebuild recovery and UK-wide collection", "Recovery options"],
  ["Preventative 2.0 EcoBlue wet belt (£1,050) vs engine rebuild (£3,000)", "EcoBlue prices"],
  ["Why working Transit vans wear wet belts faster than expected", "Wear causes"],
  ["Sump and oil-pickup debris checks save rebuilt and serviced vans", "Sump checks"],
  ["Already broke down? Recovery and commercial booking", "Breakdown recovery"],
  ["How much does a clutch replacement cost in Birmingham?", "Clutch prices"],
  ["Signs your clutch is slipping vs a failing dual mass flywheel", "Clutch vs DMF"],
  ["When gear-selection trouble is hydraulic or gearbox-related", "Hydraulic checks"],
  ["Book a same-day clutch check in Sparkbrook, Birmingham", "Book same-day"]
]);
function jumpMenu(links, label = "On this page", wet = false) {
  const container = wet ? ' class="wet-container"' : '';
  return '<nav class="jump-menu" aria-label="'+label+'">'+(wet ? '' : '<p class="jump-menu-label">'+label+'</p>')+'<div'+container+'>'+
    links.map(([href, text, arrow]) => '<a href="'+href+'">'+esc(text)+(arrow ? ' <span aria-hidden="true">↗</span>' : '')+'</a>').join('')+
    '</div></nav>';
}
function addJumpMenu(body, quoteHref, label) {
  const headingPattern = /<h2( [^>]*)?>([^<]+)<\/h2>/g;
  const headings = [...body.matchAll(headingPattern)];
  if (new Set(headings.map(heading => heading[2])).size < 4) return body;
  const links = [];
  const ids = new Set([...body.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
  body = body.replace(headingPattern, (html, attributes = "", title) => {
    if (links.length === 6 || !jumpLabels.has(title)) return html;
    const existingId = attributes.match(/\sid="([^"]+)"/)?.[1];
    const baseId = title.toLowerCase().replace(/&[^;]+;/g, " ").normalize("NFD")
      .replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let id = existingId || baseId;
    for (let suffix = 2; !existingId && ids.has(id); suffix++) id = baseId+"-"+suffix;
    ids.add(id);
    links.push(["#"+id, jumpLabels.get(title)]);
    return existingId ? html : '<h2'+attributes+' id="'+id+'">'+title+'</h2>';
  });
  if (!links.length) return body;
  links.push([quoteHref, "Get a quote"]);
  return body.replace("</section>", "</section>"+jumpMenu(links, label));
}
function heroPreloads(body) {
  // The hero photo is a CSS background, not an <img>. Match the actual shared
  // hero class and its CSS media queries; pages without it need no preload.
  const heroClass = body.match(/<section class="([^"]*\bpage-hero\b[^"]*)"/)?.[1];
  if (!heroClass) return "";
  const timing = heroClass.split(" ").includes("timing-page-hero");
  const fordWetBelt = heroClass.split(" ").includes("ford-wet-belt-hero");
  const mobileWidth = timing ? 768 : 480;
  const mobile = "/assets/workshop/dismantled-engine-block-assessment-"+mobileWidth+".webp";
  const desktop = "/assets/workshop/dismantled-engine-block-assessment-"+(timing ? "1152.webp" : "16x9.jpg");
  // Each media query has one exact background URL: a wider srcset candidate
  // would preload a different file and make the browser download both.
  return (fordWetBelt ? "" : '<link rel="preload" as="image" href="'+mobile+'" media="(max-width: 760px)" fetchpriority="high" imagesrcset="'+mobile+' '+mobileWidth+'w" imagesizes="100vw">\n')+
    '<link rel="preload" as="image" href="'+desktop+'" media="(min-width: 761px)" fetchpriority="high" imagesrcset="'+desktop+' 1152w" imagesizes="100vw">\n';
}
function layout({ title, description, pathname, body, faqs = [], service, noindex = false, article, pageStyles = [], messageLink = whatsapp, socialPhoto }) {
  const quoteHref = service || quotePages.has(pathname) || pathname.startsWith("/areas/") ? "#quote" : "/contact/#quote";
  if (pathname !== "/services/"+wetBelt.service.slug+"/" && (pathname.startsWith("/services/") || pathname === "/pricing/" || article)) {
    body = addJumpMenu(body, quoteHref, article ? "In this guide" : "On this page");
  }
  if (mobileSections.paths.has(pathname)) body = mobileSections.collapsibleSections(body);
  const hasJumpMenu = body.includes('<nav class="jump-menu"');
  const schemas = [businessSchema(), breadcrumbSchema(pathname, title)];
  if (pathname === "/") schemas.push({ "@context": "https://schema.org", "@type": "WebSite", "@id": urlFor("/#website"), url: urlFor("/"), name: business.name, alternateName: "QuickVS", publisher: { "@id": urlFor("/#business") } });
  if (faqs.length) schemas.push(faqSchema(faqs));
  if (service) schemas.push(serviceSchema(service));
  const articleImages = article ? photos[article.photo].articleImages.map(urlFor) : [];
  const resolvedSocialPhoto = socialPhoto || (article ? photos[article.photo] : socialPhotoForPath(pathname));
  const socialImage = socialPhoto
    ? urlFor((socialPhoto.articleImages && socialPhoto.articleImages[0]) || socialPhoto.fallback)
    : articleImages[0] || urlFor((resolvedSocialPhoto.articleImages && resolvedSocialPhoto.articleImages[0]) || resolvedSocialPhoto.fallback);
  if (article) schemas.push({"@context":"https://schema.org","@type":"Article","@id":urlFor(pathname+"#article"),"image":articleImages,"headline":article.title,"description":article.description,"mainEntityOfPage":urlFor(pathname),"datePublished":article.published,"dateModified":article.updated,"author":{"@type":"Organization","name":business.legalName,"url":urlFor("/about/"),"logo":urlFor("/assets/qsv-logo.svg")},"publisher":{"@id":urlFor("/#business")}});
  return '<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n' + analyticsSnippet() +
    '\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>'+esc(title)+'</title>\n<meta name="description" content="'+esc(description)+'">\n' +
    '<meta name="robots" content="'+(noindex?'noindex, follow':'index, follow, max-image-preview:large')+'">\n<meta name="theme-color" content="#111827">\n' +
    '<link rel="canonical" href="'+urlFor(pathname)+'">\n<meta property="og:type" content="'+(article?"article":"website")+'">\n<meta property="og:title" content="'+esc(title)+'">\n<meta property="og:description" content="'+esc(description)+'">\n<meta property="og:url" content="'+urlFor(pathname)+'">\n<meta property="og:image" content="'+socialImage+'">\n<meta property="og:image:alt" content="'+esc(resolvedSocialPhoto.alt)+'">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="'+esc(title)+'">\n<meta name="twitter:description" content="'+esc(description)+'">\n<meta name="twitter:image" content="'+socialImage+'">\n<link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="16x16 32x32 48x48 64x64">\n<link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96">\n<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" sizes="any">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">\n<link rel="stylesheet" href="/styles.css?v=20261223-cro">\n<script defer src="/script.js?v=20261223-cro"></script>\n' +
    heroPreloads(body) +
    (quoteHref === "#quote" ? '<script defer src="/quote-form.js?v=20261223-cro"></script>\n' : '') +
    pageStyles.map(href => '<link rel="stylesheet" href="'+href+'">\n').join("") +
    (hasJumpMenu ? '<link rel="stylesheet" href="/assets/mobile-service-sections.css?v=20261125-cro">\n<script defer src="/mobile-service-sections.js?v=20261115-sections"></script>\n' : '') +
    schemas.map(jsonLd).join("\n")+'\n</head>\n<body>\n<div class="site-content"'+(hasJumpMenu ? ' id="top" tabindex="-1"' : '')+'>'+header(pathname)+holidayBanner(quoteHref, messageLink)+'\n<main id="main-content"'+(pathname === "/" ? ' class="home-content"' : '')+'>'+body+'</main>\n'+footer(quoteHref, hasJumpMenu, messageLink)+'\n</body>\n</html>\n';
}
function breadcrumbs(current, parent) {
  const separator = '<span class="breadcrumb-separator" aria-hidden="true">/</span>';
  return '<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a>'+separator+
    (parent ? '<a href="'+parent[1]+'">'+parent[0]+'</a>'+separator : '')+
    '<span aria-current="page">'+esc(current)+'</span></nav>';
}
const paidLandingTrust = '<p class="hero-trust"><span><strong>★ '+esc(reviewSummary)+'</strong> ·</span> <span>'+esc(business.streetAddress)+', '+esc(business.postcode)+' ·</span> <span>Mon–Sat 10am–6pm · <a href="'+maps+'">Directions</a></span></p>';
function hero(kicker, title, copy, { lead = "", quoteHref = "/contact/#quote", priceLead, facts, messageLink, breadcrumb = "", hideEyebrow = false, showEmail = false, fordWetBelt, heroTrust = "" } = {}) {
  const offer = fordWetBelt ? `${fordWetBelt.offerName} wet belt replacement from ${fordWetBelt.price} · Free oil & filter service` : priceLead || lead;
  const factsHtml = facts ? '<p class="hero-facts">'+esc(facts)+'</p>' : '';
  return '<section class="page-hero'+(priceLead ? ' cost-hero' : '')+(hideEyebrow && title.length >= 55 ? ' long-title' : '')+(fordWetBelt ? ' ford-wet-belt-hero' : '')+(heroTrust ? ' paid-landing-hero' : '')+'"><div class="page-hero-content">'+breadcrumb+'<p class="eyebrow"'+(hideEyebrow?' hidden':'')+'>'+esc(kicker)+'</p><h1>'+esc(title)+'</h1>'+
    (offer ? '<p class="hero-offer">'+esc(offer)+'</p>' : '')+
    (fordWetBelt ? '<p class="hero-eligibility">'+esc(fordWetBelt.eligibility)+'</p>' : heroTrust ? "" : factsHtml)+
    (priceLead && !facts ? '<p class="cost-disclaimer">'+costs.startingPrices+'</p>' : '')+
    contactButtons("hero", quoteHref, messageLink, showEmail)+
    heroTrust+
    (fordWetBelt || heroTrust ? factsHtml : '')+
    (priceLead && facts ? '<p class="cost-disclaimer">'+costs.startingPrices+'</p>' : '')+
    '<p class="page-hero-copy">'+esc(copy)+'</p><p class="hero-reassurance">Mon–Sat 10am–6pm · Sparkbrook, Birmingham B11 · All-makes garage</p></div></section>';
}
function cta(quoteHref, messageLink, heading = "Need a service, repair or fault checked?", everyday = false) {
  const line = everyday
    ? "Servicing · Brakes · Clutches · Suspension · Gearboxes · Van &amp; MOT repairs"
    : "Servicing · Brakes · Suspension · MOT repairs · Diagnostics · Engine rebuilds";
  return '<section class="section cta-band"><div><p class="section-kicker">Speak to the workshop</p><h2>'+esc(heading)+'</h2><p>Send your registration, mileage and the work needed or symptoms. For an MOT failure, share the report; for a non-runner, call before arranging delivery.</p><p>'+line+'</p></div><div class="cta-actions">'+contactButtons("cta", quoteHref, messageLink)+emailLink()+'</div></section>';
}
function inlineCopy(copy) {
  const pattern = /\[([^\]]+)\]\((\/[^\s)]+)\)/g;
  let html = '', cursor = 0;
  for (const match of copy.matchAll(pattern)) {
    if (match[2].startsWith('//')) throw new Error('External inline link');
    const end = match.index + match[0].length;
    const punctuation = copy.slice(end).match(/^([\p{P}]+)(?=\s*(?:\[[^\]]+\]\(\/|$))/u)?.[1] || "";
    html += esc(copy.slice(cursor, match.index)) + '<a href="'+esc(match[2])+'">'+esc(match[1]+punctuation)+'</a>';
    cursor = end + punctuation.length;
  }
  return html + esc(copy.slice(cursor));
}
function photoFigure(id, eager=false) {
  const p=photos[id];
  return '<figure class="workshop-photo"><picture><source type="image/webp" srcset="'+p.variants.map(v=>v.path+' '+v.width+'w').join(', ')+'" sizes="(max-width: 760px) calc(100vw - 36px), (max-width: 1100px) 45vw, 520px"><img src="'+p.fallback+'" width="'+p.width+'" height="'+p.height+'" alt="'+esc(p.alt)+'" loading="'+(eager?'eager':'lazy')+'" decoding="async"'+(eager?' fetchpriority="high"':'')+'></picture><figcaption>'+esc(p.caption)+'</figcaption></figure>';
}
function workshopGallery(ids, heading='Inside our Birmingham workshop', { id, link } = {}) {
  return '<section class="section workshop-evidence"'+(id ? ' id="'+id+'"' : '')+'><p class="section-kicker">Genuine workshop photographs</p><h2>'+esc(heading)+'</h2><div class="workshop-grid">'+ids.map(id=>photoFigure(id)).join('')+'</div>'+(link ? '<a class="text-link" href="'+link+'">More workshop photos →</a>' : '')+'</section>';
}
const servicePhotos = {
  'engine-rebuilds':['5843','6202','6220','5851'],
  'engine-rebuild-birmingham':['5842','5850','5291'],
  'timing-chain-replacement':['2137','2348','5319'],
  'used-engine-supply-and-fit-birmingham':['0839','0432'],
  'vw-audi-engine-repairs-birmingham':['5291','2137','2148'],
  'wet-belt-replacement':['0429','0423'],
  'ford-ecoboost-wet-belt-birmingham':['0429','0441'],
  'ford-transit-ecoblue-wet-belt-birmingham':['0423','0429'],
  'peugeot-citroen-puretech-wet-belt-birmingham':['0429','5847'],
  'jlr-tdv6-sdv6-engine-rebuild-uk':['6201','6204','5843'],
  'ford-transit-ecoblue-engine-rebuild-uk':['0423','6202','5843'],
  'uk-nationwide-engine-rebuild-recovery':['5842','0432','0438'],
  'head-gasket-repair-birmingham':['6203','5847'],
  'bmw-n47-engine-rebuild':['0434','6220'],
  'bmw-n57-engine-rebuild':['6201','6204'],
  'jlr-ingenium-engine-rebuild':['2348','2364','0434'],
  'range-rover-engine-rebuild':['2185','2364','0438'],
  'bmw-specialist-birmingham':['5842','0434'],
  'land-rover-jaguar-specialist-birmingham':['2185','2348','6201'],
  'all-makes-engine-rebuilds':['5849','5850'],
  'performance-engine-rebuilds':['5842','6220'],
  'engine-diagnostics':['6204','5846','5847','5851'],
  'egr-valve-replacement-birmingham':['5846','5847'],
  'van-repairs-birmingham':['0423','5850','0839'],
  'clutch-replacement':['2364','0441'],
  'brakes':['3439','0441'],
  'dsg-service-birmingham':['2148','3439'],
  'gearbox-repairs':['0438','0441'],
  'wheel-bearing-replacement':['3439','0441'],
  'cambelt-replacement-birmingham':['0441','5846'],
  'suspension-steering-repairs':['3439','0441'],
  'cooling-system-repairs':['5846','0441'],
  'servicing':['3439','0423'],
  'mot-failure-repairs':['0441','3439']
};
const servicePriceNotes = {
  'engine-diagnostics': 'Diagnostics: £50, credited in full against any repair booked on the same visit. Any additional testing or repair scope is discussed separately.',
  'servicing': `Oil and filter service from ${oilServicePrice}, full service from ${fullServicePrice}. Returning customers: £15 off an oil and filter service booked within 12 months of any repair. Same-day turnaround available, subject to parts and booking.`,
  'brakes': 'Brake fitting labour from £40 a side (parts and materials are additional, confirmed by registration); rear brakes, seized calipers and brake pipes quoted at £70/hour mechanical labour. Same-day turnaround available, subject to parts and booking.',
  'suspension-steering-repairs': 'Wishbone / control arm fitting labour from £70; drop links fitting labour from £40; coil spring or shock absorber fitting labour from £55 (rear) / £90 (front). Parts are additional and confirmed by registration. Same-day turnaround available, subject to parts and booking.',
  'gearbox-repairs': 'Manual gearbox replacement fitting labour from £315 (automatic from £455); manual gearbox oil change labour from £45. Replacement units, fluids and any clutch parts are additional and quoted by registration.',
  'mot-failure-repairs': 'Labour only (£70/hour): front brake pad fitting from £40/side, wishbone fitting from £70, anti-roll bar drop link fitting from £40, coil spring or shock absorber fitting from £55 rear / £90 front, wheel bearing fitting from £70 and exhaust repairs from £55. Parts are quoted by registration. Send your MOT failure sheet for a written quote.',
  'wheel-bearing-replacement': 'Wheel bearing fitting labour from £70; driveshafts, CV joints and CV boots quoted at £70/hour mechanical labour (parts and hub kits are additional and confirmed by registration). Same-day turnaround available, subject to parts and booking.',
  'egr-valve-replacement-birmingham': 'General mechanical labour £70/hour; £50 Snap-on diagnostic credited in full against any repair booked on the same visit. OE-spec EGR valves, EGR coolers, gaskets and intake manifolds are confirmed in writing by registration.',
  'van-repairs-birmingham': 'General mechanical labour £70/hour; £50 diagnostic credited on any same-visit repair. Brake fitting labour from £40 a side, wheel bearings from £70, manual gearbox fitting from £315 and Ford Transit 2.0 EcoBlue wet belts from £1,050 (free oil & filter service included).',
  'cooling-system-repairs': 'Thermostat replacement labour from £70; standalone auxiliary-driven water pump fitting labour from £105 (parts and coolant are additional and confirmed by registration).',
  'battery-starter-alternator-repairs': 'Battery fitting labour from £25; starter motor or alternator fitting labour from £70 (parts are additional and confirmed by registration). Same-day turnaround available, subject to parts and booking.',
  'exhaust-repairs': 'Exhaust repair and replacement section fitting labour from £55 (parts are additional and confirmed by registration). Same-day turnaround available, subject to parts and booking.',
  'bmw-n47-engine-rebuild': 'BMW N47 rebuilds from £3,250 (free recovery within 10 miles of B11 on rebuilds; £50 diagnostic credited in full against any repair booked on the same visit), subject to inspection and written confirmation of the job scope.',
  'all-makes-engine-rebuilds': 'BMW B47 rebuilds from £3,500; Ford Transit 2.0 EcoBlue rebuilds from £3,000. Free recovery within 10 miles of B11 on rebuilds; £50 diagnostic credited on any same-visit repair.',
  'range-rover-engine-rebuild': 'JLR 3.0 TDV6 / SDV6 rebuilds from £4,750. SVR and supercharged V8 rebuilds are quote only. Free recovery within 10 miles of B11 on rebuilds; UK-wide recovery quoted upfront.',
  'bmw-n57-engine-rebuild': 'BMW N57 rebuilds from £4,200 (free recovery within 10 miles of B11 on rebuilds; £50 diagnostic credited in full against any repair booked on the same visit), subject to inspection and written confirmation of the job scope.',
  'jlr-ingenium-engine-rebuild': 'JLR 2.0 Ingenium rebuilds from £3,500 (free recovery within 10 miles of B11 on rebuilds; £50 diagnostic credited in full against any repair booked on the same visit), subject to inspection and written confirmation of the job scope.'
};
function sections(items) { return items.map(([title,copy],i)=>'<section class="section service-detail '+(i%2?'section-muted':'')+'"><h2>'+esc(title)+'</h2><div class="detail-copy">'+copy.split("\n\n").map(p=>'<p>'+inlineCopy(p)+'</p>').join("")+'</div></section>').join(""); }
function faqsHtml(items) { return items.length?'<section class="section"><p class="section-kicker">Workshop FAQs</p><h2>Before you book</h2><div class="faq-list">'+items.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+inlineCopy(a)+'</p></details>').join("")+'</div></section>':""; }
function reviewSection(slug = "", { limit = reviews.length, home = false, generalRepairs = false } = {}) {
  const preferred = /performance/.test(slug) ? 0 : /range-rover|ingenium/.test(slug) ? 1 :
    /rebuild/.test(slug) ? 2 : 3;
  const ordered = generalRepairs ? reviews.filter(review => review.generalRepair) :
    [reviews[preferred], ...reviews.filter((_, i) => i !== preferred)];
  return '<section class="section section-muted"><div class="section-heading"><div><p class="section-kicker">Customer feedback</p><h2>Five-star Google reviews</h2><p>'+reviewSummary+'</p></div><a class="text-link" href="'+(home ? '/testimonials/' : maps)+'">'+(home ? 'All reviews →' : 'View Google profile')+'</a></div><div class="review-grid">'+ordered.slice(0, limit).map(r=>'<figure class="review-card"><figcaption><strong>'+esc(r.author)+'</strong><span class="review-stars" aria-label="'+r.rating+' out of 5 stars">★ '+r.rating+'/5</span></figcaption><blockquote><p>'+esc(r.text)+'</p></blockquote></figure>').join("")+'</div></section>';
}
function cards(list) { return '<div class="service-grid">'+list.map(s=>'<article class="service-card"><a href="/services/'+s.slug+'/"><h3>'+esc(s.title)+'</h3><p>'+esc(s.short||s.desc)+'</p></a></article>').join("")+'</div>'; }
function related(service) {
  const urls = [...new Set(service.related||[])].filter(u=>u!=="/services/"+service.slug+"/");
  return '<section class="section section-muted"><p class="section-kicker">Related workshop services</p><h2>Choose the right repair route</h2><div class="link-grid">'+urls.map(u=>{
    const match=allServices.find(s=>u==="/services/"+s.slug+"/");
    return '<a class="link-card" href="'+u+'">'+esc(match?match.title:"Contact the workshop")+'</a>';
  }).join("")+'<a class="link-card" href="/services/">All mechanical services</a></div></section>';
}
const quoteLead = "Free quote by registration – we reply " + replyTime;
const engineRange = "From £3,000–£4,750 depending on engine";
const heroOffers = {
  "engine-rebuild-birmingham": "Assessment and rebuild options for your engine. " + engineRange,
  "engine-rebuilds": "Find out whether your engine can be rebuilt. " + engineRange,
  "all-makes-engine-rebuilds": "Assessment and rebuild options for cars and vans. " + engineRange,
  "performance-engine-rebuilds": "Assessment for performance engines, with a quote for your build.",
  "jlr-ingenium-engine-rebuild": "Find the cause of your Ingenium engine fault. From £3,500",
  "bmw-n47-engine-rebuild": "Assessment after timing chain failure or internal damage. From £3,250",
  "bmw-n57-engine-rebuild": "Assessment and rebuild options for your 3.0 diesel. From £4,200",
  "range-rover-engine-rebuild": "Rebuild assessment for your Range Rover. TDV6/SDV6 from £4,750",
  "engine-diagnostics": "Find the cause before agreeing a repair. Diagnostics £50",
  "servicing": `Choose the service your car needs. Oil and filter from ${oilServicePrice}`,
  "brakes": "Brake fitting labour from £40 a side (parts quoted by reg)",
  "suspension-steering-repairs": "Wishbones labour from £70 · Drop links from £40 · Shocks & springs from £55",
  "wheel-bearing-replacement": "Wheel bearing fitting labour from £70 · Driveshafts & CV joints quoted by reg",
  "cooling-system-repairs": "Standalone water pumps labour from £105 · Thermostats labour from £70 (parts by reg)",
  "battery-starter-alternator-repairs": "Battery fitting labour from £25 · Starter & alternator labour from £70",
  "exhaust-repairs": "Exhaust repair & section fitting labour from £55 · Parts by registration",
  "timing-chain-replacement": "VW/Audi from £549 / £795 · BMW N47 from £1,195 · JLR Ingenium from £1,495 · 6-month / 10k warranty",
  [timingServices.vagSlug]: quoteLead,
  [timingServices.cambeltSlug]: quoteLead
};
const costLandings = {
  "timing-chain-replacement": {
    heading: "Timing chain replacement cost",
    rows: costs.timingChain,
    quote: "Mercedes, Jaguar, BMW N57 and other engines: send your registration for a quote.",
    faq: costs.timingCostFaq
  },
  [timingServices.cambeltSlug]: {
    heading: "Cambelt replacement cost",
    rows: costs.cambelt,
    quote: "Other engines: send your registration for a quote."
  },
  "clutch-replacement": {
    heading: "Clutch replacement cost",
    rows: costs.clutch,
    quote: "Cars with a dual mass flywheel: send your registration for a quote."
  },
  "engine-rebuild-birmingham": {
    heading: "Engine replacement cost",
    rows: costs.usedEngine,
    intro: "A rebuild repairs your existing engine where it can be saved. A used replacement is another option if the damage makes a rebuild impractical.",
    warranty: costs.usedEngineWarranty,
    after: '<p>Rebuild warranty: '+costs.repairWarranty+'.</p>',
    faq: costs.replacementCostFaq
  }
};
const wetBeltStyles = "/assets/wet-belt.css?v=20261105-mobile";
const fordWetBeltOptions = growthServices.filter(service => service.fordWetBelt);
const fordWetBeltIncluded = "The wet belt kit with tensioner and a free oil and filter service";
const fordWetBeltExcluded = "Sump and oil pickup work, and belts that have already failed";
const fordWetBeltPlanned = "These prices are for planned replacement.";
const fordWetBeltCostFaq = [
  "How much does a Ford wet belt replacement cost?",
  fordWetBeltOptions.map(({ fordWetBelt: { model, price } }) => `${model}: from ${price}.`).join(" ") +
    ` ${fordWetBeltPlanned} ${fordWetBeltIncluded} are included. ${fordWetBeltExcluded} are quoted separately. Send your reg on WhatsApp and we'll confirm the price for your car.`
];

function fordWetBeltPrices(service) {
  const cards = fordWetBeltOptions.map(option => {
    const { model, price } = option.fordWetBelt;
    const label = esc(model + ":");
    const heading = option.slug === service.slug ? label :
      '<a class="text-link" href="/services/'+option.slug+'/">'+label+'</a>';
    return '<article class="wet-price-card"><h3>'+heading+'</h3><p class="wet-price"><span>from</span> '+esc(price)+'</p></article>';
  }).join("");
  return '<section class="section service-detail landing-cost"><h2>Ford wet belt replacement cost</h2>'+
    '<div class="wet-prices">'+cards+'</div>'+
    `<p class="cost-disclaimer"><strong>What's included</strong><br>${esc(fordWetBeltIncluded)}.</p>`+
    `<p class="cost-disclaimer"><strong>Quoted separately</strong><br>${esc(fordWetBeltExcluded)}. ${esc(fordWetBeltPlanned)}</p></section>`;
}

function servicingMenu() {
  const cards = Object.values(servicingPlans).map(({ name, price, byRegistration, interval, includes }) => {
    const registrationNote = byRegistration ? ", confirmed by registration" : "";
    const intervalHtml = interval ? '<p>' + esc(interval) + '</p>' : "";
    const items = includes.map(item => '<li>' + esc(item) + '</li>').join("");
    return '<article class="service-card"><h3>' + esc(name) + '</h3>' +
      '<p class="servicing-menu-price"><strong>From ' + esc(price) + '</strong>' + registrationNote + '</p>' +
      intervalHtml + '<ul>' + items + '</ul></article>';
  }).join("");

  return '<section class="section" aria-labelledby="servicing-menu"><h2 id="servicing-menu">Which service does your car need?</h2>' +
    '<p>All prices include parts and labour. Cars that need special-specification oil or larger engines are quoted by registration.</p>' +
    '<div class="servicing-menu-grid">' + cards + '</div>' +
    '<p>Anything else we find is explained and priced before any extra work is done.</p></section>';
}

function renderService(service) {
  const cost = costLandings[service.slug];
  const costHtml = cost ? costs.costSection(cost.heading, cost.rows, esc, cost) : "";
  const landing = paidLandings[service.slug];
  const everydayLanding = Boolean(landing?.ctaHeading);
  const priceLead = service.slug === timingServices.cambeltSlug
    ? "Cambelt & water pump: small petrol from £" + costs.cambelt[0][1] + " · VW/Audi 1.6/2.0 TDI from £" + costs.cambelt[1][1]
    : service.slug === "timing-chain-replacement"
      ? "VW/Audi from £549 / £795 · BMW N47 from £1,195 · JLR Ingenium from £1,495"
      : landing?.price ? "" : cost ? cost.rows[0][0]+" · From £"+cost.rows[0][1] : "";
  const replacementLanding = service.slug === "engine-rebuild-birmingham";
  const isRebuild = Boolean(service.rebuild) || rebuildSlugs.has(service.slug);
  const job = service.jobType || (isRebuild ? "engine_rebuild" : {
    "brakes": "brakes",
    "suspension-steering-repairs": "suspension",
    "mot-failure-repairs": "mot_repairs",
    "gearbox-repairs": "gearbox",
    "wheel-bearing-replacement": "wheel_bearing_exhaust_electrical",
    "exhaust-repairs": "wheel_bearing_exhaust_electrical",
    "battery-starter-alternator-repairs": "wheel_bearing_exhaust_electrical",
    "cooling-system-repairs": "cooling",
    "timing-chain-replacement": "timing_chain",
    "clutch-replacement": "clutch",
    "egr-valve-replacement-birmingham": "egr_emissions",
    "van-repairs-birmingham": "van_repairs",
    "engine-diagnostics": "diagnostics",
    "used-engine-supply-and-fit-birmingham": "engine_rebuild",
    [timingServices.vagSlug]: "vag_engine_timing",
    [timingServices.cambeltSlug]: "cambelt",
    [wetBelt.service.slug]: "wet_belt"
  }[service.slug] || "servicing_repair");
  const hasSteps = isRebuild || ["timing_chain", "clutch", "diagnostics", "vag_engine_timing", "cambelt", "wet_belt"].includes(job);
  const trustOffer = service.beyondTenMiles ? "upfront" : isRebuild ? "rebuild" :
    service.slug === "dsg-service-birmingham" ? "none" :
    everydayLanding || landing?.showStandardWarranty ? "warranty" : "general";
  const messageLink = landing ? whatsapp.split("?")[0] + "?text=" + encodeURIComponent(
    "Hi Quick Solution Vehicles, I'd like a quote for " + landing.job + ".\nRegistration: \nMileage: \n" + landing.prompt + " "
  ) : whatsapp;
  const formContext = {
    whatsapp: messageLink,
    jobLabel: service.jobLabel,
    engine: isRebuild || service.slug === "used-engine-supply-and-fit-birmingham",
    standardWarranty: landing?.showStandardWarranty,
    sameDay: service.slug === "wheel-bearing-replacement" || service.slug === "battery-starter-alternator-repairs" || service.slug === "van-repairs-birmingham"
  };
  const pageStyles = [
    service.fordWetBelt && "/assets/ford-wet-belt.css",
    service.slug === wetBelt.service.slug && wetBeltStyles,
    service.slug === "servicing" && "/assets/servicing-menu.css",
    landing && "/assets/paid-landings.css"
  ].filter(Boolean);
  const layoutContext = { messageLink, pageStyles, socialPhoto: job === "wet_belt" ? photos["0429"] : undefined };
  const heroTrust = landing ? paidLandingTrust : "";
  const quoteMap = landing?.showWorkshopMap ? '<div class="section quote-location">'+workshopLocationMap()+'</div>' : "";
  const top = trustStrip(maps, trustOffer) + form(job, undefined, formContext) + quoteMap + (hasSteps ? nextSteps() : "");
  const bottom = mobileSections.paths.has("/services/"+service.slug+"/") ? mobileSections.quoteReturn() : form(job, "quote-bottom", formContext);
  const breadcrumbTitle = {
    [wetBelt.service.slug]: "Wet belt replacement",
    [timingServices.vagSlug]: "VW Group engine and timing repairs",
    [timingServices.cambeltSlug]: "Cambelt replacement"
  }[service.slug] || service.title;
  const breadcrumb = breadcrumbs(breadcrumbTitle, ["Services", "/services/"]);
  const serviceHero = (kicker, title, copy) => hero(kicker, title, copy, { breadcrumb, hideEyebrow: true, lead: landing?.price || heroOffers[service.slug] || service.short, quoteHref: "#quote", priceLead: replacementLanding ? "Rebuilds from £3,000 · Used replacements from £"+cost.rows[0][1] : priceLead, facts: landing?.facts, messageLink, showEmail: service.heroEmail, fordWetBelt: service.fordWetBelt, heroTrust });
  const serviceButtons = location => contactButtons(location, "#quote", messageLink);
  const serviceReviews = () => reviewSection(service.slug, { generalRepairs: everydayLanding });
  // The custom landings keep their existing jump links when this gallery is added.
  const galleryHeading = service.customerLanding || service.timingLanding ? "Workshop photos" : undefined;
  const gallery = servicePhotos[service.slug] ? workshopGallery(servicePhotos[service.slug], galleryHeading) : "";
  if (service.customerLanding) {
    const disclaimer = service.quoteOnly ? "Final price agreed in writing before work." : costs.startingPrices;
    const warranty = service.slug === "used-engine-supply-and-fit-birmingham" ? "<p>Used-engine warranty: "+costs.usedEngineWarranty+".</p>" : "";
    const scope = service.quoteOnly ? "Inspection findings determine the parts and labour." : "Other repairs: quote by registration. Starting prices do not confirm universal parts or fitting inclusions.";
    const priceNotes = '<p class="cost-disclaimer">'+disclaimer+'</p>'+warranty+'<p>'+scope+'</p>';
    const prices = service.fordWetBelt ? fordWetBeltPrices(service) :
      '<section class="section service-detail landing-cost"><h2>Prices and quotations</h2><div class="wet-prices">'+service.priceRows.map(([name, price]) => '<article class="wet-price-card"><h3>'+esc(name)+'</h3><p class="wet-price">'+esc(price)+'</p></article>').join("")+'</div>'+priceNotes+'</section>';
    const faqs = service.fordWetBelt ? [...service.faqs, fordWetBeltCostFaq] : service.faqs;
    const body = serviceHero("Independent all-makes workshop", service.title, service.intro) + prices + top + sections(service.sections) + gallery + serviceReviews() + faqsHtml(faqs) + (service.related?.length ? related(service) : "") + guideCards(service.slug, isRebuild) + cta("#quote-bottom", messageLink) + bottom;
    const pathname = "/services/"+service.slug+"/";
    writePage(pathname, layout({ title: service.metaTitle, description: service.desc, pathname, body, faqs, service, ...layoutContext }));
    return;
  }
  if (service.timingLanding) {
    const pathname = "/services/" + service.slug + "/";
    writePage(pathname, layout({ title: service.metaTitle, description: service.desc, pathname, service, faqs: service.faqs, ...layoutContext, body: timingServices.render(service, { hero: serviceHero, sections, reviewSection: () => gallery + serviceReviews(), faqsHtml, contactButtons: serviceButtons, esc, top, bottom, business, costHtml }) }));
    return;
  }
  if (service.slug === wetBelt.service.slug) {
    const pathname = "/services/" + service.slug + "/";
    const faqSection = '<section class="wet-soft" id="wet-questions">';
    const body = wetBelt.render({ esc, breadcrumb, jumpMenu, business, maps, reviewSection: serviceReviews, contactButtons: serviceButtons, top, bottom, payment, whatsapp: messageLink, facts: landing.facts, heroTrust })
      .replace(faqSection, gallery + faqSection);
    writePage(pathname, layout({ title: service.metaTitle, description: service.desc, pathname,
      body, faqs: wetBelt.faqs, service, ...layoutContext }));
    return;
  }
  const extra = serviceDetails[service.slug] || { sections: [], faqs: [] };
  const showEnginePrices = ["engine-rebuild-birmingham", "engine-rebuilds", "all-makes-engine-rebuilds"].includes(service.slug);
  const faqs = [...(service.faqs||[]), ...extra.faqs];
  if (cost?.faq) faqs.push(cost.faq);
  let items = [...(service.sections||[]), ...extra.sections];
  if (service.why) items.unshift(["Diagnosis before major work",service.why]);
  let body=serviceHero(isRebuild?"Engine rebuild workshop":"Mechanical repairs Birmingham",service.title,service.heroIntro||service.opening||service.intro)+(replacementLanding ? "" : costHtml)+top+
    '<div class="service-pricing-link"><a href="/pricing/">'+(isRebuild ? 'Workshop prices &amp; engine rebuild starting prices' : 'Workshop prices &amp; labour rates')+'</a></div>';
  if (!showEnginePrices && servicePriceNotes[service.slug]) body+='<aside class="service-price-note"><strong>Starting price:</strong> '+esc(servicePriceNotes[service.slug])+(isRebuild ? " "+payment+"." : "")+' <a href="/pricing/">See pricing details</a></aside>';
  if (service.slug === "servicing") body += servicingMenu();
  if(isRebuild) body+='<section class="trust-strip" aria-label="Engine rebuild terms"><span>'+(service.beyondTenMiles ? 'UK-wide recovery quoted upfront (free within 10 miles of B11 on rebuilds)' : 'Free recovery within 10 miles of B11 (rebuilds)')+'</span><span>£50 diagnostic credited on any same-visit repair</span><span>Standard warranty: '+warranty+'.</span><span>Typical turnaround 1–3 weeks</span><span>'+payment+'.</span></section>';
  if (landing?.showStandardWarranty) body+='<section class="section assurance-strip"><p><strong>Standard warranty:</strong> '+costs.repairWarranty+', subject to the written job terms.</p></section>';
  if(showEnginePrices) body+='<section class="section service-detail" aria-labelledby="engine-prices"><p class="section-kicker">Clear starting prices</p><h2 id="engine-prices">Engine rebuild starting prices</h2>'+priceTable('Engine rebuild starting prices', enginePrices)+(replacementLanding ? '<p class="cost-disclaimer">'+costs.startingPrices+'</p><p class="pricing-note">'+payment+'.</p>' : '<p class="pricing-note">Starting prices, not fixed quotes. The final price and repair scope are confirmed after inspection. '+payment+'.</p>')+serviceButtons("engine_prices")+'</section>'+(replacementLanding ? costHtml : "");
  if(service.heroIntro) body+=sections([["Discuss your engine rebuild",service.opening]]);
  if(service.points) body+='<section class="section intro-grid"><div><h2>'+esc(service.short)+'</h2></div><div class="intro-copy"><p>'+esc(service.desc)+'</p><ul class="check-list">'+service.points.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul></div></section>';
  if(service.slug==="timing-chain-replacement") body+=timingServices.chainCards({ esc });
  body+=sections(items);
  body+=sections(serviceNavigation[service.slug]||[]);
  body+=gallery;
  if(isRebuild) body+='<section class="section service-detail"><h2>Diagnosis and timing repair options</h2><div class="detail-copy"><p>When the extent of damage is unclear, start with <a href="/services/engine-diagnostics/">engine diagnostics and mechanical fault finding</a> before agreeing strip-down work. For chain-driven engines with viable repair options, read about <a href="/services/timing-chain-replacement/">timing chain assessment and replacement</a>. A timing repair and a full rebuild require different scopes; the fitted engine and inspection findings determine the route.</p></div></section>';
  if(service.symptoms) body+='<section class="section section-muted"><p class="section-kicker">Symptoms to report</p><h2>What has changed?</h2><ul class="check-list">'+service.symptoms.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul><p>Describe when the symptom started, whether warning lights appeared and whether the engine still runs.</p></section>';
  if(service.process) body+='<section class="section"><h2>From assessment to handover</h2><ol class="number-list">'+service.process.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol><p>'+esc(service.parts)+'</p></section>';
  if(isRebuild) body+='<section class="section assurance-strip"><p><strong>Standard warranty:</strong> '+business.warranty+'. <strong>Typical turnaround:</strong> '+business.timeframe+'.</p><p><strong>Free recovery within 10 miles</strong> of 56a Stratford Street North, Sparkbrook B11 1BP when proceeding with an engine rebuild; UK-wide recovery quoted upfront. <strong>£50 diagnostic credited in full</strong> against any repair booked on the same visit. '+payment+'.</p></section>'+serviceReviews();
  if(everydayLanding || service.slug==="timing-chain-replacement") body+=serviceReviews();
  body+=faqsHtml(faqs)+related(service);
  if(isRebuild||["timing-chain-replacement","clutch-replacement","engine-diagnostics"].includes(service.slug)) {
    body+=guideCards(service.slug, !everydayLanding);
  }
  body+=cta("#quote-bottom", messageLink, landing?.ctaHeading, everydayLanding)+bottom;
  const pathname="/services/"+service.slug+"/";
  writePage(pathname,layout({title:service.metaTitle||service.title+" | Quick Solution Vehicles",description:service.metaDescription||service.desc,pathname,body,faqs,service,...layoutContext}));
}
const homeFaqs = [
  ["Can you repair a car that has failed its MOT?","Yes. We repair mechanical MOT failures and advisories, including brakes and suspension, with same-day turnaround available on routine repairs (subject to parts and booking). We do not conduct MOT tests or retests; those are carried out at a testing station."],
  ["Do you replace control arms and wishbones?","Yes. We inspect suspension and steering faults, including control arms, wishbones, bushes and ball joints, then agree the repair needed. We do not provide wheel alignment or tracking."],
  ["Can I book ordinary servicing or brake repairs?","Yes. We handle oil and filter services, brake discs and pads, clutches, diagnostics and other general mechanical work as well as engine rebuilds, with same-day turnaround available on routine jobs (subject to parts and booking). Returning customers receive £15 off an oil and filter service booked within 12 months of any repair."],
  ["Do you offer free recovery or UK-wide recovery for engine rebuilds?","Yes. Recovery is FREE within 10 miles of 56a Stratford Street North, Sparkbrook, Birmingham B11 1BP when you go ahead with an engine rebuild. For vehicles outside 10 miles or anywhere in mainland UK, flatbed recovery is quoted upfront before collection."],
  ["How does the £50 diagnostic credit work?","Snap-on engine diagnostics are £50, credited in full against any repair you book on the same visit."],
  ["Do Ingenium engines use wet timing belts?","No. JLR 2.0 AJ200D/AJ200P engines use timing chains. We assess timing chain, balance shaft, turbo and oil dilution faults."],
  ["Which engines do you assess for wet-belt concerns?","Wet-belt-equipped Ford 1.0 EcoBoost (from £850), Ford 2.0 EcoBlue Transit/Custom (from £1,050) and earlier 1.2 PureTech variants (from £650). Every wet belt replacement includes a free oil and filter service and is usually completed within 48 hours of drop-off, subject to parts and workshop availability."],
  ["What warranty and payment methods apply?","Standard warranty on wet belts, timing chains, cambelts, clutches and engine rebuilds is "+warranty+". Used engines supplied and fitted carry 3 months or 3,000 miles, whichever comes first. "+payment+"."]
];
const homeTiles = [
  ["servicing", "Servicing", `Oil and filter from ${oilServicePrice}, full service from ${fullServicePrice} · £15 off for returning customers.`],
  ["brakes", "Brakes, discs & calipers", "Brake fitting labour from £40 a side · Calipers, pipes & van brakes."],
  ["suspension-steering-repairs", "Suspension & wishbones", "Wishbones labour from £70 · Drop links £40 · Springs & shocks £55."],
  ["mot-failure-repairs", "MOT failure repairs", "Fast mechanical MOT repairs (£70/hr) — send your failure sheet."],
  ["clutch-replacement", "Clutch & flywheel", "Clutches & DMF fitted from £449 (small cars) · Cars & vans · 6-month warranty."],
  ["gearbox-repairs", "Gearbox replacement & oil changes", "Manual fitting labour from £315 · Auto from £455 · Gearbox oil change from £45."],
  ["dsg-service-birmingham", "DSG & gearbox oil service", generalServices.find(service => service.slug === "dsg-service-birmingham").short],
  ["wheel-bearing-replacement", "Wheel bearings & driveshafts", "Bearing fitting labour from £70 · Driveshafts, CV joints & boots."],
  ["van-repairs-birmingham", "Commercial van repairs", "Transit, Custom, Vivaro, Sprinter & Transporter mechanical repairs (£70/hr)."],
  ["egr-valve-replacement-birmingham", "EGR valve & cooler replacement", "Mechanical EGR valve, cooler & intake manifold replacement (£70/hr)."],
  [timingServices.cambeltSlug, "Cambelt & water pump", "Dry cambelts and water pumps from £299 (VW/Audi TDI £399)."],
  ["engine-diagnostics", "Diagnostics (£50)", "Snap-on fault finding — credited on any same-visit repair."],
  ["cooling-system-repairs", "Cooling & water pumps", "Thermostats labour from £70 · Water pumps from £105."],
  ["timing-chain-replacement", "Timing chains", "VW/Audi from £549, BMW N47 £1,195, Ingenium £1,495."],
  [wetBelt.service.slug, "Wet belts (+ free oil service)", "EcoBoost £850, Transit EcoBlue £1,050, PureTech £650."],
  ["engine-rebuild-birmingham", "Engine rebuilds", "From £3,000 · Free 10-mile B11 recovery on rebuilds."],
  ["uk-nationwide-engine-rebuild-recovery", "UK-wide rebuild recovery", "UK flatbed recovery quoted upfront (free within 10mi of B11)."],
  ["bmw-specialist-birmingham", "BMW specialist & N47/N57", `BMW servicing from ${oilServicePrice}, brakes, N47 (£3,250) & N57 (£4,200).`],
  ["land-rover-jaguar-specialist-birmingham", "Land Rover & Jaguar", "Ingenium (£3,500), TDV6/SDV6 (£4,750) & chains."],
  ["ford-transit-ecoblue-wet-belt-birmingham", "Transit EcoBlue vans", "2.0 EcoBlue wet belts (£1,050) & rebuilds (£3,000)."],
  [timingServices.vagSlug, "VW & Audi engines", "VW, Audi, Skoda & SEAT timing and engine repairs."]
];
function homeServices() {
  return '<section class="section home-services"><h2>What we fix</h2><div class="home-tiles">'+
    homeTiles.map(([slug, title, copy]) => '<article><a href="/services/'+slug+'/"><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p></a></article>').join('')+
    '</div><a class="text-link" href="/services/">All workshop services →</a></section>';
}
function renderHome() {
  const areaLinksHtml = areaPages.map(a => '<a class="link-card" href="/areas/'+a.slug+'/">'+esc(a.name)+'</a>').join('');
  const body=hero("All-makes garage · Sparkbrook Birmingham","Car repairs, wet belts and engine rebuilds in Birmingham.","Need same-day servicing, brakes, a clutch, cambelt, wet belt (with free oil & filter service) or specialist engine rebuild? Quick Solution Vehicles in Sparkbrook handles everyday repairs and major engine work — with £50 diagnostics credited in full against any same-visit repair and free recovery within 10 miles of B11 on rebuilds.", { quoteHref: "#quote" })+trustStrip(maps, "rebuild", "Same-day routine repairs")+homeServices()+offerBand(false)+
    '<section class="section section-muted quote-teaser"><div><p class="section-kicker">Transparent starting prices</p><h2>Know how your repair will be quoted</h2><p>Send your registration and job for a reply within 30 minutes in opening hours. Written price agreed before work starts; '+payment+'.</p></div><a class="button button-primary" href="/pricing/">View pricing &amp; quotes</a></section>'+
    reviewSection("", { limit: 3, home: true })+
    workshopGallery(['5842','5849','5847'], "Workshop photos", { link: "/about/#workshop-photos" })+
    faqsHtml(homeFaqs)+
    '<section class="section local-seo"><h2>Serving Birmingham, the West Midlands &amp; UK-wide rebuilds</h2><p>Our 4-ramp Sparkbrook workshop supports drivers across Birmingham, Solihull, Edgbaston, Harborne, Oldbury, Quinton, Sutton Coldfield, Wolverhampton, Dudley, Walsall and Coventry — with free recovery within 10 miles of B11 1BP on engine rebuilds and <a href="/services/uk-nationwide-engine-rebuild-recovery/">UK-wide flatbed recovery quoted upfront.</a></p><div class="link-grid">'+areaLinksHtml+'</div><p>'+business.address+'</p><p><a class="text-link" href="/areas/">All West Midlands areas we cover →</a></p><p><a class="text-link" href="'+maps+'">Find the workshop on Google Maps</a></p></section>'+cta("#quote-bottom")+'<div id="quote-bottom">'+form()+'</div>';
  writePage("/",layout({title:"Quick Solution Vehicles: Car Repairs & Rebuilds Birmingham",description:"Quick Solution Vehicles in Birmingham: servicing, brakes, wet belts (+ free oil service), clutches & engine rebuilds. £50 diag credited on any repair.",pathname:"/",body,faqs:homeFaqs}));
}
function renderServices() {
  const body=hero("Workshop services","Car and van repair services in Birmingham","Choose the service that fits your car or van. We handle everyday mechanical repairs, MOT failures and specialist engine rebuilds. Call or WhatsApp the workshop to discuss the work.", { breadcrumb: breadcrumbs("Services"), hideEyebrow: true })+
    '<section class="section"><h2>Everyday car repairs, servicing and MOT work</h2>'+cards(generalServices.filter(service=>service.slug!=="engine-rebuilds"))+'</section>'+
    '<section class="section section-muted"><h2>All-makes and performance engine rebuilds</h2>'+cards([generalServices[0],...landingPages])+'</section>'+
    '<section class="section"><h2>BMW, JLR and engine rebuild planning</h2>'+cards(specialistServices)+'</section>'+
    '<section class="section"><h2>Independent specialist and repair services</h2>'+cards(customerServices)+'</section>'+cta();
  writePage("/services/",layout({title:"Car Repairs & Servicing Birmingham | QuickVS Garage",description:"Car servicing, brakes, suspension and control arms, clutches, diagnostics and mechanical MOT failure repairs in Sparkbrook, Birmingham. Engine rebuilds too.",pathname:"/services/",body}));
}
const enginePrices = [
    ["BMW N47", "From £3,250", "/services/bmw-n47-engine-rebuild/"],
    ["BMW B47", "From £3,500", "/services/all-makes-engine-rebuilds/"],
    ["BMW N57", "From £4,200", "/services/bmw-n57-engine-rebuild/"],
    ["JLR 2.0 Ingenium", "From £3,500", "/services/jlr-ingenium-engine-rebuild/"],
    ["JLR 3.0 TDV6 / SDV6", "From £4,750", "/services/jlr-tdv6-sdv6-engine-rebuild-uk/"],
    ["Ford Transit 2.0 EcoBlue", "From £3,000", "/services/ford-transit-ecoblue-engine-rebuild-uk/"],
    ["SVR / supercharged V8", "Quote only", "/services/performance-engine-rebuilds/"]
  ];
const priceTable = (caption, rows) => '<table class="price-table"><caption class="sr-only">'+esc(caption)+'</caption><thead><tr><th scope="col">Service</th><th scope="col">Price</th></tr></thead><tbody>'+rows.map(([title, price, url])=>'<tr><th scope="row">'+(url?'<a href="'+url+'">'+esc(title)+'</a>':esc(title))+'</th><td>'+esc(price)+'</td></tr>').join('')+'</tbody></table>';
function renderPricing() {
  const workshopPrices = [
    ["Engine diagnostics", "£50", "/services/engine-diagnostics/"],
    ...Object.values(servicingPlans).map(({ name, price, byRegistration }) => [
      name, `From ${price}${byRegistration ? ", by registration" : ""}`, "/services/servicing/"
    ]),
    ["Brake fitting (pads & discs)", "Labour from £40 per side", "/services/brakes/"],
    ["Wishbone fitting", "Labour from £70", "/services/suspension-steering-repairs/"],
    ["Wheel bearing fitting", "Labour from £70", "/services/wheel-bearing-replacement/"],
    ["Manual gearbox fitting", "Labour from £315", "/services/gearbox-repairs/"],
    ["DSG gearbox service (6-speed wet-clutch)", "£279", "/services/dsg-service-birmingham/"],
    ["General mechanical labour", "£70 per hour"],
    ["Clutch kit fitted (small cars)", "From £449", "/services/clutch-replacement/"],
    ["VW/Audi 1.2 & 1.4 TSI timing chain", "From £549", "/services/timing-chain-replacement/"],
    ["VW/Audi 1.8 & 2.0 TSI/TFSI timing chain", "From £795", "/services/timing-chain-replacement/"],
    ["Cambelt & water pump (small petrol)", "From £299", "/services/cambelt-replacement-birmingham/"],
    ["Cambelt & water pump (VW/Audi 1.6/2.0 TDI)", "From £399", "/services/cambelt-replacement-birmingham/"],
    ["Used engine supplied & fitted", "From £1,395", "/services/used-engine-supply-and-fit-birmingham/"],
    ["1.2 PureTech wet belt", "From £650", "/services/peugeot-citroen-puretech-wet-belt-birmingham/"],
    ["Ford 1.0 EcoBoost wet belt", "From £850", "/services/ford-ecoboost-wet-belt-birmingham/"],
    ["2.0 EcoBlue wet belt (Transit / Custom)", "From £1,050", "/services/ford-transit-ecoblue-wet-belt-birmingham/"]
  ];
  const body=hero("Workshop prices", "Car repair and engine rebuild prices", "Transparent Birmingham starting prices. Diagnostics £50 — credited in full against any same-visit repair. Wet belts include a free oil and filter service.", { quoteHref: "#quote", breadcrumb: breadcrumbs("Pricing") })+trustStrip(maps, "rebuild")+form()+
    '<div class="pricing-layout"><section class="pricing-panel"><h2>Everyday garage work</h2>'+priceTable('Everyday garage prices', workshopPrices)+
    '<p class="pricing-note">Servicing prices include parts and labour. Labour-only prices have parts and materials additional. Diagnostics £50, credited in full against any repair booked on the same visit.</p>'+
    '<p class="pricing-note">Every <a href="/services/wet-belt-replacement/">wet belt</a> includes a free oil and filter service (usually within 48 hrs). Returning customers: £15 off an oil and filter service booked within 12 months of any repair.</p>'+
    '<p class="pricing-note">Warranty: 6 months / 10,000 miles on belts, chains, clutches and rebuilds (used engines: 3 months / 3,000 miles). '+payment+'.</p></section>'+
    '<section class="pricing-panel"><h2>Engine rebuilds</h2>'+priceTable('Engine rebuild starting prices', enginePrices)+'<p class="pricing-note">Confirmed in writing after inspection. Free 10-mile B11 recovery on rebuilds; UK-wide quoted upfront. '+payment+'.</p></section></div>'+
    reviewSection("", { limit: 3, home: true })+
    '<section class="section pricing-contact"><h2>Need another repair?</h2><p>See <a href="/services/">all workshop services</a> or send your reg for a written quote.</p>'+contactButtons("pricing", "#quote")+'</section>'+mobileSections.quoteReturn();
  writePage("/pricing/",layout({title:"Car Repair & Engine Rebuild Prices Birmingham | QuickVS",description:"Birmingham prices: £50 diagnostics (credited on any same-visit repair), cambelts from £299, clutches from £449, wet belts from £650 & rebuilds from £3,000.",pathname:"/pricing/",body}));
}
function renderContact() {
  const contactFaqs = [homeFaqs[3], homeFaqs[4], homeFaqs[5], homeFaqs[6]];
  const body=hero("Contact the workshop","Get a quote for your service or repair.","Car servicing, brakes, clutches, wet belts (+ free oil service), MOT failure repairs or a major engine rebuild — send your reg for a reply within 30 minutes. £50 diagnostic credited on any same-visit repair.", { quoteHref: "#quote" })+trustStrip(maps, "rebuild")+form("other")+nextSteps()+
    '<section class="section contact-grid"><div class="contact-card"><h2>Workshop details</h2><address>'+business.address+'</address><p><a href="tel:'+business.primaryTel+'">'+business.primaryPhone+'</a><br><a href="mailto:'+business.email+'">'+business.email+'</a></p><p>'+business.hours+'</p><p>'+payment+'.</p><p>Free recovery within 10 miles of B11 1BP when proceeding with an engine rebuild; UK-wide recovery quoted upfront. £50 diagnostic credited in full against any repair booked on the same visit.</p><p>Standard wet belt, timing chain, cambelt, clutch and engine rebuild warranty: '+warranty+'. Used engines: 3 months or 3,000 miles.</p><a class="text-link" href="'+maps+'">Google Maps &amp; directions</a>'+workshopLocationMap("contact")+'<p><strong>Parking &amp; access</strong><br>Call the workshop if you need help planning your arrival.</p><p><a class="text-link" href="/pricing/">How pricing and quotations work</a></p></div><div class="contact-panel"><h2>What to send on WhatsApp</h2><ul class="check-list"><li>Your name, vehicle registration, make/model and mileage</li><li>The service or repair you need, or the fault symptoms</li><li>A photograph of the MOT failure report, if relevant</li><li>Whether the vehicle drives safely or needs local / UK-wide recovery</li><li>Any existing fault report or useful photographs</li></ul><p>For serious engine faults, do not run a distressed engine just to record the noise. We will discuss the assessment needed before major work is agreed.</p>'+contactButtons("contact", "#quote")+'</div></section>'+reviewSection("", { limit: 3, home: true })+faqsHtml(contactFaqs)+cta("#quote")+mobileSections.quoteReturn();
  writePage("/contact/",layout({title:"Contact Quick Solution Vehicles LTD | Birmingham Workshop",description:"Call 07522 179040 or WhatsApp your reg for servicing, wet belts, clutches, MOT repairs or engine rebuilds in Birmingham B11. £50 diag credited on repair.",pathname:"/contact/",body,faqs:contactFaqs}));
}
function renderAbout() {
  const body=hero("Quick Solution Vehicles LTD","A mechanical workshop in Sparkbrook, Birmingham.","We handle general mechanical repairs alongside engine rebuild enquiries across all makes, models and engine ranges.")+
    sections([["Family-run workshop in Sparkbrook","Quick Solution Vehicles handles general mechanical repairs and specialist engine rebuilds from its Sparkbrook workshop. Call with your registration and the work you need, and we’ll discuss the next step."]])+
    sections([["A clear repair decision before major work","Our approach starts with the complaint, the engine or vehicle specification and the evidence from inspection. A warning light does not automatically identify a failed component, and a non-runner does not automatically require another engine. We discuss assessment, findings and the scope before major work proceeds. Engine rebuilds typically take 1–3 weeks depending on parts availability and internal damage. The standard engine-rebuild warranty is "+warranty+"."],["Visit or contact the workshop",business.address+". We are open "+business.hours+" Call "+business.primaryPhone+", WhatsApp your registration and fault, or email "+business.email+". "+payment+". Mechanical MOT failures can be repaired here, with the test and retest handled by a testing station."],["Company details","Quick Solution Vehicles LTD is registered under Company No. 16525397. Our 4-ramp workshop covers petrol and diesel engines, commercial vans and performance vehicles, together with Snap-on diagnostics (£50, credited in full against any repair booked on the same visit), timing, brake, clutch and other mechanical work. Recovery is free within 10 miles of Sparkbrook B11 1BP when proceeding with an engine rebuild, and UK-wide recovery is quoted upfront."]])+workshopGallery(['5842','0438','0434','6201','6203','0441'], "Workshop photos", { id: "workshop-photos" })+reviewSection()+cta();
  writePage("/about/",layout({title:"About Quick Solution Vehicles LTD | Sparkbrook Birmingham",description:"Quick Solution Vehicles LTD, Company No. 16525397. All-makes engine rebuilds and mechanical repairs at 56a Stratford Street North, Birmingham B11 1BP.",pathname:"/about/",body}));
}
function renderReviews() {
  writePage("/testimonials/",layout({title:"Google Customer Reviews | Quick Solution Vehicles Birmingham",description:"Read customer feedback on SVR, Range Rover and MINI engine rebuilds and mechanical repairs at Quick Solution Vehicles in Birmingham.",pathname:"/testimonials/",
    body:hero("Customer feedback","Google reviews from workshop customers","Read the customer reviews below and visit our Google profile for the current feedback.")+reviewSection()+cta()}));
}
function guideCards(serviceSlug, engineFocused = false) {
  const selected=serviceSlug ? guides.filter(g=>g.services.includes(serviceSlug)) : guides;
  if(!selected.length) return '';
  const heading = engineFocused ? "Plan your engine assessment" : "Related repair guides";
  return '<section class="section section-muted"><h2>'+heading+'</h2><div class="link-grid">'+selected.map(g=>'<a class="link-card" href="/blog/'+g.slug+'/">'+esc(g.title)+'</a>').join('')+'</div></section>';
}
function renderGuide(article) {
  const pathname="/blog/"+article.slug+"/";
  const engineFocused = !paidLandings[article.services[0]]?.ctaHeading;
  const body=hero("Workshop guide", article.title, article.intro, { breadcrumb: breadcrumbs(article.title, ["Repair advice", "/blog/"]), hideEyebrow: true })+'<section class="section"><p>By Quick Solution Vehicles LTD · Published <time datetime="'+article.published+'">'+new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(article.published+'T12:00:00Z'))+'</time></p></section>'+workshopGallery(article.photos||[article.photo],article.photoHeading||'Workshop inspection in pictures')+sections(article.sections)+'<section class="section section-muted"><h2>Related repair services</h2>'+cards(allServices.filter(s=>article.services.includes(s.slug)))+'</section>'+guideCards(undefined, engineFocused)+cta();
  writePage(pathname,layout({title:article.metaTitle,description:article.description,pathname,body,article}));
}
function renderAdvice() {
  const body=hero("Practical repair advice","Before you drive with an engine fault","The symptoms and the circumstances matter. These checks help you describe the problem to the workshop and plan the right next step.", { breadcrumb: breadcrumbs("Repair advice"), hideEyebrow: true })+
    sections([["Red oil warning, knocking or sudden timing noise","A red oil-pressure warning is different from a routine service reminder. Stop safely and switch the engine off if a serious oil warning or heavy knocking develops. Continuing to run a distressed engine can increase internal damage. An oil level check can provide useful information, but a correct level does not prove that pressure is adequate. Tell the workshop when the warning appeared, whether noise accompanied it and what happened immediately beforehand. Do not repeatedly restart the engine merely to see whether the warning goes away."],["Overheating and coolant loss","A temperature warning, steam or sudden coolant loss calls for a safe stop and assessment. Do not open a hot cooling system. The repair may involve a leak, circulation fault (see our [water pump and cooling system repairs](/services/cooling-system-repairs/)) or more extensive damage; overheating alone does not prove that the head gasket is the original cause, though suspected cases should start with a [head gasket repair assessment](/services/head-gasket-repair-birmingham/). Tell us whether the coolant level has been dropping, the heater behaviour changed or another garage recently worked on the cooling system. A pressure test and relevant mechanical checks may be needed before choosing parts or deciding whether internal engine work is required."],["Non-start and fault-code reports","Describe whether the engine turns normally, clicks, cranks unusually quickly or will not turn. Those are different starting points for diagnosis. Keep any existing code report and note whether the fault is intermittent, hot or cold. A stored code identifies a detected condition; the wiring, supply, fuel, timing or mechanical cause still needs checking. Tell us about recent battery, engine or timing work and whether the vehicle stopped while moving. Send the registration and running status before arranging recovery so the initial assessment and access can be discussed."],["Timing chains and wet belts are different designs","BMW N47/N57 and JLR 2.0 Ingenium enquiries often involve timing chains. Wet-belt assessment applies to particular Ford EcoBoost/EcoBlue and earlier PureTech engines. Similar names and engine capacities do not prove that the drive design is the same. A preventative belt or chain job also differs from repairing an engine after timing loss. We identify the fitted engine, consider its maintenance record and assess any associated damage before agreeing the scope. Use the service pages below to read about the relevant repair route."]])+
    '<section class="section section-muted"><h2>Relevant workshop services</h2>'+cards(allServices.filter(s=>["engine-diagnostics","timing-chain-replacement","cambelt-replacement-birmingham"].includes(s.slug)))+'</section>'+cta();
  writePage("/blog/",layout({title:"Engine Warning Signs & Repair Advice | QuickVS",description:"Practical guidance on oil warnings, knocking, overheating, non-starts, timing chains and wet belts from Quick Solution Vehicles in Birmingham.",pathname:"/blog/",body:body+guideCards()}));
}
function renderPrivacy() {
  const body=hero("Privacy & cookies","Your enquiries and optional measurement cookies","This page explains the contact information you choose to send and the optional analytics and ad measurement cookies used on this website.")+
    sections([["Workshop enquiries","Quick Solution Vehicles LTD, Company No. 16525397, uses information you provide by phone, email or WhatsApp to respond to your enquiry, assess the work and administer an agreed repair. This can include your name, contact details, vehicle registration and fault description. Relevant information may need to be shared with an agreed recovery provider, parts supplier or warranty provider where necessary for the work. Contact info@quickvs.com about how your enquiry information is handled or to request access, correction or deletion, subject to any applicable record-keeping requirements."],["Online quote requests","The quote form collects your vehicle registration, name, phone number, job type and any mileage or message you choose to provide. We use these details to handle your enquiry and take steps at your request before a repair agreement. Web3Forms processes and forwards your submission to our workshop email. We also receive the page the enquiry came from. If you accept optional measurement cookies, a successful request records the job category and page path in Google Analytics. Your registration, name, phone, mileage and message are kept out of analytics."],["Analytics and ad measurement cookies","If you accept, we use Google Analytics 4 and Google Ads conversion measurement to understand page use, contact-button clicks and which Google ads lead to enquiries. Google Analytics cookies (_ga and _ga_*) distinguish browsers and keep visits together. Google Ads measurement cookies (_gcl_au and _gcl_aw) help link ad clicks to enquiries. These cookies are only set after you consent; before you accept, only cookieless signals with redacted ad data are sent. We do not use them for personalised advertising. Contact-click events record the contact method and page, not your registration or message. Only Google ad click identifiers and UTM campaign labels are retained from page URL query parameters; other parameters and fragments are excluded. Google processes this measurement data. We rely on your consent for these cookies and the related personal data processing. Rejecting leaves every workshop contact option available. Your choice is stored in your browser for 180 days. You can withdraw or change consent at any time using Cookie settings in the footer; rejecting stops measurement and clears these cookies from this site."],["External contact services and retention","Opening WhatsApp or Google Maps takes you to a service operated by that provider, whose own privacy terms apply. Your email provider and telephone service also process communications through their systems. We retain enquiry and repair information for as long as needed to handle the work and applicable business records. Avoid sending information that is unnecessary for your vehicle enquiry. You can contact the workshop at 56a Stratford Street North, Sparkbrook, Birmingham B11 1BP, or email info@quickvs.com."]]);
  writePage("/privacy/",layout({title:"Privacy & Cookies | Quick Solution Vehicles LTD",description:"How Quick Solution Vehicles LTD handles workshop enquiries and optional analytics and ad measurement cookies. Contact info@quickvs.com.",pathname:"/privacy/",body}));
}
function renderAreas() {
  const body = hero("Areas we cover", "Serving Birmingham, the West Midlands & UK-wide engine rebuilds", "Visit our 4-ramp workshop in Sparkbrook, Birmingham (B11 1BP) or arrange recovery. Free recovery within 10 miles of B11 1BP on engine rebuilds; UK-wide flatbed collection quoted upfront.", { breadcrumb: breadcrumbs("Areas covered"), hideEyebrow: true, quoteHref: "#quote" })+
    trustStrip(maps, "upfront")+offerBand(true)+
    '<section class="section"><h2>West Midlands areas we serve</h2><p>Select your area below for travel times, recovery details and popular local services.</p><div class="area-grid">'+
    areaPages.map(a => '<a class="area-card" href="/areas/'+a.slug+'/"><h3>'+esc(a.name)+'</h3><p>'+esc(a.distance)+'</p></a>').join('')+
    '</div></section>'+
    '<section class="section section-muted"><h2>Outside the West Midlands?</h2><p>We recover and rebuild failed engines from across mainland UK. See our <a href="/services/uk-nationwide-engine-rebuild-recovery/">UK-wide engine rebuild and recovery service</a> for upfront flatbed collection quotes and starting prices.</p></section>'+
    form("engine_rebuild")+cta("#quote");
  writePage("/areas/", layout({ title: "Areas Covered | West Midlands Garage & Recovery | QuickVS", description: "Quick Solution Vehicles in Sparkbrook B11 serves Solihull, Edgbaston, Oldbury, Sutton Coldfield, Wolverhampton, Coventry & UK-wide engine rebuild recovery.", pathname: "/areas/", body }));
}
function renderArea(area) {
  const pathname = "/areas/" + area.slug + "/";
  const body = hero("West Midlands coverage", area.title, area.intro, { breadcrumb: breadcrumbs(area.name, ["Areas covered", "/areas/"]), hideEyebrow: true, quoteHref: "#quote", lead: area.distance })+
    trustStrip(maps, area.beyondTenMiles ? "upfront" : "rebuild")+form("servicing_repair")+offerBand(area.beyondTenMiles)+
    sections(area.sections)+
    reviewSection("", { limit: 3, home: true })+
    faqsHtml(area.faqs)+
    '<section class="section section-muted"><h2>Other West Midlands areas</h2><div class="link-grid">'+
    areaPages.filter(a => a.slug !== area.slug).map(a => '<a class="link-card" href="/areas/'+a.slug+'/">'+esc(a.name)+'</a>').join('')+
    '<a class="link-card" href="/services/uk-nationwide-engine-rebuild-recovery/">UK-wide engine rebuild recovery</a></div></section>'+
    cta("#quote");
  writePage(pathname, layout({ title: area.metaTitle, description: area.desc, pathname, body, faqs: area.faqs }));
}
if (!updateBaseline) { snapshotPublicHtml(publicRoot); preparePublicOutput(); }
renderHome(); renderServices(); allServices.forEach(renderService); renderAreas(); areaPages.forEach(renderArea); renderPricing(); renderContact(); renderAbout(); renderReviews(); renderAdvice(); guides.forEach(renderGuide); renderPrivacy();
delete dates["/services/timing-belt-replacement/"];
const legacyBeltDir = path.join(output, "services/timing-belt-replacement");
fs.mkdirSync(legacyBeltDir, {recursive:true});
fs.writeFileSync(path.join(legacyBeltDir, "index.html"), '<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cambelt page moved | QuickVS</title><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=/services/cambelt-replacement-birmingham/"><link rel="canonical" href="https://quickvs.com/services/cambelt-replacement-birmingham/"></head><body><main><h1>Cambelt replacement</h1><p>This information is now on our <a href="/services/cambelt-replacement-birmingham/">cambelt replacement page</a>.</p></main></body></html>\n');
if (updateBaseline) fs.writeFileSync(datesFile, JSON.stringify(dates, null, 2)+"\n");
function buildLlmsTxt() {
  const serviceLines = allServices.map(s => `- [${s.title}](${urlFor("/services/" + s.slug + "/")}): ${s.metaDescription || s.desc}`);
  const areaLines = areaPages.map(a => `- [${a.name}](${urlFor("/areas/" + a.slug + "/")}): ${a.desc}`);
  const guideLines = guides.map(g => `- [${g.title}](${urlFor("/blog/" + g.slug + "/")}): ${g.description}`);
  return [
    "# Quick Solution Vehicles LTD (QuickVS)",
    "",
    "> Independent all-makes mechanical garage and specialist engine-rebuild workshop in Sparkbrook, Birmingham (B11 1BP), serving Birmingham, the West Midlands and UK-wide engine rebuild recovery.",
    "",
    "## Workshop Details",
    `- Legal name: ${business.legalName} (Companies House No. ${business.companiesHouse})`,
    `- Address: ${business.address}`,
    `- Phone & WhatsApp: ${business.primaryPhone} (${business.primaryTel})`,
    `- Email: ${business.email}`,
    `- Opening hours: ${business.hours}`,
    `- Customer feedback: ${reviewSummary}`,
    `- Facilities: 4-ramp Sparkbrook workshop with Snap-on diagnostic equipment`,
    `- Payment: ${payment}. No payment plans or finance. Not registered for Value Added Tax.`,
    `- Warranty: Standard warranty on wet belts, timing chains, cambelts, clutches and engine rebuilds is ${warranty}. Used engines supplied and fitted carry 3 months or 3,000 miles, whichever comes first. Individual job terms are confirmed in writing.`,
    "- Recovery: Free recovery within 10 miles of Sparkbrook B11 1BP when proceeding with an engine rebuild; UK-wide flatbed recovery quoted upfront.",
    "- Service boundaries: Mechanical MOT failure and advisory repairs only (no MOT testing); customer-supplied tyre fitting only (no tyre sales); no wheel alignment/tracking, bodywork, internal gearbox rebuilds or DPF cleaning.",
    "",
    "## Approved Starting Prices (GBP)",
    "- Engine diagnostics: £50 (credited in full against any repair booked on the same visit)",
    `- Servicing (includes parts and labour): Oil and filter from ${oilServicePrice}; Interim from ${servicingPlans.interim.price}; Full from ${fullServicePrice}; Major from ${servicingPlans.major.price} (confirmed by registration). Returning customers receive £15 off an oil and filter service booked within 12 months of any repair.`,
    "- Routine mechanical labour-only starting rates (£70/hour benchmark; parts confirmed separately by registration): Brake fitting from £40 per side; Wishbone / lower arm from £70; Anti-roll bar drop links from £40; Coil spring or shock absorber from £55 rear / £90 front; Wheel bearing from £70; Standalone auxiliary-driven water pump from £105; Thermostat from £70; Battery fitting from £25; Starter motor or alternator from £70; Exhaust section from £55; Manual gearbox replacement fitting from £315 (automatic from £455); Manual gearbox oil change from £45.",
    "- 6-speed wet-clutch DSG gearbox service (fluid and filter change): £279 (other wet-clutch DSG / S tronic quoted by registration; dry-clutch DSG not priced).",
    "- Clutch kit fitted (small cars): from £449 (DMF and vans quoted by registration).",
    "- Cambelt and water pump: from £299 (small petrol) and £399 (VW/Audi 1.6/2.0 TDI).",
    "- Planned wet belt replacement (includes free oil and filter service; usually completed within 48 hours of drop-off): 1.2 PureTech from £650; Ford 1.0 EcoBoost from £850; Ford Transit / Transit Custom 2.0 EcoBlue from £1,050.",
    "- Timing chain replacement: VW/Audi 1.2 & 1.4 TSI from £549; VW/Audi 1.8 & 2.0 TSI/TFSI from £795; BMW N47 from £1,195; JLR 2.0 Ingenium diesel from £1,495; others quoted by registration.",
    "- Used engine supplied and fitted: from £1,395 (common smaller engines; larger diesels quoted by registration).",
    "- Engine rebuild starting prices (confirmed after inspection, not fixed quotes): Ford Transit 2.0 EcoBlue from £3,000; BMW N47 from £3,250; BMW B47 from £3,500; JLR 2.0 Ingenium (AJ200D/AJ200P) from £3,500; BMW N57 from £4,200; JLR 3.0 TDV6/SDV6 from £4,750; SVR / supercharged V8 quote only.",
    "",
    "## Core Pages",
    `- [Homepage](${urlFor("/")})`,
    `- [All Workshop Services](${urlFor("/services/")})`,
    `- [Workshop Prices & Quotes](${urlFor("/pricing/")})`,
    `- [Areas Covered](${urlFor("/areas/")})`,
    `- [Repair Advice & Guides](${urlFor("/blog/")})`,
    `- [Google Customer Reviews](${urlFor("/testimonials/")})`,
    `- [About Quick Solution Vehicles](${urlFor("/about/")})`,
    `- [Contact & Free Quote](${urlFor("/contact/")})`,
    "",
    "## Workshop Services",
    ...serviceLines,
    "",
    "## West Midlands Areas Covered",
    ...areaLines,
    "",
    "## Repair Advice Guides",
    ...guideLines,
    ""
  ].join("\n");
}
fs.writeFileSync(path.join(output,"sitemap.xml"),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitePages.map(p=>'  <url><loc>'+urlFor(p)+'</loc><lastmod>'+dates[p]+'</lastmod></url>').join("\n")+'\n</urlset>\n');
fs.writeFileSync(path.join(output,"robots.txt"),"User-agent: *\nAllow: /\n\nSitemap: https://quickvs.com/sitemap.xml\n");
fs.writeFileSync(path.join(output,"llms.txt"),buildLlmsTxt(),"utf8");
fs.writeFileSync(path.join(output,".nojekyll"),"");
const notFoundBody=hero("Page not found","We couldn't find that page.","Use the services list or speak directly to the workshop about your vehicle.")+cta();
fs.writeFileSync(path.join(output,"404.html"),stripInternalComments(layout({title:"Page Not Found | Quick Solution Vehicles",description:"Find workshop services or contact Quick Solution Vehicles in Birmingham.",pathname:"/404.html",body:notFoundBody,noindex:true})));
console.log("Generated "+sitePages.length+" canonical pages and a dedicated 404 page.");


