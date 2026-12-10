// Seasprite stock & trade prices, transcribed from the Google Sheet
// "2026 SEASPRITE Trade Prices / STOCK" on 10 Dec 2026 (one tab per brand).
// Prices in £: dealer + trade are ex VAT, rrp is inc VAT. null = not given.
// Stock: number = counted units. "ok" = sheet says in stock without a count.
// "so" = special order. "req" = no stock info in the sheet (on request).
// due = quantity due in / in production.

export const brands = [
  { slug: "ezzy", name: "Ezzy", tagline: "Windsurf sails, masts and accessories", sort: 1 },
  { slug: "rrd", name: "RRD", tagline: "Windsurf, kite, wing, SUP and foil", sort: 2 },
  { slug: "chinook", name: "Chinook", tagline: "Booms, bases, extensions and parts", sort: 3 },
  { slug: "mk-booms", name: "MK Booms", tagline: "100% carbon booms", sort: 4 },
  { slug: "atan", name: "Atan", tagline: "Wetsuit boots with a barefoot feel", sort: 5 },
  { slug: "windsurfing-hawaii", name: "Windsurfing Hawaii", tagline: "Since 1974. Tees and caps", sort: 6 },
  { slug: "seasprite", name: "Seasprite", tagline: "Our own-label masts", sort: 7 },
  { slug: "av-boards", name: "AV Boards", tagline: "Boards and clothing", sort: 8 },
  { slug: "lefeet", name: "Lefeet", tagline: "Underwater scooters", sort: 9 },
];

// Helper builders keep the transcription short. Each product:
// { brand, category, name, options:[...], notes, special, clearance, min, due_note, variants:[{title, options, sku?, d, t, r, s, due}] }
const P = [];
const add = (p) => P.push(p);

// ---------- EZZY SAILS (stock split by colour) ----------
function sail(name, category, colours, rows, extra = {}) {
  const variants = [];
  for (const [size, d, t, r, stock = [], due = [], so] of rows) {
    colours.forEach((c, i) => variants.push({
      title: `${size} / ${c}`, options: { Size: size, Colour: c },
      d, t, r, s: so ? "so" : (stock[i] ?? 0), due: due[i] ?? 0,
    }));
  }
  add({ brand: "ezzy", category, name, options: ["Size", "Colour"], due_note: "End Nov", variants, ...extra });
}
const SO = true;
sail("Ezzy Zorro", "Sails", ["Yellow", "Red"], [
  ["3.2", 415.69, 461.88, 779, [], [], SO],
  ["3.6", 421.32, 468.13, 789, [0, 1]],
  ["4.0", 426.94, 474.38, 809, [1, 1]],
  ["4.4", 438.19, 486.88, 819, [1, 0]],
  ["4.8", 449.44, 499.38, 839],
  ["5.2", 455.07, 505.63, 849, [0, 1]],
], { description: "4-batten wave sail. 2027 model." });
sail("Ezzy Taka", "Sails", ["Orange", "Yellow"], [
  ["3.8", 449.44, 499.38, 799, [], [], SO],
  ["4.1", 460.69, 511.88, 819, [], [], SO],
  ["4.5", 466.32, 518.13, 829, [], [], SO],
  ["4.7", 471.94, 524.38, 839, [], [], SO],
  ["5.0", 477.57, 530.63, 849, [], [], SO],
  ["5.3", 483.19, 536.88, 859, [], [], SO],
], { description: "3 & 3/4-batten wave sail. 2027 model.", special: true });
sail("Ezzy Wave", "Sails", ["Green", "Orange"], [
  ["2.8", 407.82, 453.13, 725, [], [], SO],
  ["3.0", 410.07, 455.63, 729, [], [], SO],
  ["3.4", 415.69, 461.88, 739, [0, 1]],
  ["3.7", 421.32, 468.13, 749, [1, 1]],
  ["4.0", 426.94, 474.38, 759, [1, 1]],
  ["4.2", 432.57, 480.63, 769, [2, 2]],
  ["4.5", 438.19, 486.88, 779, [0, 1]],
  ["4.7", 443.82, 493.13, 789, [3, 2]],
  ["5.0", 449.44, 499.38, 799, [2, 2]],
  ["5.2", 455.07, 505.63, 809, [1, 2]],
  ["5.5", 460.69, 511.88, 819, [1, 2]],
  ["5.8", 466.32, 518.13, 829, [1, 0]],
  ["6.3", 471.94, 524.38, 839],
], { description: "Wave sail. 2027 model." });
sail("Ezzy Zeta", "Sails", ["Green", "Red"], [
  ["3.7", 421.32, 468.13, 749],
  ["4.0", 426.94, 474.38, 759, [0, 1]],
  ["4.2", 432.57, 480.63, 769, [0, 1]],
  ["4.5", 438.19, 486.88, 779, [1, 2]],
  ["4.7", 443.82, 493.13, 789, [1, 1]],
  ["5.0", 449.44, 499.38, 799, [0, 1]],
  ["5.2", 455.07, 505.63, 809, [0, 1]],
  ["5.5", 460.69, 511.88, 819, [1, 1]],
  ["5.8", 466.32, 518.13, 829, [0, 1]],
  ["6.4", 471.94, 524.38, 839, [0, 1]],
  ["6.8", 477.57, 530.63, 849],
], { description: "5-batten freewave sail. 2027 model." });
sail("Ezzy Cheetah", "Sails", ["Yellow/Red", "Green/Orange"], [
  ["5.0", 460.69, 511.88, 819],
  ["5.5", 466.32, 518.13, 829, [0, 1]],
  ["6.0", 477.57, 530.63, 849, [1, 0]],
  ["6.5", 483.19, 536.88, 859, [3, 0]],
  ["7.0", 488.82, 543.13, 869, [0, 1]],
  ["7.5", 494.44, 549.38, 879, [1, 0]],
  ["8.0", 505.69, 561.88, 899],
  ["8.5", 516.94, 574.38, 919, [1, 0]],
  ["9.5", 533.82, 593.13, 949, [], [], SO],
], { description: "Freeride no-cam sail. 2027 model." });
sail("Ezzy Lion", "Sails", ["Green", "Orange"], [
  ["6.0", 620.33, 689.25, 919, [], [], SO],
  ["6.5", 627.08, 696.75, 929, [], [], SO],
  ["7.0", 633.83, 704.25, 939, [], [], SO],
  ["7.5", 640.58, 711.75, 949, [], [], SO],
  ["8.0", 660.83, 734.25, 979, [], [], SO],
  ["8.5", 674.33, 749.25, 999, [], [], SO],
  ["9.5", 708.08, 786.75, 1049, [], [], SO],
], { description: "Freerace 2-cam sail. SDM cams included. 2027 model.", special: true });
sail("Ezzy Cross", "Sails", ["Red", "Green"], [
  ["2.5", 426.94, 474.38, 759, [], [], SO],
  ["2.8", 438.19, 486.88, 779, [], [], SO],
  ["3.4", 443.82, 493.13, 789, [], [], SO],
  ["4.0", 449.44, 499.38, 799, [], [], SO],
  ["4.7", 460.69, 511.88, 819, [], [], SO],
  ["5.2", 466.32, 518.13, 829, [], [], SO],
  ["5.7", 483.19, 536.88, 859, [], [], SO],
  ["6.2", 494.44, 549.38, 879, [], [], SO],
  ["6.7", 505.69, 561.88, 899, [], [], SO],
  ["8.0", 528.19, 586.88, 939, [], [], SO],
], { description: "Foil & freeride sail. 2027 model.", special: true });

// Legacy: colours vary. The sheet's colour split doesn't always add up to its total, so stock is by size.
add({ brand: "ezzy", category: "Sails", name: "Ezzy Legacy", options: ["Size"], description: "Allround sail. Colours vary.",
  notes: "Colours vary: ask for the colours currently in stock.",
  variants: [
    ["3.7", 329.40, 366.00, 549, 6], ["4.2", 335.40, 372.67, 559, 2], ["4.7", 341.40, 379.33, 569, 5],
    ["5.2", 347.40, 386.00, 579, 4], ["5.5", 353.40, 392.67, 589, 2], ["5.8", 359.40, 399.33, 599, 4],
    ["6.5", 377.40, 419.33, 629, 4], ["7.5", 389.40, 432.67, 649, 3],
  ].map(([size, d, t, r, s]) => ({ title: size, options: { Size: size }, d, t, r, s })) });

add({ brand: "ezzy", category: "Sails", name: "Ezzy Kids Sail Set", options: ["Sizes"], special: true, description: "Two dacron kids' sails.",
  variants: [
    { title: "1.0 & 1.5", options: { Sizes: "1.0 & 1.5" }, d: 317.40, t: 352.67, r: 529, s: "so" },
    { title: "2.0 & 2.5", options: { Sizes: "2.0 & 2.5" }, d: 347.40, t: 386.00, r: 579, s: "so" },
  ] });

add({ brand: "ezzy", category: "Rig packages", name: "Ezzy Legacy Rig Package", options: ["Size"],
  variants: [
    ["3.7", 640.90, 999], ["4.2", 651.96, 1045], ["4.7", 654.54, 1055], ["5.2", 665.60, 1065],
    ["5.5", 674.12, 1088], ["5.8", 679.66, 1099], ["6.5", 698.74, 1125], ["7.5", 722.49, 1166],
  ].map(([size, t, r]) => ({ title: size, options: { Size: size }, d: null, t, r, s: "req" })) });

// ---------- EZZY MASTS ----------
const mastRows = (rows) => rows.map(([title, d, t, r, s, due]) => {
  const [len, ...rest] = title.split(" ");
  return { title, options: { Length: len, Type: rest.join(" ") }, d, t, r, s, due };
});
add({ brand: "ezzy", category: "Masts", name: "Ezzy RDM 91% 'Hookipa' Mast", options: ["Length", "Type"],
  due_note: "Due (date TBC)", variants: mastRows([
    ["340 complete", 250.32, 278.13, 445, "ok", "yes"], ["370 complete", 253.13, 281.25, 450, "ok", "yes"],
    ["400 complete", 261.57, 290.63, 465, "ok", "yes"], ["430 complete", 272.82, 303.13, 485, "ok", "yes"],
    ["460 complete", 284.07, 315.63, 505, "ok", "yes"], ["490 complete", 317.82, 353.13, 565, 0, "yes"],
    ["340 half (base or top)", 131.63, 146.25, 234, "ok", "yes"], ["370 half (base or top)", 133.32, 148.13, 237, "ok", "yes"],
    ["400 half (base or top)", 137.82, 153.13, 245, "ok", "yes"], ["430 half (base or top)", 143.44, 159.38, 255, "ok", "yes"],
    ["460 half (base or top)", 149.63, 166.25, 266, "ok", "yes"], ["490 half (base or top)", 167.07, 185.63, 297, 0, "yes"],
  ]) });
add({ brand: "ezzy", category: "Masts", name: "Ezzy RDM 60% 'Legacy' Mast", options: ["Length", "Type"], variants: mastRows([
  ["315 complete (145 + 340T)", 156.94, 174.38, 279, "ok"], ["340 complete", 156.94, 174.38, 279, "ok"],
  ["370 complete", 162.57, 180.63, 289, "ok"], ["400 complete", 168.19, 186.88, 299, "ok"],
  ["430 complete", 171.57, 190.63, 305, "ok"], ["460 complete", 185.07, 205.63, 329, "ok"],
  ["315 base (145)", 82.13, 91.25, 146.48, "ok"], ["340 half (base or top)", 82.13, 91.25, 146.48, "ok"],
  ["370 half (base or top)", 85.50, 95.00, 151.73, "ok"], ["400 half (base or top)", 88.32, 98.13, 156.98, "ok"],
  ["430 half (base or top)", 90.00, 100.00, 160.13, "ok"], ["460 half (base or top)", 97.32, 108.13, 172.73, "ok"],
]) });
const single = (brand, category, name, d, t, r, s, extra = {}) =>
  add({ brand, category, name, options: [], variants: [{ title: "Default", options: {}, d, t, r, s, sku: extra.sku, due: extra.due }], ...extra });
single("ezzy", "Masts", "Ezzy Mast Sleeve", 9.56, 10.62, 16.99, "ok");
single("ezzy", "Bags", "Ezzy Padded Mast Bag", 16.87, 18.74, 29.99, "ok");

// Seasprite own-label masts: dealer from the Ezzy tab, counted stock from the SSS Masts tab.
add({ brand: "seasprite", category: "Masts", name: "Seasprite 40% Carbon RDM Mast", options: ["Length"],
  description: "40% carbon reduced-diameter mast, complete.",
  variants: [
    ["270", 78.74, 87.49, 139.99, 3], ["315", 78.74, 87.49, 144.99, 1], ["340", 84.37, 93.74, 149.99, 5],
    ["370", 89.99, 99.99, 159.99, 6], ["400", 95.62, 106.24, 169.99, 7], ["430", 101.24, 112.49, 179.99, 11],
    ["460", null, 118.74, 189.99, 5],
  ].map(([len, d, t, r, s]) => ({ title: len, options: { Length: len }, d, t, r, s })) });

// ---------- EZZY ACCESSORIES, BAGS, CLOTHING ----------
add({ brand: "ezzy", category: "Accessories", name: "Ezzy Fixed Harness Lines", options: ["Length"],
  variants: ['26"', '28"', '30"', '32"', '34"', '36"'].map((l) => ({ title: l, options: { Length: l }, d: 14.37, t: 15.97, r: 24.99, s: "ok" })) });
for (const [name, d, t, r, min] of [
  ["Ezzy Pulley Block", 11.23, 12.48, 19.99, 5], ["Ezzy D-Ring", 7.30, 8.11, 12.99, 5], ["Ezzy Uphaul", 7.30, 8.11, 12.99, 5],
  ["Ezzy Sail Head Cap (original)", 5.06, 5.62, 8.99, 5], ["Ezzy Sail Head Cap (new)", 5.06, 5.62, 8.99, 5],
  ["Ezzy Mast Top Bung", 5.06, 5.62, 8.99, 5], ["Ezzy Batten End Tensioners", 5.06, 5.62, 8.99, 1],
  ["Ezzy Boom Bra", 8.10, 9.00, 14.99, 1], ["Ezzy Roof Rack Straps 12'", 14.37, 15.97, 23.95, 1],
  ["Ezzy Roof Rack Straps 20'", 17.97, 19.97, 29.95, 1],
]) single("ezzy", "Accessories", name, d, t, r, "ok", { min });
for (const [name, d, t, r, s, desc] of [
  ["Ezzy Quiver Bag Small", 39.37, 43.74, 69.99, "req", "Black"], ["Ezzy Quiver Bag Large", 54.00, 60.00, 89.99, "ok", "Black"],
  ["Ezzy Nautical Duffel Bag", 22.49, 24.99, 39.99, "ok", "Black"], ["Ezzy Beach Purse", 15.74, 17.49, 27.99, "ok", "Colours vary"],
  ["Ezzy Beach Bag", 15.74, 17.49, 27.99, "ok", "Black"], ["Ezzy Cool Bag", 15.74, 17.49, 27.99, "ok", null],
  ["Ezzy Colour Film Bag", 16.19, 17.99, 27.99, "ok", "Colours vary"],
]) single("ezzy", "Bags", name, d, t, r, s, { description: desc });
single("ezzy", "Accessories", "Ezzy Key Rings (trade 10-pack)", 19.80, 22.00, null, "req",
  { description: "Colours vary. Sold to trade in packs of 10; RRP £4.50 each.", retail: false });

const clothing = (name, rows, desc) => add({ brand: "ezzy", category: "Clothing", name, options: ["Colour"], description: desc,
  notes: "Trade clothing orders over £300 get a further 5% off trade.",
  variants: rows.map(([sku, colour, d, t, r]) => ({ sku, title: colour, options: { Colour: colour }, d, t, r, s: "req" })) });
clothing("Ezzy T-Shirt", [
  ["ET-20", "White", 15.74, 17.49, 29.99], ["ET-21", "Denim Blue", 15.74, 17.49, 29.99], ["ET-22", "Sage Green", 15.74, 17.49, 29.99],
  ["ET-23", "Aquamarine", 15.74, 17.49, 29.99], ["ET-24", "Stone Wash Black", 15.74, 17.49, 29.99], ["ET-25", "Melange Grey", 15.74, 17.49, 29.99],
], "100% cotton jersey.");
clothing("Ezzy Hoody", [
  ["EH-14", "Denim Blue", 34.12, 37.91, 64.99], ["EH-15", "Sage Green", 34.12, 37.91, 64.99], ["EH-16", "Melange Grey", 34.12, 37.91, 64.99],
  ["EH-17", "Ash Black", 34.12, 37.91, 64.99], ["EH-18", "Slate Green", 34.12, 37.91, 64.99],
], "100% recycled.");
clothing("Ezzy Snapback Trucker Cap", [["EC-7", "French Navy", 13.12, 14.58, 24.99], ["EC-8", "Graphite Grey", 13.12, 14.58, 24.99]]);
clothing("Ezzy 6-Panel Cap", [["EC-9", "French Navy", 13.12, 14.58, 24.99], ["EC-10", "Graphite Grey", 13.12, 14.58, 24.99]], "Brushed cotton.");

// ---------- EZZY WINGS ----------
add({ brand: "ezzy", category: "Wings", name: "Ezzy Flight Wing V3", options: ["Size"],
  description: "Wing foil wing, boom included. v3: higher canopy tension, deeper profile with forward draft, reduced tip twist, tighter trailing edge, Mylar leading-edge reinforcement, full-length carbon boom.",
  notes: "Dealer price applies to orders of 3+ wings.",
  variants: [
    ["2.2", 404.54, 425.83, 729.99, 0], ["2.8", 410.08, 431.66, 739.99, 0], ["3.5", 421.16, 443.33, 759.99, "ok"],
    ["4.0", 437.79, 460.83, 789.99, "ok"], ["4.5", 459.95, 484.16, 829.99, "ok"], ["5.0", 493.20, 519.16, 889.99, "ok"],
    ["5.5", 515.37, 542.49, 929.99, "ok"], ["6.0", 543.08, 571.66, 979.99, "ok"],
  ].map(([size, d, t, r, s]) => ({ title: size, options: { Size: size }, d, t, r, s })) });

// ---------- EZZY CLEARANCE ----------
add({ brand: "ezzy", category: "Sails", name: "Ezzy Zeta 4.0 (2023/24)", options: [], clearance: true,
  description: "Clearance: 2023/24 model, 30% off. Subject to availability.", notes: "Dealer price = 3-sail purchase.",
  variants: [{ title: "Default", options: {}, d: 327.69, t: 468.13, r: 749, s: 2 }] });
add({ brand: "ezzy", category: "Sails", name: "Ezzy Wave 4.0 (2023/24)", options: [], clearance: true,
  description: "Clearance: 2023/24 model, 30% off. 1 x green, 1 x blue. Subject to availability.", notes: "Dealer price = 3-sail purchase.",
  variants: [{ title: "Default", options: {}, d: 332.07, t: 474.38, r: 759, s: 2 }] });

// ---------- MK BOOMS ----------
const mk = (name, rows) => add({ brand: "mk-booms", category: "Booms", name, options: ["Size"], due_note: "Early Jan",
  notes: "Dealer price needs a pre-order of 3 booms, then applies to all boom orders. 7+ booms: extra 5% off.",
  variants: rows.map(([size, d, t, r, s, due]) => ({ title: size, options: { Size: size }, d, t, r, s, due })) });
mk("MK Wave CPW MKII", [["140-190 24.5mm slim grip", 291.66, 320.83, 499.99, 2, 30]]);
mk("MK Freewave CPX MKII", [
  ["150-210 24.5mm slim grip", 306.83, 337.51, 525.99, 0, 15], ["150-210 27mm", 306.83, 337.51, 525.99, 0, 25]]);
mk("MK Freeride CPX MKII", [["160-220 27mm wide tail", 320.83, 352.91, 549.99, 0, 30]]);
mk("MK Freeride CPS MKII", [["175-225 27mm wide tail (pulleys)", 367.49, 404.24, 629.99, 0, 10]]);
mk("MK Slalom CPSL MKII", [["190-250 29mm wide tail", 379.16, 417.08, 649.99, 1, 5]]);
add({ brand: "mk-booms", category: "Boom parts", name: "MK Replacement Boom Tail", options: ["Size"], variants: [
  ["140-190 skinny", null, 120, 179.99, 3, 2], ["150-210", null, 120, 179.99, 8, 0], ["160-220", null, 120, 179.99, 0, 2],
  ["175-225", null, null, null, 0, 1], ["190-250", null, null, null, 1, 0],
].map(([size, d, t, r, s, due]) => ({ title: size, options: { Size: size }, d, t, r, s, due })) });
add({ brand: "mk-booms", category: "Boom parts", name: "MK Boom Collar and Clips", options: ["Size"],
  notes: "Price TBC.", variants: [["140 skinny", 19], ["150 & 160", 20], ["175", 8], ["190", 30]]
    .map(([size, s]) => ({ title: size, options: { Size: size }, d: null, t: null, r: null, s })) });
single("mk-booms", "Boom parts", "MK Boom Tail Pulley Section", null, null, null, 5, { notes: "Price TBC." });
single("mk-booms", "Boom parts", "MK Complete Boom Head Replacement Set", null, null, null, 5, { notes: "Price TBC." });

// ---------- ATAN (sizes T00-T7; due = arriving soon + in production) ----------
const ATAN_SIZE = { T00: "T00", T0: "T0 (EU 36-37, UK 4-4.5)", T1: "T1 (EU 38-39, UK 5-6.5)", T2: "T2 (EU 40-41, UK 7-7.5)",
  T3: "T3 (EU 42-43, UK 8-9)", T4: "T4 (EU 44-45, UK 10-11)", T5: "T5 (EU 46-47, UK 11.5-12.5)", T6: "T6 (EU 48-49, UK 13-14)", T7: "T7" };
const atan = (name, category, [p15, d, t, r], rows, description) => add({ brand: "atan", category, name, options: ["Size"], description,
  notes: `15+ pairs: £${p15.toFixed(2)} a pair. 10% off STD trade for accounts buying 30+ pairs in a rolling 12 months.`,
  variants: rows.map(([sz, s, due = 0]) => ({ title: sz, options: { Size: ATAN_SIZE[sz] }, d, t, r, s, due })) });
atan("Atan Sunfast Gecko Shoe", "3mm wetsuit shoes", [26.55, 28.12, 31.24, 49.99],
  [["T0", 2], ["T1", 2, 3], ["T2", 6, 5], ["T3", 4, 5], ["T4", 0, 5], ["T5", 6]]);
atan("Atan Madi Gecko Split Toe Shoe", "3mm wetsuit shoes", [26.55, 28.12, 31.24, 49.99],
  [["T1", 7], ["T2", 9], ["T3", 8], ["T4", 7, 1], ["T5", 2, 3]]);
atan("Atan Mistral Gecko Boot", "3mm wetsuit boots", [31.87, 33.74, 37.49, 59.99],
  [["T0", 2], ["T1", 0, 5], ["T2", 25], ["T3", 11, 10], ["T4", 10, 15], ["T5", 5, 6], ["T6", 1, 2], ["T7", 0]]);
atan("Atan Gecko Wave Boot (Strap)", "3mm wetsuit boots", [34.53, 36.56, 40.62, 64.99],
  [["T1", 0, 5], ["T2", 5, 7], ["T3", 9, 3], ["T4", 11, 5], ["T5", 9]], "New for 2026.");
atan("Atan Madisson Split Toe Boot", "3mm wetsuit boots", [31.87, 33.74, 37.49, 59.99],
  [["T1", 3, 1], ["T2", 23, 4], ["T3", 28], ["T4", 28], ["T5", 13]]);
atan("Atan Hot Mistral Boot", "6mm wetsuit boots", [37.18, 39.37, 43.74, 69.99],
  [["T1", 4, 2], ["T2", 24], ["T3", 13, 7], ["T4", 18, 3], ["T5", 7, 5]]);
atan("Atan Hot Wave Boot (Strap)", "6mm wetsuit boots", [37.18, 39.37, 43.74, 69.99],
  [["T1", 0, 5], ["T2", 8, 2], ["T3", 5, 5], ["T4", 5, 4], ["T5", 3, 3]], "New for 2026.");

// ---------- CHINOOK (own part codes used as SKUs, prefixed CH-) ----------
const CHINOOK_NOTE = "Retail prices include 20% VAT. Trade prices exclude shipping and VAT.";
const chinook = (category, rows) => rows.forEach(([code, name, t, r, s, extra = {}]) =>
  single("chinook", category, name.startsWith("Chinook") ? name : `Chinook ${name}`, null, t, r, s,
    { sku: code ? `CH-${code.replace(/\s+/g, "")}` : undefined, notes: CHINOOK_NOTE, ...extra }));
chinook("Bases", [
  ["51P", "1 Bolt Tendon Base Euro Pin", 59.97, 89.99, 47], ["53P", "2 Bolt Tendon Base Euro Pin", 66.63, 99.99, 10],
  ["51", "1 Bolt Tendon Base US Cup", 59.97, 89.99, 2], ["53", "2 Bolt Tendon Base US Cup", 66.63, 99.99, 1],
  ["54P", "1 Bolt Mechanical Base Euro Pin", 57.30, 85.99, 2], ["55P", "2 Bolt Mechanical Base Euro Pin", 66.63, 99.99, 2],
  ["54", "1 Bolt Mechanical Base US", 57.30, 85.99, 3], ["111", "Replacement Tendon", 13.30, 19.99, 128, { min: 5 }],
  ["111S", "Replacement Tendon (Pro Flex)", 13.30, 19.99, 29, { min: 5 }], ["120", "Replacement Rubber Joint", 15.30, 22.99, 7],
  ["13", "2 Bolt Base Plate Only", 23.30, 34.99, 10], ["119", "Mechanical Universal Joint", 15.30, 22.99, 3],
  ["73P", "2 Bolt Upper Only - Tendon Euro Pin", 50.63, 75.99, 5], ["73", "2 Bolt Upper Only - Tendon US Cup", 50.63, 75.99, 3],
  ["50FP", "1 Bolt Tendon ProFlex Base Euro Pin", 66.63, 99.99, 5], ["52FP", "2 Bolt Tendon ProFlex Base Euro Pin", 73.30, 109.99, 1],
  ["72FP", "2 Bolt Tendon ProFlex Base Upper Only Euro Pin", 50.63, 75.99, 1], ["80", "Base Plate Washer Plate", 4.66, 6.99, 10],
]);
chinook("Extensions", [
  ["30SP", "Skinny (RDM) Tall Alu Mast Extension Euro Pin 38cm", 66.63, 99.99, 12],
  ["40SP", "Skinny (RDM) Medium Alu Mast Extension Euro Pin 28cm", 59.97, 89.99, 27],
  ["", "Skinny (RDM) Small Alu Mast Extension Euro Pin 12cm", 59.97, 89.99, 1],
  ["16SP", "Skinny (RDM) Tall Carbon Mast Extension Euro Pin 46cm", 103.97, 155.99, 9],
  ["18SP", "Skinny (RDM) Medium Carbon Mast Extension Euro Pin 32cm", 97.30, 145.99, 16],
  ["30P", "Tall (SDM) Alu Mast Extension Euro Pin 48cm", 66.63, 99.99, 4],
  ["40P", "Medium (SDM) Alu Mast Extension Euro Pin 28cm", 59.97, 89.99, 5],
  ["16P", "Tall (SDM) Carbon Mast Extension Euro Pin 48cm", 103.97, 155.99, 1],
  ["18P", "Medium (SDM) Carbon Mast Extension Euro Pin 28cm", 97.30, 145.99, 3],
  ["45P", "Stubby Downhaul SDM/RDM (no extension) Euro Pin", 33.33, 44.99, 10],
  ["30S", "Skinny (RDM) Tall Alu Mast Extension US Cup 46cm", 66.63, 99.99, 1],
  ["40S", "Skinny (RDM) Medium Alu Mast Extension US Cup 28cm", 59.97, 89.99, 2],
  ["16S", "Skinny (RDM) Tall Carbon Mast Extension US Cup 46cm", 103.97, 155.99, 1],
  ["18S", "Skinny (RDM) Medium Carbon Mast Extension US Cup 32cm", 97.30, 145.99, 1],
  ["30", "Tall (SDM) Alu Mast Extension US Pin 48cm", 66.63, 99.99, 1],
  ["40", "Medium (SDM) Alu Mast Extension US Pin 28cm", 59.97, 89.99, 1],
  ["16", "Tall (SDM) Carbon Mast Extension US Cup 48cm", 99.97, 149.99, 6],
  ["18", "Medium (SDM) Carbon Mast Extension US Cup 28cm", 93.30, 139.99, 1],
  ["23", "Collar Skinny (RDM) Pin & Leash", 13.30, 19.99, 3], ["169A", "Collar & Pin Skinny (RDM)", 13.30, 19.99, 21],
  ["168", "Collar SDM", 13.30, 19.99, 11],
]);
chinook("Booms", [
  ["276R", "RDG Alloy Boom 135-195cm 27mm", 166.66, 249.99, 5], ["277R", "RDG Alloy Boom 150-210cm 27mm", 170.66, 255.99, 5],
  ["276", "PRO 1 Alloy Boom 135-197cm 29mm", 166.66, 249.99, 5], ["277", "PRO 1 Alloy Boom 150-212cm 29mm", 170.66, 255.99, 5],
  ["278", "PRO 1 Alloy Boom 165-227cm 29mm", 173.33, 259.99, 5], ["279", "PRO 1 Alloy Boom 185-247cm Race Taper", 186.66, 279.99, 4],
  ["250", "PRO 1 Alloy Boom 225-287cm Race Taper", 199.99, 299.99, "so"],
  ["287", "Kids' Boom 120-160cm 1-1/8\" grip", 99.99, 149.99, 1], ["281", "Sport Boom 130-190cm 1-1/8\" grip", 133.33, 199.99, 1],
  ["283", "Sport Boom 150-210cm 1-1/8\" grip", 133.33, 199.99, 0],
  ["232RS", "RDG Carbon Boom 135-185cm 24.5mm", 506.00, 759.00, 2], ["234RS", "RDG Carbon Boom 150-200cm 24.5mm", 519.33, 779.00, 1],
  ["232PS", "PRO 1 S-Line Carbon Boom 135-185cm 29mm", 506.66, 759.99, 0],
  ["234PS", "PRO 1 S-Line Carbon Boom 150-200cm 29mm", 513.33, 769.99, 0],
  ["235PS", "PRO 1 S-Line Carbon Boom 160-220cm 29mm", 526.66, 789.99, 2],
]);
chinook("Boom parts", [
  ["269", "Boom Collar Set 2 Pin for Pro 1 Alloy & Carbon 29mm", 16.63, 24.99, 13],
  ["269RA", "Boom Collar Set 2 Pin for RDG Alloy 27mm", 16.63, 24.99, 18],
  ["269RC", "Boom Collar Set 2 Pin for RDG Carbon 24.5mm", 16.63, 24.99, 9],
  ["262", "50cm RDG Carbon Tailpiece (135 & 150cm booms)", 179.99, 269.99, 1],
  ["296", "RDG Alloy Tailpiece (135 & 150cm booms)", 46.63, 69.95, 1],
  ["296PA", "PRO 1 Alloy Tailpiece (135-225cm booms)", 49.99, 74.99, 1],
  ["259", "Inflight Outhaul Kit", 53.30, 79.95, 9], ["551", "Mast Shim", 10.66, 15.99, 31],
  ["221", "Friction Pad / RDM Pro 1 Boom Head", 10.66, 15.99, 10], ["219", "PRO 1 Alloy Boom Head Gate Rope Hook", 39.99, 59.99, 7],
  ["219T", "Boom Head T Joint", 11.99, 16.99, 2],
]);
add({ brand: "chinook", category: "Harness lines", name: "Chinook Fixed Harness Lines", options: ["Length"], notes: CHINOOK_NOTE,
  variants: [["24", 1], ["26", 0], ["28", 12], ["30", 0], ["32", 0], ["34", 17]]
    .map(([l, s]) => ({ sku: `CH-FHL${l}`, title: `${l}"`, options: { Length: `${l}"` }, d: null, t: 15.97, r: 23.99, s })) });
chinook("Harness lines", [
  ["613", "Harness Lines - Adjustable", 19.97, 29.99, 13],
  ["611", "Harness Lines - Inflight Adjustable", 23.97, 35.99, 19, { trade_notes: "Plus 4 without packaging." }],
  ["609", "Harness Lines - Race Lines", 49.99, 74.99, 20], ["532Q", "Harness Lines - Mono 34", 15.97, 23.99, 2],
  ["183", "Double Hander Clamcleat", 17.30, 25.99, 5], ["184", "Single Hander Clamcleat", 11.97, 17.99, 20],
]);
chinook("Accessories", [
  ["614", "Standard Uphaul", 8.66, 12.99, 0], ["612", "Easy Uphaul", 33.30, 49.95, 0], ["614K", "Kids Short Uphaul", 8.66, 12.99, 0],
  ["614D", "Deluxe Uphaul", 11.33, 16.99, 3], ["148", "Power Hook 3 Pulleys (Aluminium)", 13.33, 19.99, 6],
  ["149", "Power Hook 4 Pulleys (Aluminium)", 13.33, 19.99, 7], ["177", "Double Sail Pulley - Outhaul", 10.66, 15.95, 4],
  ["200P", "Rig Winch - Euro Pin", 37.33, 55.99, 4], ["200", "Rig Winch - US", 37.33, 55.99, 1],
  ["", "Toe Jams", 9.99, 14.95, 5], ["510", "Footstrap - External Adjustment", 11.30, 16.95, 0],
  ["FPP", "PowerPlate Foil Plate (Power Box)", 159.99, 239.99, 0], ["FPT", "PowerPlate Foil Plate (Tuttle Box)", 159.99, 239.99, 1],
  ["FPDT", "PowerPlate Foil Plate (Deep Tuttle Box)", 159.99, 239.99, 0],
  ["", "Maui Hookup", 15.33, 22.99, 15],
]);
chinook("Build & repair", [
  ["CM575", "Sail Repair Tape Clear 2.5in x 120ft", 8.66, 12.99, 42], ["CM580", "X-Ply Sail Repair Tape", 19.99, 29.99, 0],
  ["CM040", "Re-DEK 8fl oz", 26.66, 39.99, 18], ["CM020", "Ding All Epoxy Repair Kit", 14.66, 21.99, 23],
  ["CM030", "Ding All Epoxy Quik Stick", 10.69, 15.99, 0],
  ["450", "Rope 4mm Spectra 300ft Spool", 199.99, null, 1, { retail: false }],
  ["455", "Rope 4mm Polyester 300ft Spool", 99.99, null, 1, { retail: false }],
]);
const BB_NOTE = "Board building parts: net order over £150 gets 10% off STD trade, over £500 gets 20% off. " + CHINOOK_NOTE;
chinook("Board building", [
  ["299", '10" Vented Mast Box with Screw', 12.66, 18.99, 8], ["300", '10" Fin Box', 11.33, 16.99, 18],
  ["301", '10" Mast Box', 11.33, 16.99, 54], ["302", '8" Vented Mast Box with Screw', 12.66, 18.99, 5],
  ["303", '8" Fin Box', 11.99, 17.99, 5], ["304", '8" Mast Box', 11.33, 16.99, 7],
  ["305F", "Foil Box Deep Tuttle (Carbon / Closed Cell Foam)", 86.66, 129.99, 0], ["322", "Slot Box", 7.33, 10.99, 19],
  ["305", "Race Box (fits Tuttle fins)", 14.66, 21.99, 1], ["306", "European Box (fits Power Box fins)", 13.33, 21.99, 1],
  ["307", "Gore-Tex Vent 30mm x 15mm", 26.66, 39.99, 0], ["308", '1" Board Vent with Slot Screw', 3.99, 5.99, 15],
  ["310", '1" Board Vent with Thumb Screw', 3.99, 5.99, 0], ["309", '5/8" Retrofit Vent with Slot Screw', 3.99, 5.99, 10],
  ["311", '5/8" Retrofit Vent with Thumb Screw', 3.99, 5.99, 0], ["315", "Vent Thumb Screw with O-Ring", 3.33, 4.99, 0],
  ["318", "Vent Slot Screw with O-Ring", 2.66, 3.99, 0], ["319", "Alu Vent Slot Screw with O-Ring", 5.33, 7.99, 0],
  ["331", '16" Foil Track (single)', 18.66, 27.99, 28], ["334", "3-Hole Micro Adjustment Footstrap Insert", 2.33, 3.49, 91],
  ["336", "5-Hole Micro Adjustment Footstrap Insert", 2.33, 3.49, 78], ["338", "7-Hole Micro Adjustment Footstrap Insert", 2.33, 3.49, 20],
  ["332", '1" Footstrap Insert', 0.99, 1.49, 50], ["340", "5-Hole Footstrap Insert (6mm holes)", 2.33, 3.49, 53],
  ["341", "2-Hole Footstrap Insert (#10 holes)", 2.33, 3.49, 41], ["350", "Footstrap Screw (self tapping)", 0.33, 0.49, 0],
  ["371", "Footstrap Washer", 0.33, 0.49, 0], ["GHS", "Footstrap Screw (Cobra)", 0.86, 1.29, 100],
  ["GHW", "Footstrap Retaining System", 0.99, 1.49, 100], ["90", "Slider Brass T-Nut 8mm", 2.17, 3.25, 3],
  ["6055", "Fin Bolt Screw 55mm M6", 1.50, 2.25, 10], ["6060", "Fin Bolt Screw 60mm M6", 1.50, 2.25, 10],
  ["6070", "Fin Bolt Screw 70mm M6", 1.50, 2.25, 10], ["6080", "Fin Bolt Screw 80mm M6", 1.67, 2.50, 10],
  ["6090", "Fin Bolt Screw 90mm M6", 1.67, 2.50, 10],
].map((r) => [...r.slice(0, 5), { notes: BB_NOTE, due_note: "Next arrival late Oct" }]));

// ---------- WINDSURFING HAWAII ----------
const WH_SIZES_TEE = ["M", "L", "XL"];
const teeColours = [];
for (const tee of ["Midnight Tide Black", "Deep Ocean Navy"])
  for (const g of ["Sea Foam White", "Lehua Red", "Pacific Mountain Blue", "Aloha Bloom"]) teeColours.push(`${tee} / ${g}`);
add({ brand: "windsurfing-hawaii", category: "Clothing", name: "Windsurfing Hawaii Waikiki Classic Wave Logo Tee", options: ["Colour", "Size"],
  description: "Front: small oval central logo. Back: large wave logo graphic. Presented in a fabric gift bag.", min: 5,
  notes: "Trade orders in multiples of 5 tees.",
  variants: teeColours.flatMap((c) => WH_SIZES_TEE.map((s) => ({ title: `${c} / ${s}`, options: { Colour: c, Size: s }, d: 19.68, t: 21.87, r: 34.99, s: "req" }))) });
add({ brand: "windsurfing-hawaii", category: "Clothing", name: "Windsurfing Hawaii Ka'ala Oval Logo Flexfit Cap", options: ["Colour", "Size"], min: 5,
  variants: ["Midnight Tide Black / Sea Foam White", "Pacific Mountain Blue / Sea Foam White", "Morning Misty Grey / Sea Foam White"]
    .flatMap((c) => ["S/M", "L/XL"].map((s) => ({ title: `${c} / ${s}`, options: { Colour: c, Size: s }, d: 19.68, t: 21.87, r: 34.99, s: "req" }))) });

// ---------- RRD KITE PACKS (QTY column = stock) ----------
const rrd = (name, description, rows) => add({ brand: "rrd", category: "Kitesurf packs", name, options: ["Kite size"], description,
  notes: "Dealer price applies to 6+ packs. Shipping a pack to a UK address costs £50.",
  variants: rows.map(([size, s, t, d, r]) => ({ title: size, options: { "Kite size": size }, d, t, r, s })) });
rrd("RRD Passion Y30 Pack with Cranck Board", "Passion KBO Y30 kite, Cranck board and Global Bar Y27.", [
  ["5.0", 11, 945, 859, 1745], ["6.0", 11, 970, 882, 1791], ["7.0", 22, 995, 904, 1837], ["8.0", 10, 1019, 927, 1881],
  ["9.0", 26, 1048, 952, 1935], ["10.5", 16, 1083, 985, 1999], ["12", 5, 1125, 1023, 2077], ["13", 1, 1168, 1062, 2156]]);
rrd("RRD Passion Y30 Pack with Bliss Board", "Passion KBO Y30 kite, Bliss board and Global Bar Y27.", [
  ["5.0", 11, 983, 894, 1815], ["6.0", 11, 1008, 917, 1861], ["7.0", 22, 1033, 939, 1907], ["8.0", 10, 1058, 962, 1953],
  ["9.0", 26, 1086, 987, 2005], ["10.5", 16, 1121, 1019, 2070], ["12", 5, 1164, 1058, 2149], ["13", 1, 1206, 1097, 2226]]);
rrd("RRD Religion Y30 Pack", "Religion KBO Y30 kite, Maquina LTE / Barracuda LTE / Kiatta LTE board and Global Bar Y27.", [
  ["4", 6, 1051, 955, 1940], ["5", 12, 1075, 978, 1985], ["6", 4, 1097, 997, 2025], ["7", 46, 1132, 1029, 2090],
  ["8", 7, 1150, 1045, 2123], ["9", 38, 1181, 1074, 2180], ["10", 17, 1213, 1103, 2239], ["11", 17, 1234, 1122, 2278],
  ["12", 13, 1263, 1148, 2332]]);

export const products = P;
