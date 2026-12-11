/* ==========================================================================
   itFits Hair Collection — PRODUCT CATALOGUE
   All prices are in Rand and are copied from the supplied price lists.
   To add a product, copy an existing entry and change its fields.

   Fields
   - id          unique, lowercase-with-hyphens (used in the page address)
   - category    "hair" or "sneakers"
   - images      file names in /images (first one is the main photo;
                 a matching "-sm" version is used on product cards)
   - options     choices the customer makes, in order
   - variants    one row per priced combination of options
                 (leave [] when the price is "on request")
   - addOns      optional extras with a fixed price
   - isNew       shows the product in New Arrivals
   - featured    shows the product on the homepage
   ========================================================================== */
(function () {
  const L = n => n + '"'; // 16 -> 16"

  /* Price list: "ITFITS HAIR RANGE — Virgin Hair Bone Straight Unit" */
  const boneStraight = {
    "2x6":  [1800, 1750, 1800, 2300, 2650, 3500, 3800, 4500, 5500, 6000, 7000, 7500], // 10" is R1750 on the list — confirm
    "5x5":  [1800, 1850, 2000, 2450, 2800, 3800, 4500, 4800, 6000, 6500, 7800, 8000],
    "13x4": [2000, 2500, 2650, 2800, 3000, 3950, 5500, 6000, 7500, 8500, 10000, 12000]
  };
  const bsLengths = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30];

  /* Price list: "STRAIGHT HAIR — ITFITS HAIR RANGE" (18" is not listed for Single Drawn) */
  const straight = {
    "Single Drawn": { 8: 600, 10: 750, 12: 900, 14: 1250, 16: 1450, 20: 1550, 22: 1700, 24: 1800, 26: 1950, 28: 2000 },
    "Super Double Drawn": { 8: 1200, 10: 1450, 12: 1550, 14: 1750, 16: 1800, 18: 1950, 20: 2000, 22: 2200, 24: 2600 }
  };

  window.ITFITS_PRODUCTS = [
    {
      id: "bone-straight-unit",
      category: "hair",
      name: "Virgin Hair Bone Straight Unit",
      texture: "Bone Straight",
      images: ["hair-bone-straight-1.webp", "hair-bone-straight-2.webp"], // photo match to confirm
      summary: "Sleek, glass-straight virgin hair in three lace sizes.",
      description: "Our bone straight unit is made from virgin hair for a sleek, polished finish that falls straight from root to tip. Choose your lace size and length, then send your order on WhatsApp.",
      options: [
        { key: "lace", label: "Lace size", values: ["2x6", "5x5", "13x4"] },
        { key: "length", label: "Length", values: bsLengths.map(L) }
      ],
      variants: Object.entries(boneStraight).flatMap(([lace, prices]) =>
        prices.map((price, i) => ({ lace, length: L(bsLengths[i]), price }))),
      details: [["Hair", "Virgin hair"], ["Texture", "Bone straight"], ["Lace sizes", "2x6 · 5x5 · 13x4"], ["Lengths", '8" to 30"']]
    },
    {
      id: "straight-hair",
      category: "hair",
      name: "Straight Hair",
      texture: "Straight",
      images: ["hair-straight-bob.webp", "hair-straight-bob-worn.webp"],
      summary: "Single Drawn or Super Double Drawn, from a chic bob to 28\".",
      description: "Classic straight hair in two grades. Single Drawn is our most accessible option; Super Double Drawn carries more fullness through to the ends. Shown here as a sleek bob. Colour can be added for R350.",
      options: [
        { key: "grade", label: "Grade", values: ["Single Drawn", "Super Double Drawn"] },
        { key: "length", label: "Length", values: [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28].map(L) }
      ],
      variants: Object.entries(straight).flatMap(([grade, map]) =>
        Object.entries(map).map(([len, price]) => ({ grade, length: L(len), price }))),
      addOns: [{ key: "colour", label: "Add colour", price: 350 }],
      details: [["Texture", "Straight"], ["Grades", "Single Drawn · Super Double Drawn"], ["Lengths", 'Single Drawn 8"–28" · Super Double Drawn 8"–24"'], ["Colour", "Add R350"]],
      featured: true
    },
    {
      id: "curly-unit",
      category: "hair",
      name: "Curly Unit",
      texture: "Curly",
      images: ["hair-curly-1.webp", "hair-curly-2.webp", "hair-curly-3.webp", "hair-curly-lifestyle.webp"],
      summary: "Defined, bouncy curls with a natural lace hairline.",
      description: "Full, defined curls with movement and shine, finished on lace for a natural-looking hairline. Message us on WhatsApp for lengths and current pricing.",
      options: [],
      variants: [], // price and lengths not on the supplied price lists — on request
      details: [["Texture", "Curly"], ["Lengths", "Ask on WhatsApp"], ["Price", "On request"]],
      featured: true
    },
    {
      id: "nike-dunk-low-black-white",
      category: "sneakers",
      name: "Nike Dunk Low",
      brand: "Nike",
      colour: "Black & White",
      images: ["sneaker-nike-dunk.webp"],
      summary: "The black-and-white low-top that goes with everything.",
      description: "Clean black-and-white panels on a classic low-top shape — the easiest way to finish any outfit. Tell us your size on WhatsApp and we'll confirm availability and price.",
      isNew: true, featured: true
    },
    {
      id: "new-balance-9060-beige",
      category: "sneakers",
      name: "New Balance 9060",
      brand: "New Balance",
      colour: "Beige & Brown",
      images: ["sneaker-nb-beige.webp"],
      summary: "Soft neutral tones on a sculpted chunky sole.",
      description: "Layered textures in warm beige and brown tones, set on a sculpted, chunky sole. A neutral statement for everyday wear. Tell us your size on WhatsApp and we'll confirm availability and price.",
      isNew: true, featured: true
    },
    {
      id: "new-balance-9060-white-black",
      category: "sneakers",
      name: "New Balance 9060",
      brand: "New Balance",
      colour: "White & Black",
      images: ["sneaker-nb-white.webp"],
      summary: "Crisp white with bold black accents.",
      description: "Bright white with bold black detailing and a chunky sole — sporty, sharp and easy to style. Tell us your size on WhatsApp and we'll confirm availability and price.",
      isNew: true
    },
    {
      id: "nike-white-black",
      category: "sneakers",
      name: "Nike Chunky Runner",
      brand: "Nike",
      colour: "White & Black",
      images: ["sneaker-nike-white.webp"],
      summary: "All-white with black Swoosh and rope laces.",
      description: "An all-white runner with a black Swoosh, statement rope laces and a chunky sole. Tell us your size on WhatsApp and we'll confirm availability and price.",
      isNew: true
    }
  ];
})();
