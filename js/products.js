const PRODUCTS = [
  {
    id: "aurora-solitaire",
    wear: "Our most worn ring. People tend to stop taking it off.",
    name: "Aurora Solitaire",
    category: "rings",
    price: 4280,
    compareAt: 4800,
    metal: "18k Yellow Gold",
    stone: "1.20ct Brilliant Diamond",
    description:
      "A quietly luminous solitaire. The Aurora sits low on the finger with a cathedral setting that catches light from every angle.",
    image: "images/statement1.png",
  },
  {
    id: "lumiere-tennis",
    wear: "Good with an open neckline, or under a white shirt with the top button undone.",
    name: "Lumière Tennis Necklace",
    category: "necklaces",
    price: 6400,
    badge: "Heritage",
    metal: "18k White Gold",
    stone: "8.40ct Diamonds",
    description:
      "A line of matched brilliant-cut diamonds, each stone hand-selected for color and fire. The piece that needs no occasion.",
    image: "images/jewellery3.png",
    zoom: 2.35,
    focal: "50% 78%",
  },
  {
    id: "gilded-collar",
    wear: "Heavier than it looks. Wear it over a fine knit, or on its own with bare shoulders.",
    name: "Gilded Chain Collar",
    category: "necklaces",
    price: 720,
    metal: "18k Yellow Gold",
    stone: "None",
    description:
      "A sculptural curb chain with a substantial drape. Designed to layer, or to be the only piece in the room.",
    image: "images/statement3.png",
  },
  {
    id: "veil-locket",
    wear: "Long, against linen. Some clients keep a photo inside, most keep nothing.",
    name: "Veil Locket",
    category: "necklaces",
    price: 540,
    badge: "Limited",
    metal: "14k Yellow Gold",
    stone: "None",
    description:
      "An oval locket with a satin finish and a hidden hinge. Holds a photograph, a lock of hair, or nothing at all.",
    image: "images/statement7.png",
  },
  {
    id: "starlight-drops",
    wear: "Best with hair pulled back. They move when you turn your head.",
    name: "Starlight Drop Earrings",
    category: "earrings",
    price: 1540,
    badge: "Bestseller",
    metal: "18k White Gold",
    stone: "Pear-cut Diamonds",
    description:
      "Pear-cut diamonds that move with you. A discreet lever back, a silhouette that lengthens the neck.",
    image: "images/statement6.png",
  },
  {
    id: "pearl-studs",
    wear: "The pair people put on every morning without thinking about it.",
    name: "Classic Pearl Studs",
    category: "earrings",
    price: 480,
    badge: "New",
    metal: "14k Yellow Gold",
    stone: "Akoya Pearls",
    description:
      "Matched Akoya pearls with a rose overtone. The pair you reach for every morning.",
    image: "images/statement5.png",
    zoom: 2.9,
    focal: "50% 8%",
  },
  {
    id: "dew-climbers",
    wear: "Try one ear only, with a plain stud on the other side.",
    name: "Dew Ear Climbers",
    category: "earrings",
    price: 890,
    metal: "18k White Gold",
    stone: "0.28ct Diamonds",
    description:
      "A constellation of diamonds that traces the ear. Secure pin-and-clutch, made to be slept in.",
    image: "images/statement4.png",
  },
  {
    id: "serpentine-cuff",
    wear: "Push it high on a bare arm.",
    name: "Serpentine Cuff",
    category: "bracelets",
    price: 1120,
    metal: "18k Yellow Gold",
    stone: "None",
    description:
      "A coiled cuff with a hammered surface. Open at the back, sized to slip on without a clasp.",
    image: "images/statement2.png",
  },
];

const HEX_PIECES = [
  { src: "images/statement1.png", slot: "top", orbit: "inner", mobile: true },
  { src: "images/statement2.png", slot: "top-right", orbit: "outer", mobile: true },
  { src: "images/statement3.png", slot: "bottom", orbit: "inner", mobile: true },
  { src: "images/statement4.png", slot: "bottom-right", orbit: "outer", mobile: true },
  { src: "images/statement5.png", slot: "right", orbit: "inner", mobile: true },
  { src: "images/statement6.png", slot: "bottom-left", orbit: "outer", mobile: true },
  { src: "images/statement7.png", slot: "left", orbit: "inner", mobile: true },
  { src: "images/jewellery.png", slot: "top-left", orbit: "outer", mobile: true },
];

const COLLECTIONS = [
  {
    id: "rings",
    name: "Rings",
    tagline: "For the hand that holds everything",
    image: "images/statement1.png",
  },
  {
    id: "necklaces",
    name: "Necklaces",
    tagline: "A line of light at the collarbone",
    image: "images/statement3.png",
  },
  {
    id: "earrings",
    name: "Earrings",
    tagline: "The first thing they notice",
    image: "images/statement4.png",
  },
  {
    id: "bracelets",
    name: "Bracelets",
    tagline: "A quiet weight at the wrist",
    image: "images/statement2.png",
  },
];

/* The try-on scene: overlays drawn on the same canvas as the bust. */
const LOOKS = [
  {
    id: "bare",
    label: "Bare",
    text: "Nothing wrong with it. But the eye has nowhere to land.",
    overlay: null,
  },
  {
    id: "day",
    label: "For the day",
    text: "One small diamond at the ear, one at the collarbone. The neck looks longer and the face looks rested. That is usually all it takes.",
    overlay: "images/jewellery.png",
    shop: [
      { label: "earrings", href: "shop.html?category=earrings" },
      { label: "necklaces", href: "shop.html?category=necklaces" },
    ],
  },
  {
    id: "evening",
    label: "For the evening",
    text: "Pearl drops and a line of brilliants. Here the jewellery stops being an accessory and becomes the reason for the outfit.",
    overlay: "images/jewellery4.png",
    shop: [
      { label: "the pearl studs", open: "pearl-studs" },
      { label: "the Lumière necklace", open: "lumiere-tennis" },
    ],
  },
];
