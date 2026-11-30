export interface PhoneContact {
  display: string;
  tel: string;
}

export interface SocialLink {
  id: 'facebook' | 'whatsapp' | 'website';
  label: string;
  handle: string;
  url: string;
}

export interface StoreLocation {
  name: string;
  city: string;
  address: string;
  phone: string;
  mapsUrl: string;
}

export interface MenuCategory {
  id: string;
  label: string;
  hi: string;
  img?: string;
  brand?: string;
}

export interface MenuItemOption {
  label: string;
  choices: string[];
}

export interface MenuItem {
  id: string;
  cat: string;
  name: string;
  price: number;
  desc?: string;
  options?: MenuItemOption;
}

export interface CategorySlide {
  en: string;
  hi: string;
  tone: string;
  desc: string;
  jump: string;
  cta: string;
  img: string;
  alt: string;
  w: number;
  h: number;
}

export interface RatingPlatform {
  id: 'google' | 'justdial' | 'zomato';
  name: string;
  score: number;
  count: number;
  unit: string;
  url: string;
}

export interface ReviewItem {
  name: string;
  stars: number;
  when: string;
  source: string;
  quote: string;
  items: [string, string][];
}

export interface MithaiBox {
  name: string;
  note: string;
  src: string;
  srcSm: string;
  w: number;
  h: number;
}

export interface FssaiPart {
  len: number;
  tag: string;
  k: string;
  v: string;
  d: string;
}

export const SWADISHTAM = {
  business: {
    name: 'Manohar Bikkaneri',
    legalName: 'Manohar Agarwal / Aashirwad Inc.',
    luxuryLine: 'Meetha',
    since: 1983,
    yearsTrust: '43+ Years of Trust',
    founder: 'Mudith Agarwala',
    fssai: '13318001000187',
    emails: ['info@mannohars.com', 'headoffice@mannohars.com'],
    website: 'https://manoharbikkaneri.com/',
  },

  contact: {
    phones: [
      { display: '91515 15928', tel: '+919151515928' },
      { display: '92122 65596', tel: '+919212265596' },
    ] as PhoneContact[],
    whatsapp: '919151515928',
  },

  location: {
    line1: '1512, Ghanta Ghar Chowk',
    line2: 'Clock Tower, Sabzi Mandi Old',
    city: 'Delhi 110007',
    mapsQuery:
      'Manohar Bikkaneri, 1512, Ghanta Ghar Chowk, Sabzi Mandi Old, Clock Tower, Delhi 110007',
    lat: 28.669863,
    lng: 77.2041335,
    googleUrl: 'https://maps.app.goo.gl/prbizPfrDdcGS8vL6',
  },

  stores: [
    {
      name: 'Ghanta Ghar, Sabzi Mandi (Head Office)',
      city: 'Delhi',
      address: '1512, Ghanta Ghar Chowk, Block F, Sabzi Mandi Old, Delhi 110007',
      phone: '+91-9212265596',
      mapsUrl: 'https://maps.app.goo.gl/prbizPfrDdcGS8vL6',
    },
    {
      name: 'Wazirpur Village, Ashok Vihar',
      city: 'Delhi',
      address: 'Block KD, Wazirpur Village, Ashok Vihar, Delhi 110052',
      phone: '+91-9151515928',
      mapsUrl: 'https://maps.app.goo.gl/JE515vvzGGqjSCJ57',
    },
    {
      name: 'Rohini Sector 8',
      city: 'Delhi',
      address: 'D-11/159, Bhagwan Mahavir Marg, Opp. Metro Pillar No. 388, Rohini, Delhi 110085',
      phone: '+91-9151515694',
      mapsUrl: 'https://maps.app.goo.gl/m9oxjJCxW6U7kpB18',
    },
    {
      name: 'Vijay Nagar',
      city: 'Delhi',
      address: 'C 28/29, Kalyan Vihar Rd, Double Storey, Vijay Nagar, Delhi 110033',
      phone: '+91-9212325596',
      mapsUrl: 'https://maps.app.goo.gl/SyJD9dLZ6k3kjnit5',
    },
    {
      name: 'Rana Pratap Bagh',
      city: 'Delhi',
      address: 'D-5, Rana Pratap Bagh Rd, Block D, Ashok Vihar, Delhi 110007',
      phone: '+91-9151515924',
      mapsUrl: 'https://maps.app.goo.gl/evV6m8VqTEzWHFDQA',
    },
    {
      name: 'Malka Ganj',
      city: 'Delhi',
      address: 'Lehna Singh Market Rd, Block G, Malka Ganj, Delhi 110007',
      phone: '+91-9212355596',
      mapsUrl: 'https://maps.app.goo.gl/HcYYZCaUeQ3Q39LY7',
    },
    {
      name: 'Bara Hindu Rao',
      city: 'Delhi',
      address: '3694, Bara Hindu Rao Rd, Baraf Khana, Subzi Mandi, New Delhi 110007',
      phone: '+91-9268193082',
      mapsUrl: 'https://maps.app.goo.gl/YahExKv8zA2Bm3nv6',
    },
    {
      name: 'Krishna Nagar Extension',
      city: 'Delhi',
      address: 'A-32, Krishna Nagar Extension, Krishna Nagar, Delhi 110051',
      phone: '+91-9151515622',
      mapsUrl: 'https://maps.app.goo.gl/YbTjmTkauFRXuP3K6',
    },
    {
      name: 'East Krishna Nagar',
      city: 'Delhi',
      address: 'C-61, East Krishna Nagar, Near Satanam Marg, New Delhi 110051',
      phone: '+91-9151515672',
      mapsUrl: 'https://maps.app.goo.gl/MvsWYoKxyNB2Wfqw8',
    },
    {
      name: 'NIT Faridabad',
      city: 'Faridabad',
      address: '1D/5, Block D, New Industrial Township, Faridabad, Haryana 121001',
      phone: '+91-9151515884',
      mapsUrl: 'https://maps.app.goo.gl/mrecnKqKuQeMrDU48',
    },
    {
      name: 'GT Road, Ghaziabad',
      city: 'Ghaziabad',
      address: '112, Grand Trunk Rd, Beside Opulent Mall, Nehru Nagar III, Ghaziabad 201001',
      phone: '+91-9151515049',
      mapsUrl: 'https://maps.app.goo.gl/CJo5npFZDCbguBW28',
    },
  ] as StoreLocation[],

  hours: {
    open: '09:00',
    close: '19:00',
    sundayOpen: '10:00',
    sundayClose: '17:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    verified: true,
  },

  social: [
    {
      id: 'facebook',
      label: 'Facebook',
      handle: '@manoharbikkaneri',
      url: 'https://www.facebook.com/manoharbikkaneri',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: '+91 91515 15928',
      url: 'https://wa.me/919151515928',
    },
    {
      id: 'website',
      label: 'Online Store',
      handle: 'manoharbikkaneri.com',
      url: 'https://manoharbikkaneri.com/',
    },
  ] as SocialLink[],

  delivery: {
    areas: ['Delhi', 'Faridabad', 'Ghaziabad', 'Pan-India & Worldwide'] as string[] | null,
    fee: null as number | null,
    minOrder: null as number | null,
  },

  categories: [
    {
      id: 'bhaji',
      label: 'Wedding Bhaji Boxes',
      hi: 'शादी भाजी',
      img: '/assets/manohar/manohar-bhaji-heritage-box.jpg',
    },
    {
      id: 'sagai',
      label: 'Ring Ceremony & Sagai',
      hi: 'सगाई · रोका',
      brand: 'Meetha Collection',
    },
    {
      id: 'meetha',
      label: 'Meetha Luxury Gifting',
      hi: 'मीठा उपहार',
      brand: 'Meetha by Manohar',
    },
    {
      id: 'celebration',
      label: 'Celebration Sweet Boxes',
      hi: 'मिठाई बॉक्स',
    },
    {
      id: 'prasadam',
      label: 'Sawamani & Prasadam',
      hi: 'सवामणी · प्रसाद',
    },
    {
      id: 'confectionary',
      label: 'Confectionary & Tokari',
      hi: 'टोकरी · बेकरी',
    },
    {
      id: 'hampers',
      label: 'Gift Hampers & Festive',
      hi: 'गिफ्ट हैम्पर',
    },
  ] as MenuCategory[],

  menu: [
    {
      id: 'celebration-of-love-happiness',
      cat: 'bhaji',
      name: 'Celebration of Love & Happiness Box',
      price: 1230,
      desc: 'Traditional wedding Bhaji box packed with mithai, matthi and dry-fruit bites.',
    },
    {
      id: 'royal-mithai-box',
      cat: 'bhaji',
      name: 'Royal Mithai Box',
      price: 1022,
      desc: 'Handcrafted Bikaneri barfi, laddoo and savoury assortment.',
    },
    {
      id: 'manohar-bikkaneri-utsav-box',
      cat: 'bhaji',
      name: 'Manohar Bikkaneri Utsav Box',
      price: 890,
      options: { label: 'Box Finish', choices: ['Standard Box', 'Custom Name Print'] },
      desc: 'Festive Bhaji box crafted for wedding invitations and family gifting.',
    },
    {
      id: 'manohar-bikkaneri-sweet-memories-box',
      cat: 'bhaji',
      name: 'Sweet Memories Bhaji Box',
      price: 510,
    },
    {
      id: 'wedding-special-bhaji-box',
      cat: 'bhaji',
      name: 'Wedding Special Bhaji Box',
      price: 450,
      options: { label: 'Box Finish', choices: ['Standard Box', 'Custom Name Print'] },
      desc: 'Over 50 traditional wedding box designs available for bulk customisation.',
    },
    {
      id: 'manohar-bikkaneri-wedding-collection',
      cat: 'bhaji',
      name: 'Manohar Wedding Collection Box',
      price: 680,
    },
    {
      id: 'manohar-bhaji-signature-wedding-sweets',
      cat: 'bhaji',
      name: 'Signature Wedding Sweets Bhaji',
      price: 1710,
      desc: 'Brass-lock keepsake box with silver-leaf barfi, motichoor, kaju & roasted nuts.',
    },
    {
      id: 'manohar-bhaji-shubh-aarambh',
      cat: 'bhaji',
      name: 'Shubh Aarambh Bhaji Box',
      price: 720,
    },
    {
      id: 'manohar-bhaji-heritage-box',
      cat: 'bhaji',
      name: 'Heritage Wedding Bhaji Box',
      price: 1495,
      desc: 'Royal Baraat illustrated trunk box with mithai, matthi, namkeen & roasted cashews.',
    },
    {
      id: 'royal-wedding-premium-bhaji-box',
      cat: 'bhaji',
      name: 'Royal Wedding Premium Bhaji Box',
      price: 1940,
    },
    {
      id: 'authentic-indian-bhaji-box',
      cat: 'bhaji',
      name: 'Authentic Indian Bhaji Box',
      price: 1515,
    },
    {
      id: 'lotus-delight-precious-bhaji-box',
      cat: 'bhaji',
      name: 'Lotus Delight Precious Bhaji Box',
      price: 1020,
    },
    {
      id: 'ek-uphaar-apno-ka-premium-bhaji-box',
      cat: 'bhaji',
      name: 'Ek Uphaar Apno Ka Bhaji Box',
      price: 930,
    },
    {
      id: 'shubh-vivah-grandeur-bhaji-box',
      cat: 'bhaji',
      name: 'Shubh Vivah Grandeur Bhaji Box',
      price: 487,
    },

    {
      id: 'the-engagement-platter',
      cat: 'sagai',
      name: 'The Engagement Platter',
      price: 1897,
      desc: 'Ivory elephant-motif ceremony platter with silver jars, kaju sweets and dry fruits.',
    },
    {
      id: 'engagement-ceremony-tray',
      cat: 'sagai',
      name: 'Engagement Ceremony Tray',
      price: 1660,
      desc: 'Lotus tray by Meetha with brass jars, saffron accents and assorted dry-fruit mithai.',
    },
    {
      id: 'engagement-gift-tray',
      cat: 'sagai',
      name: 'Engagement Gift Tray',
      price: 1699,
    },
    {
      id: 'ring-ceremony-tray',
      cat: 'sagai',
      name: 'Ring Ceremony Tray',
      price: 1356,
    },
    {
      id: 'royal-safed-premium-mdf-box',
      cat: 'sagai',
      name: 'Royal Safed Premium MDF Box',
      price: 1760,
    },
    {
      id: 'raj-attachi-premium-sweets-box',
      cat: 'sagai',
      name: 'Raj Attachi Premium Sweets Box',
      price: 1520,
    },
    {
      id: 'rishta-celebration-box',
      cat: 'sagai',
      name: 'Rishta Celebration Box',
      price: 1990,
    },
    {
      id: 'manohar-bikkaneri-shahi-mithaas',
      cat: 'sagai',
      name: 'Shahi Mithaas Sagai Box',
      price: 1530,
    },
    {
      id: 'happily-sweet-box',
      cat: 'sagai',
      name: 'Happily Sweet Box',
      price: 1455,
    },
    {
      id: 'engagement-treat-box',
      cat: 'sagai',
      name: 'Engagement Treat Box',
      price: 1580,
    },
    {
      id: 'royal-gifts-for-royal-unions-sweets-box',
      cat: 'sagai',
      name: 'Royal Gifts for Royal Unions Box',
      price: 1730,
    },

    {
      id: 'royal-delight-platter',
      cat: 'meetha',
      name: 'Royal Delight Platter',
      price: 2375,
      desc: 'Curated luxury gifting platter with dry-fruit sweets and airtight jars.',
    },
    {
      id: 'cravecraft-platter',
      cat: 'meetha',
      name: 'CraveCraft Platter',
      price: 1650,
    },
    {
      id: 'golden-delight-platter',
      cat: 'meetha',
      name: 'Golden Delight Platter',
      price: 1620,
      desc: 'Peacock emblem luxury sweet box paired with rose-petal & pistachio laddoos.',
    },
    {
      id: 'festival-of-lights-platter',
      cat: 'meetha',
      name: 'Festival of Lights Platter',
      price: 1608,
      desc: 'Floral brass rimmed gifting tray with dry-fruit mithai & gold-rimmed nut jars.',
    },
    {
      id: 'bite-basket-treats',
      cat: 'meetha',
      name: 'Bite Basket Treats',
      price: 1470,
    },
    {
      id: 'birthday-wishes-hamper',
      cat: 'meetha',
      name: 'Birthday Wishes Hamper',
      price: 840,
    },

    {
      id: 'royal-premium-sweet-box',
      cat: 'celebration',
      name: 'Royal Mix Premium Sweet Box',
      price: 1265,
      desc: 'Four rows of assorted khoya, kaju and dry-fruit barfi in royal mint keepsake box.',
    },
    {
      id: 'crafted-for-celebrations-sweet-box-02',
      cat: 'celebration',
      name: 'Celebration Sweet Box 02',
      price: 1420,
    },
    {
      id: 'crafted-for-celebrations-sweet-box-01',
      cat: 'celebration',
      name: 'Celebration Sweet Box 01',
      price: 1325,
    },
    {
      id: 'shaahi-laddu-box-01',
      cat: 'celebration',
      name: 'Shaahi Laddu Box 01',
      price: 870,
    },
    {
      id: 'shaahi-laddu-box-02',
      cat: 'celebration',
      name: 'Shaahi Laddu Box 02',
      price: 760,
    },
    {
      id: 'shaahi-laddu-box-03',
      cat: 'celebration',
      name: 'Shaahi Laddu Box 03',
      price: 400,
    },

    {
      id: 'special-prasadam-box',
      cat: 'prasadam',
      name: 'Special Prasadam Box',
      price: 185,
      desc: 'Hygienically packed temple offering box with pure ghee prasad sweets.',
    },
    {
      id: 'manohar-premium-special-prasadam-box',
      cat: 'prasadam',
      name: 'Premium Special Prasadam Box',
      price: 225,
    },
    {
      id: 'ram-ram-memorial-prasad-box',
      cat: 'prasadam',
      name: 'Ram Ram Memorial Prasad Box',
      price: 630,
    },
    {
      id: 'chappan-bhog-thal',
      cat: 'prasadam',
      name: 'Chappan Bhog Thal',
      price: 840,
      desc: 'Ceremonial offering thali adorned with peacock feather and festive sweets.',
    },
    {
      id: 'janmashtami-special',
      cat: 'prasadam',
      name: 'Janmashtami Special Thal',
      price: 1651,
    },
    {
      id: 'chappan-bhog-thali',
      cat: 'prasadam',
      name: 'Grand Chappan Bhog Thali',
      price: 1790,
    },
    {
      id: '56-bhog-thal',
      cat: 'prasadam',
      name: '56 Bhog Thal',
      price: 1899,
    },
    {
      id: 'sawamani-prasadam',
      cat: 'prasadam',
      name: 'Sawamani Prasadam (Full Offering)',
      price: 20500,
      desc: 'Traditional 50 kg Sawamani prasad prepared fresh to order for temple offerings.',
    },

    {
      id: 'meetha-magic-tray',
      cat: 'confectionary',
      name: 'Meetha Magic Tray',
      price: 1806,
      desc: 'Assorted bakery cookies, savouries and confections packed in a festive tray.',
    },
    {
      id: 'festivenest-tray',
      cat: 'confectionary',
      name: 'FestiveNest Confectionary Tray',
      price: 1380,
    },
    {
      id: 'royal-celebration-tokari-02',
      cat: 'confectionary',
      name: 'Royal Celebration Tokari 02',
      price: 595,
    },
    {
      id: 'royal-celebration-tokari-03',
      cat: 'confectionary',
      name: 'Royal Celebration Tokari 03',
      price: 590,
    },
    {
      id: 'royal-celebration-tokari-01',
      cat: 'confectionary',
      name: 'Royal Celebration Tokari 01',
      price: 495,
    },
    {
      id: 'royal-celebration-tokari',
      cat: 'confectionary',
      name: 'Royal Celebration Tokari',
      price: 210,
    },

    {
      id: '14x18-premium-gift-hamper-tray',
      cat: 'hampers',
      name: '14×18 Premium Gift Hamper Tray',
      price: 960,
      desc: 'Salted badam, Bikaneri kaju pista biscuits, toffees and festive snacks hamper.',
    },
    {
      id: 'gift-box-of-sweets-bhaji',
      cat: 'hampers',
      name: 'Gift Box of Sweets & Bhaji',
      price: 1540,
    },
    {
      id: 'rasraj-royal-premium-bhaji-box',
      cat: 'hampers',
      name: 'Rasraj Royal Premium Box',
      price: 1840,
    },
    {
      id: 'bandhan-treats-royal-bhaji-box',
      cat: 'hampers',
      name: 'Bandhan Treats Royal Box',
      price: 1530,
    },
    {
      id: 'pink-petal-treats-bhaji-box',
      cat: 'hampers',
      name: 'Pink Petal Treats Box',
      price: 680,
    },
    {
      id: 'gift-box-of-punjabi-sweets',
      cat: 'hampers',
      name: 'Gift Box of Punjabi Sweets',
      price: 395,
    },
  ] as MenuItem[],

  slides: [
    {
      en: 'Mithai',
      hi: 'मिठाई',
      tone: '#c4562c',
      desc: 'Kaju katli, desi-ghee sweets, shaahi laddoo and festive celebration boxes.',
      jump: 'celebration',
      cta: 'See mithai boxes',
      img: '/assets/manohar/cat-kaju.jpg',
      alt: 'Diamond-cut silver-leaf Kaju Katli arranged on a festive gold platter',
      w: 1280,
      h: 720,
    },
    {
      en: 'Bhaji Boxes',
      hi: 'भाजी बॉक्स',
      tone: '#7a6a2c',
      desc: '50+ signature wedding bhaji boxes with custom printing and traditional assortments.',
      jump: 'bhaji',
      cta: 'See Bhaji boxes',
      img: '/assets/manohar/manohar-bhaji-heritage-box.jpg',
      alt: 'Manohar Bikkaneri Heritage Wedding Bhaji Box packed with sweets, matthi and dry fruits',
      w: 1200,
      h: 1200,
    },
    {
      en: 'Namkeen',
      hi: 'नमकीन',
      tone: '#33515e',
      desc: 'Bikaneri bhujia, crispy matthi, roasted nuts, cookies, cakes and tokari trays.',
      jump: 'confectionary',
      cta: 'See namkeen & tokari',
      img: '/assets/manohar/cat-namkeen.jpg',
      alt: 'Freshly prepared Bikaneri namkeen mixtures, spiced dal and crispy snacks',
      w: 600,
      h: 900,
    },
    {
      en: 'Meetha Gifting',
      hi: 'उपहार',
      tone: '#7d3326',
      desc: 'Luxury Sagai platters, brass-jar hampers, 56 Bhog thals and Sawamani prasadam.',
      jump: 'meetha',
      cta: 'See Meetha hampers',
      img: '/assets/manohar/festival-of-lights-platter.png',
      alt: 'Meetha luxury gifting platter with dry-fruit mithai and gold-trimmed nut jars',
      w: 1200,
      h: 960,
    },
  ] as CategorySlide[],

  ratings: {
    checked: '30 Nov 2026',
    list: [
      {
        id: 'google',
        name: 'Google Maps',
        score: 4.1,
        count: 1150,
        unit: 'Sabzi Mandi reviews',
        url: 'https://maps.app.goo.gl/prbizPfrDdcGS8vL6',
      },
      {
        id: 'justdial',
        name: 'Justdial',
        score: 4.2,
        count: 1840,
        unit: 'Delhi NCR ratings',
        url: 'https://manoharbikkaneri.com/our-stores/',
      },
      {
        id: 'zomato',
        name: 'Zomato',
        score: 4.0,
        count: 620,
        unit: 'delivery ratings',
        url: 'https://manoharbikkaneri.com/',
      },
    ] as RatingPlatform[],
    mentions: [
      ['Mithai & sweets', 42],
      ['Wedding Bhaji', 28],
      ['Cookies & bakery', 19],
      ['Namkeen & snacks', 17],
      ['Prasadam boxes', 14],
      ['Sagai platters', 11],
      ['Kaju katli', 9],
      ['Chinese platters', 6],
    ] as [string, number][],
  },

  reviews: [
    {
      name: 'Harshit Gambhir',
      stars: 5,
      when: 'Verified buyer',
      source: 'manoharbikkaneri.com',
      quote:
        'This is the best shop for sweets in delhi. They serve best quality sweets at pocket friendly price and if anybody wants to buy sweets, just give it a try and I guarantee that you will be very happy with services.',
      items: [
        ['Quality sweets', 'best in Delhi'],
        ['Pricing', 'pocket friendly'],
        ['Service', '5/5'],
      ],
    },
    {
      name: 'Sidhant Kohli',
      stars: 5,
      when: 'Clock Tower, Delhi',
      source: 'Customer review',
      quote:
        'Located exactly opposite the clock tower this place serves mouth watering sweets and nice variety of cookies and bakery items. Its also a perfect place for a quick bite... everything I have ever had here was fresh and delicious.',
      items: [
        ['Fresh sweets', 'mouth watering'],
        ['Cookies & bakery', 'nice variety'],
        ['Quick bite', 'fresh & delicious'],
      ],
    },
    {
      name: 'Priyanka Gupta',
      stars: 5,
      when: 'Verified buyer',
      source: 'manoharbikkaneri.com',
      quote:
        'All the traditional Indian snacks and sweets available there ..its a genuine store for the most delicious and authentic sweets . I tried there Chinese meal or platter having six variety in it with a very reasonable price.. Loved it.',
      items: [
        ['Indian snacks', 'authentic'],
        ['Traditional sweets', 'delicious'],
        ['6-variety platter', 'loved it'],
      ],
    },
  ] as ReviewItem[],

  mithaiBoxes: [
    {
      name: 'Heritage Wedding Bhaji Box',
      note: 'Illustrated Baraat keepsake trunk packed with sweets, matthi & cashews',
      src: '/assets/manohar/manohar-bhaji-heritage-box.jpg',
      srcSm: '/assets/manohar/manohar-bhaji-heritage-box.jpg',
      w: 1200,
      h: 1200,
    },
    {
      name: 'Royal Mix Mithai Box',
      note: 'Four rows of handcrafted khoya, kaju & dry-fruit barfi in royal green box',
      src: '/assets/manohar/royal-premium-sweet-box.webp',
      srcSm: '/assets/manohar/royal-premium-sweet-box.webp',
      w: 1200,
      h: 960,
    },
    {
      name: 'Meetha Engagement Platter',
      note: 'Elephant-motif Sagai platter with kaju katli, laddoo, dry fruits & bowls',
      src: '/assets/manohar/prod-engagement-platter.png',
      srcSm: '/assets/manohar/prod-engagement-platter.png',
      w: 912,
      h: 682,
    },
  ] as MithaiBox[],

  fssaiParts: [
    {
      len: 1,
      tag: 'Type',
      k: 'Digit 1',
      v: 'Licence type',
      d: 'Indicates an FSSAI food business licence rather than a temporary registration.',
    },
    {
      len: 2,
      tag: 'State',
      k: 'Digits 2–3',
      v: 'State code (33)',
      d: 'Code 33 represents Delhi, where Manohar Bikkaneri’s Sabzi Mandi flagship operates.',
    },
    {
      len: 2,
      tag: 'Year',
      k: 'Digits 4–5',
      v: 'Year of issue (18)',
      d: 'The year (2018) the Sabzi Mandi outlet’s digital FoSCoS licence was granted.',
    },
    {
      len: 3,
      tag: 'Office',
      k: 'Digits 6–8',
      v: 'Issuing office (001)',
      d: 'North Delhi designated food-safety office code overseeing Clock Tower, Sabzi Mandi.',
    },
    {
      len: 6,
      tag: 'Business no.',
      k: 'Digits 9–14',
      v: 'Business number',
      d: 'Manohar Bikkaneri’s unique food-safety licence identifier at Ghanta Ghar.',
    },
  ] as FssaiPart[],
};
