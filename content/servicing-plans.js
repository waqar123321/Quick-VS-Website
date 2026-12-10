module.exports = {
  oilAndFilter: {
    name: "Oil and filter service",
    price: "£79.95",
    includes: [
      "Engine oil to the manufacturer's specification",
      "New oil filter"
    ]
  },
  interim: {
    name: "Interim service",
    price: "£100",
    interval: "Every 6 months or 6,000 miles",
    includes: [
      "Everything in the oil and filter service",
      "Fluid top-ups: screenwash, coolant, brake fluid and power steering fluid",
      "Checks on lights, horn, wipers and washers",
      "Tyre tread and pressures checked and set",
      "Visual check of brake pads, discs and pipes",
      "Visual check of steering, suspension and exhaust",
      "Oil and fluid leak check",
      "Service light reset and service record stamp"
    ]
  },
  full: {
    name: "Full service",
    price: "£130",
    interval: "Every 12 months or 12,000 miles",
    includes: [
      "Everything in the interim service",
      "New air filter",
      "Brake fluid condition and antifreeze strength checked",
      "Hoses, radiator and auxiliary drive belt checked",
      "Steering rack and driveshaft gaiters, shock absorbers, springs and wheel bearings checked",
      "Handbrake operation checked",
      "Cambelt replacement interval advice",
      "Pollen filter replaced if needed (quoted separately)"
    ]
  },
  major: {
    name: "Major service",
    price: "£150",
    byRegistration: true,
    interval: "Every 2 years or 24,000 miles",
    includes: [
      "Everything in the full service",
      "New spark plugs (petrol) or fuel filter (diesel), where due",
      "Clutch operation checked"
    ]
  }
};
