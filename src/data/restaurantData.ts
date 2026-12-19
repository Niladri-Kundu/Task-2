import { MenuCategory, MenuItem } from '../types';

export const RESTAURANT_INFO = {
  name: 'Shahi Pakwaan',
  tagline: 'Royal Clay Tandoor Kitchen',
  address: '14 Pali Hill Road, Bandra West, Mumbai 400050',
  neighborhood: 'Bandra West, Mumbai',
  phone: '+91 22 2600 4812',
  phoneHref: 'tel:+912226004812',
  whatsappNumber: '912226004812',
  whatsappMessage: 'Hello Shahi Pakwaan, I would like to place a takeaway order.',
  email: 'reservations@shahipakwaan.in',
  hoursSummary: 'Tue–Sun · 12:30–3:30 PM & 7:00–11:30 PM',
  hoursDetail: [
    { days: 'Tuesday – Friday', lunch: '12:30 PM – 3:30 PM', dinner: '7:00 PM – 11:00 PM' },
    { days: 'Saturday – Sunday', lunch: '12:00 PM – 4:00 PM', dinner: '7:00 PM – 11:30 PM' },
    { days: 'Monday', lunch: 'Closed for tandoor maintenance', dinner: '' },
  ],
  maxGuestsPerSlot: 24,
  minGuests: 1,
  maxGuestsPerBooking: 12,
};

export const IMAGES = {
  hero: '/src/assets/images/hero_tandoor_feast_1797658550258.jpg',
  raan: '/src/assets/images/dish_raan_sikandari_1797658550127.jpg',
  malaiTikka: '/src/assets/images/dish_murgh_malai_tikka_1797658552242.jpg',
  dalShahi: '/src/assets/images/dish_dal_shahi_pakwaan_1797658552447.jpg',
  chef: '/src/assets/images/chef_portrait_1797658554851.jpg',
  interior: '/src/assets/images/restaurant_interior_1797658554214.jpg',
};

export const CATEGORY_LABELS: { id: MenuCategory; label: string }[] = [
  { id: 'starters', label: 'Starters' },
  { id: 'mains', label: 'Mains' },
  { id: 'breads', label: 'Breads' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'drinks', label: 'Drinks' },
];

export const TIME_SLOTS = [
  '12:30',
  '13:15',
  '14:00',
  '19:00',
  '19:45',
  '20:30',
  '21:15',
  '22:00',
] as const;

export const SEED_MENU_ITEMS: MenuItem[] = [
  // Starters (7)
  {
    id: 'murgh-malai-tikka',
    name: 'Murgh Malai Tikka',
    description:
      'Chicken thighs steeped overnight in hung curd, green cardamom, and aged cream, blistered gently over live babul charcoal.',
    category: 'starters',
    price: 590,
    isVeg: false,
    spiceLevel: 1,
    isSignature: true,
    available: true,
    sortOrder: 1,
    image: IMAGES.malaiTikka,
  },
  {
    id: 'kakori-seekh-kebab',
    name: 'Kakori Seekh Kebab',
    description:
      'Velvety hand-minced lamb skewers perfumed with roasted clove, rose petals, and raw papaya, finished with saffron ghee.',
    category: 'starters',
    price: 680,
    isVeg: false,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 2,
  },
  {
    id: 'tandoori-pomfret',
    name: 'Tandoori Ajwaini Pomfret',
    description:
      'Whole coastal silver pomfret scored and coated in carom seed, Kashmiri chili, and kokum yogurt marinade.',
    category: 'starters',
    price: 940,
    isVeg: false,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 3,
  },
  {
    id: 'paneer-angara-tikka',
    name: 'Paneer Angara Tikka',
    description:
      'House-pressed malai paneer tossed with roasted bell peppers, smoked mustard oil, and crushed black pepper.',
    category: 'starters',
    price: 495,
    isVeg: true,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 4,
  },
  {
    id: 'dahi-ke-sholay',
    name: 'Dahi ke Sholay',
    description:
      'Crisp golden rolls filled with spiced hung yogurt, fresh mint, ginger, and toasted cumin served with plum chutney.',
    category: 'starters',
    price: 430,
    isVeg: true,
    spiceLevel: 1,
    isSignature: false,
    available: true,
    sortOrder: 5,
  },
  {
    id: 'subz-galouti-kebab',
    name: 'Subz Galouti Kebab',
    description:
      'Melt-in-mouth smoked jackfruit and black chickpea patties served over saffron warqi discs with pickled shallots.',
    category: 'starters',
    price: 465,
    isVeg: true,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 6,
  },
  {
    id: 'bhatti-prawns',
    name: 'Bhatti Tandoori Prawns',
    description:
      'Jumbo Konkan tiger prawns brushed with charred garlic butter, crushed coriander, and red chili embers.',
    category: 'starters',
    price: 1050,
    isVeg: false,
    spiceLevel: 3,
    isSignature: false,
    available: true,
    sortOrder: 7,
  },

  // Mains (8)
  {
    id: 'raan-e-sikandari',
    name: 'Raan-e-Sikandari',
    description:
      'Whole leg of lamb braised for fourteen hours with brown onion and marrow spice, then finished crisp inside our brass-clad tandoor.',
    category: 'mains',
    price: 1850,
    isVeg: false,
    spiceLevel: 2,
    isSignature: true,
    available: true,
    sortOrder: 8,
    image: IMAGES.raan,
  },
  {
    id: 'dal-shahi-pakwaan',
    name: 'Dal Shahi Pakwaan',
    description:
      'Whole black urad lentils slow-simmered twenty-four hours over dying tandoor embers with heirloom tomato puree and cultured butter.',
    category: 'mains',
    price: 540,
    isVeg: true,
    spiceLevel: 1,
    isSignature: true,
    available: true,
    sortOrder: 9,
    image: IMAGES.dalShahi,
  },
  {
    id: 'murgh-makhani-dilli',
    name: 'Old Delhi Murgh Makhani',
    description:
      'Char-grilled tandoori chicken folded into a silky smoked tomato and fenugreek gravy finished with white butter.',
    category: 'mains',
    price: 695,
    isVeg: false,
    spiceLevel: 1,
    isSignature: false,
    available: true,
    sortOrder: 10,
  },
  {
    id: 'nalli-nihari-shahi',
    name: 'Shahi Nalli Nihari',
    description:
      'Slow-cooked lamb shanks in aromatic long pepper, star anise, and saffron jus garnished with ginger juliennes.',
    category: 'mains',
    price: 920,
    isVeg: false,
    spiceLevel: 3,
    isSignature: false,
    available: true,
    sortOrder: 11,
  },
  {
    id: 'paneer-lababdar',
    name: 'Paneer Lababdar',
    description:
      'Tandoor-seared cottage cheese cubes simmered in rich cashew, charred tomato, and crushed cardamom gravy.',
    category: 'mains',
    price: 560,
    isVeg: true,
    spiceLevel: 1,
    isSignature: false,
    available: true,
    sortOrder: 12,
  },
  {
    id: 'subz-dum-handi',
    name: 'Subz Dum Handi',
    description:
      'Seasonal market vegetables, baby potatoes, and lotus stem sealed under pastry dough with saffron yogurt.',
    category: 'mains',
    price: 525,
    isVeg: true,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 13,
  },
  {
    id: 'awadhi-mutton-biryani',
    name: 'Awadhi Mutton Dum Biryani',
    description:
      'Aged basmati rice layered with saffron milk, tender goat, caramelized onions, and kewra water baked in a clay matka.',
    category: 'mains',
    price: 840,
    isVeg: false,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 14,
  },
  {
    id: 'kadai-chicken-mirch',
    name: 'Kadai Chicken Guntur',
    description:
      'Wok-seared boneless chicken with freshly pounded coriander seeds, roasted Guntur chilies, and smoky onion.',
    category: 'mains',
    price: 685,
    isVeg: false,
    spiceLevel: 3,
    isSignature: false,
    available: true,
    sortOrder: 15,
  },

  // Breads (6)
  {
    id: 'garlic-butter-naan',
    name: 'Burnt Garlic Butter Naan',
    description:
      'Hand-stretched leavened flatbread slapped on hot clay walls, brushed with roasted garlic ghee and flaky sea salt.',
    category: 'breads',
    price: 155,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 16,
  },
  {
    id: 'saffron-sheermal',
    name: 'Kesar Sheermal',
    description:
      'Soft royal Awadhi flatbread enriched with warm saffron milk, clarified butter, and a touch of green cardamom.',
    category: 'breads',
    price: 195,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 17,
  },
  {
    id: 'warqi-lachha-paratha',
    name: 'Warqi Lachha Paratha',
    description:
      'Crisp multi-layered whole wheat spiral bread brushed generously with cultured desi ghee.',
    category: 'breads',
    price: 165,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 18,
  },
  {
    id: 'tandoori-roti',
    name: 'Khameeri Tandoori Roti',
    description:
      'Naturally fermented stone-ground whole wheat flatbread baked crisp in our charcoal pit.',
    category: 'breads',
    price: 95,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 19,
  },
  {
    id: 'truffle-cheese-kulcha',
    name: 'Amritsari Cheese & Chili Kulcha',
    description:
      'Flaky tandoor kulcha stuffed with aged cheddar, caramelized shallots, coriander, and green chili.',
    category: 'breads',
    price: 245,
    isVeg: true,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 20,
  },
  {
    id: 'keema-naan',
    name: 'Spiced Lamb Keema Naan',
    description:
      'Crisp clay-oven naan stuffed with smoky spiced minced lamb, ginger, and fresh cilantro.',
    category: 'breads',
    price: 295,
    isVeg: false,
    spiceLevel: 2,
    isSignature: false,
    available: true,
    sortOrder: 21,
  },

  // Desserts (4)
  {
    id: 'shahi-tukda',
    name: 'Shahi Tukda with Rabri',
    description:
      'Crisp ghee-toasted saffron brioche soaked in rose syrup, crowned with thick reduced milk rabri and Iranian pistachios.',
    category: 'desserts',
    price: 380,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 22,
  },
  {
    id: 'kesar-matka-kulfi',
    name: 'Kesar Pista Matka Kulfi',
    description:
      'Dense slow-reduced milk ice cream infused with Kashmiri saffron strands and roasted almonds, set in terracotta.',
    category: 'desserts',
    price: 340,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 23,
  },
  {
    id: 'smoked-gulab-jamun',
    name: 'Charcoal-Warm Gulab Jamun',
    description:
      'Tender khoya dumplings poached in cardamom-jaggery syrup with a delicate touch of clove warmth.',
    category: 'desserts',
    price: 320,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 24,
  },
  {
    id: 'zafrani-phirni',
    name: 'Zafrani Earthen Phirni',
    description:
      'Chilled ground basmati rice pudding set in hand-thrown shikoras with silver leaf and rose petals.',
    category: 'desserts',
    price: 330,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 25,
  },

  // Drinks (5)
  {
    id: 'alphonso-kesar-lassi',
    name: 'Alphonso Kesar Lassi',
    description:
      'Churned house yogurt blended with Ratnagiri Alphonso mango pulp, saffron threads, and a pinch of nutmeg.',
    category: 'drinks',
    price: 265,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 26,
  },
  {
    id: 'smoked-kokum-shikanji',
    name: 'Konkan Kokum Shikanji',
    description:
      'Tangy coastal kokum reduction lifted with roasted cumin, black salt, lime zest, and chilled soda.',
    category: 'drinks',
    price: 220,
    isVeg: true,
    spiceLevel: 1,
    isSignature: false,
    available: true,
    sortOrder: 27,
  },
  {
    id: 'rose-cardamom-sherbet',
    name: 'Gulab & Elaichi Sherbet',
    description:
      'Chilled Damask rose petal infusion balanced with green cardamom and sweet basil seeds.',
    category: 'drinks',
    price: 215,
    isVeg: true,
    spiceLevel: 0,
    isSignature: false,
    available: true,
    sortOrder: 28,
  },
  {
    id: 'masala-chaas',
    name: 'Smoked Mint Masala Chaas',
    description:
      'Savory spiced buttermilk lightly smoked with clove ember, fresh mint, curry leaf, and green chili.',
    category: 'drinks',
    price: 175,
    isVeg: true,
    spiceLevel: 1,
    isSignature: false,
    available: true,
    sortOrder: 29,
  },
  {
    id: 'bombay-masala-chai',
    name: 'Cutting Brass-Kettle Chai',
    description:
      'Assam single-estate tea simmered with crushed ginger, cinnamon bark, cardamom pods, and buffalo milk.',
    category: 'drinks',
    price: 160,
    isVeg: true,
    spiceLevel: 1,
    isSignature: false,
    available: true,
    sortOrder: 30,
  },
];

export const GUEST_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Ananya Deshmukh',
    role: 'Culinary Editor, Bandra',
    quote:
      'The Raan-e-Sikandari is a genuine celebration dish — crisp and smoky on the outside, falling softly from the bone at the table. We book weeks ahead for Sunday dinners.',
    dish: 'Raan-e-Sikandari',
  },
  {
    id: 'rev-2',
    name: 'Rohan Malhotra',
    role: 'Architect, Kala Ghoda',
    quote:
      'Calm brass lighting, attentive service, and a black dal that actually tastes of overnight charcoal rather than heavy cream. Easily our favourite table in Mumbai.',
    dish: 'Dal Shahi Pakwaan',
  },
  {
    id: 'rev-3',
    name: 'Meera Krishnan',
    role: 'Frequent Guest, Juhu',
    quote:
      'The Murgh Malai Tikka melts immediately, and the kokum shikanji cuts through the spice beautifully. Every family milestone ends here.',
    dish: 'Murgh Malai Tikka',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    src: IMAGES.hero,
    title: 'Evening Tandoor Feast',
    caption: 'A candlelight table overlooking Pali Hill with freshly carved kebabs and blistered garlic naan.',
  },
  {
    id: 'gal-2',
    src: IMAGES.interior,
    title: 'The Sandstone Dining Room',
    caption: 'Hand-carved arches, fluted teak paneling, and brass pendant lanterns in Bandra West.',
  },
  {
    id: 'gal-3',
    src: IMAGES.raan,
    title: 'Raan-e-Sikandari',
    caption: 'Fourteen-hour braised whole leg of lamb finished over glowing babul charcoal.',
  },
  {
    id: 'gal-4',
    src: IMAGES.malaiTikka,
    title: 'Murgh Malai Tikka',
    caption: 'Cream and green cardamom skewers kissed lightly by the clay oven walls.',
  },
  {
    id: 'gal-5',
    src: IMAGES.dalShahi,
    title: 'Dal Shahi Pakwaan',
    caption: 'Slow-simmered overnight in hammered copper handis beside flaky warqi paratha.',
  },
  {
    id: 'gal-6',
    src: IMAGES.chef,
    title: 'Chef Vikram Rathore',
    caption: 'Master of our live clay tandoors and custodian of twenty-year spice blends.',
  },
];
