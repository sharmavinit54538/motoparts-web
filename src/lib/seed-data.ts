import { BikeBrand, Brand, Category, Coupon, Product, StoreSettings } from '@/types'

export const SEED_SETTINGS: StoreSettings = {
  storeName: 'MOTOPARTS India',
  currency: 'INR',
  freeShippingThreshold: 1999,
  supportEmail: 'support@motoparts.in',
  supportPhone: '1800-102-6686',
  officeAddress: '42, 100 Feet Road, Indiranagar, Bengaluru 560038, Karnataka, India',
}

export const SEED_CATEGORIES: Category[] = [
  { id: 'engine-parts', name: 'Engine Parts', slug: 'engine-parts', description: 'Pistons, cylinder kits, gaskets, valves, and camshafts.', image: '/images/engine.svg', icon: 'Cog', productCount: 0 },
  { id: 'brake-parts', name: 'Brake Pads & Brake Systems', slug: 'brake-parts', description: 'Sintered brake pads, floating rotors, and master cylinders.', image: '/images/brake.svg', icon: 'Disc', productCount: 0 },
  { id: 'clutch-parts', name: 'Clutch Plates', slug: 'clutch-parts', description: 'Slipper clutches, friction plates, steel plates, and springs.', image: '/images/engine.svg', icon: 'Settings', productCount: 0 },
  { id: 'chain-sprocket', name: 'Chain & Sprocket Kits', slug: 'chain-sprocket', description: 'O-ring & X-ring drive chains, CNC rear sprockets, and pinions.', image: '/images/chain.svg', icon: 'Link', productCount: 0 },
  { id: 'air-filters', name: 'Air Filters', slug: 'air-filters', description: 'High-flow cotton gauze performance filters and OEM elements.', image: '/images/engine.svg', icon: 'Wind', productCount: 0 },
  { id: 'oil-filters', name: 'Oil Filters', slug: 'oil-filters', description: 'OEM paper-pleated oil filter cartridges and O-ring kits.', image: '/images/engine.svg', icon: 'Filter', productCount: 0 },
  { id: 'spark-plugs', name: 'Spark Plugs', slug: 'spark-plugs', description: 'Iridium IX, Laser Iridium, and OEM twin-spark plugs.', image: '/images/electrical.svg', icon: 'Zap', productCount: 0 },
  { id: 'suspension', name: 'Suspension & Shock Absorbers', slug: 'suspension', description: 'USD fork seals, monoshocks, fork oils, and preload adjusters.', image: '/images/suspension.svg', icon: 'ArrowUpDown', productCount: 0 },
  { id: 'electrical-parts', name: 'Electrical Parts', slug: 'electrical-parts', description: 'Stator coils, RR units, ignition coils, and wiring harnesses.', image: '/images/electrical.svg', icon: 'Zap', productCount: 0 },
  { id: 'headlights', name: 'Headlights & Indicators', slug: 'headlights', description: 'LED projector headlights, fog lamps, and DRL indicators.', image: '/images/electrical.svg', icon: 'Sun', productCount: 0 },
  { id: 'batteries', name: 'Batteries', slug: 'batteries', description: 'AGM VRLA and lithium-ion motorcycle batteries.', image: '/images/electrical.svg', icon: 'BatteryCharging', productCount: 0 },
  { id: 'tyres-wheels', name: 'Tyres & Tubes', slug: 'tyres-wheels', description: 'Radial sport tyres, dual-sport knobbies, and heavy-duty tubes.', image: '/images/chain.svg', icon: 'CircleDot', productCount: 0 },
  { id: 'bearings', name: 'Bearings', slug: 'bearings', description: 'Steering cone sets, wheel bearings, and swingarm bushes.', image: '/images/engine.svg', icon: 'Circle', productCount: 0 },
  { id: 'cables-controls', name: 'Cables & Controls', slug: 'cables-controls', description: 'Clutch cables, throttle cables, levers, and handlebar controls.', image: '/images/engine.svg', icon: 'Cable', productCount: 0 },
  { id: 'body-parts', name: 'Body Panels', slug: 'body-parts', description: 'Fairings, crash guards, windshields, and frame sliders.', image: '/images/suspension.svg', icon: 'Shield', productCount: 0 },
  { id: 'mirrors', name: 'Mirrors', slug: 'mirrors', description: 'CNC bar-end mirrors, touring mirrors, and OEM stalks.', image: '/images/brake.svg', icon: 'Eye', productCount: 0 },
  { id: 'exhaust-system', name: 'Exhaust Parts', slug: 'exhaust-system', description: 'Slip-on mufflers, headers, gaskets, and exhaust wraps.', image: '/images/suspension.svg', icon: 'Flame', productCount: 0 },
  { id: 'fuel-system', name: 'Fuel System', slug: 'fuel-system', description: 'Fuel injectors, fuel pumps, throttle bodies, and fuel filters.', image: '/images/electrical.svg', icon: 'Fuel', productCount: 0 },
  { id: 'lubricants', name: 'Lubricants & Engine Oils', slug: 'lubricants', description: '100% synthetic engine oils, chain lubes, and brake fluids.', image: '/images/engine.svg', icon: 'Droplets', productCount: 0 },
  { id: 'riding-accessories', name: 'Bike Accessories', slug: 'riding-accessories', description: 'Phone mounts, tank bags, saddle stays, and grips.', image: '/images/brake.svg', icon: 'Compass', productCount: 0 },
  { id: 'genuine-oem', name: 'Genuine OEM Spare Parts', slug: 'genuine-oem', description: 'Factory-certified OEM replacement parts.', image: '/images/engine.svg', icon: 'ShieldCheck', productCount: 0 },
  { id: 'aftermarket-parts', name: 'Aftermarket Spare Parts', slug: 'aftermarket-parts', description: 'High-performance aftermarket upgrades and spares.', image: '/images/suspension.svg', icon: 'Wrench', productCount: 0 },
]

export const SEED_PART_BRANDS: Brand[] = [
  { id: 'brembo', name: 'Brembo', logo: '/images/brake.svg', description: 'World-leading Italian braking systems, sintered pads, and radial master cylinders.', isOEM: false, productCount: 0 },
  { id: 'motul', name: 'Motul', logo: '/images/engine.svg', description: 'French high-performance synthetic lubricants, 7100/300V engine oils, and chain care.', isOEM: false, productCount: 0 },
  { id: 'ngk', name: 'NGK Spark Plugs', logo: '/images/electrical.svg', description: 'Precision Iridium IX and Laser Iridium spark plugs for optimal combustion.', isOEM: true, productCount: 0 },
  { id: 'rolon', name: 'Rolon', logo: '/images/chain.svg', description: 'India’s trusted OEM brass O-ring and X-ring chain & sprocket kits.', isOEM: true, productCount: 0 },
  { id: 're-genuine', name: 'Royal Enfield Genuine', logo: '/images/engine.svg', description: 'Factory-certified OEM spare parts and touring accessories for Royal Enfield motorcycles.', isOEM: true, productCount: 0 },
  { id: 'ktm-powerparts', name: 'KTM Genuine', logo: '/images/suspension.svg', description: 'Official KTM & Bajaj factory replacement parts and Ready to Race upgrades.', isOEM: true, productCount: 0 },
  { id: 'bmc', name: 'BMC Air Filters', logo: '/images/engine.svg', description: 'Washable high-flow cotton air filters engineered in Italy for maximum airflow.', isOEM: false, productCount: 0 },
  { id: 'bosch', name: 'Bosch Automotive', logo: '/images/electrical.svg', description: 'OEM fuel injectors, ABS sensors, relays, and ignition components.', isOEM: true, productCount: 0 },
  { id: 'amaron', name: 'Amaron Pro Bike Rider', logo: '/images/electrical.svg', description: 'Zero-maintenance VRLA AGM motorcycle batteries with 48-month warranty.', isOEM: false, productCount: 0 },
  { id: 'apollo', name: 'Apollo Alpha', logo: '/images/chain.svg', description: 'Steel-belted radial sport-touring tyres engineered for Indian highways.', isOEM: false, productCount: 0 },
  { id: 'akrapovic', name: 'Akrapovic', logo: '/images/suspension.svg', description: 'Titanium and carbon-fiber slip-on exhaust systems for weight savings and sound.', isOEM: false, productCount: 0 },
  { id: 'skf', name: 'SKF', logo: '/images/engine.svg', description: 'Precision ball bearings, tapered steering cone sets, and fork oil seals.', isOEM: true, productCount: 0 },
]

export const SEED_BIKE_BRANDS: BikeBrand[] = [
  {
    id: 'royal-enfield',
    name: 'Royal Enfield',
    logo: '/images/engine.svg',
    models: [
      { id: 're-classic-350', brandId: 'royal-enfield', name: 'Classic 350', years: [
        { id: 're-c350-2024', modelId: 're-classic-350', year: 2024, variants: [{ id: 're-c350-24-std', yearId: 're-c350-2024', name: 'Halcyon Dual Channel', engine: '349cc J-Series', cc: 349 }, { id: 're-c350-24-sig', yearId: 're-c350-2024', name: 'Signals / Dark', engine: '349cc J-Series', cc: 349 }] },
        { id: 're-c350-2023', modelId: 're-classic-350', year: 2023, variants: [{ id: 're-c350-23-std', yearId: 're-c350-2023', name: 'Redditch Single Channel', engine: '349cc J-Series', cc: 349 }] },
        { id: 're-c350-2021', modelId: 're-classic-350', year: 2021, variants: [{ id: 're-c350-21-uce', yearId: 're-c350-2021', name: 'BS6 UCE', engine: '346cc UCE', cc: 346 }] },
      ] },
      { id: 're-himalayan-450', brandId: 'royal-enfield', name: 'Himalayan 450', years: [
        { id: 're-h450-2024', modelId: 're-himalayan-450', year: 2024, variants: [{ id: 're-h450-24-base', yearId: 're-h450-2024', name: 'Kaza Brown / Slate', engine: '452cc Sherpa', cc: 452 }, { id: 're-h450-24-kamet', yearId: 're-h450-2024', name: 'Kamet White Tubeless', engine: '452cc Sherpa', cc: 452 }] },
      ] },
      { id: 're-interceptor-650', brandId: 'royal-enfield', name: 'Interceptor 650', years: [
        { id: 're-int650-2024', modelId: 're-interceptor-650', year: 2024, variants: [{ id: 're-int650-24-std', yearId: 're-int650-2024', name: 'Alloy / Black Ray', engine: '648cc Parallel Twin', cc: 648 }] },
        { id: 're-int650-2022', modelId: 're-interceptor-650', year: 2022, variants: [{ id: 're-int650-22-std', yearId: 're-int650-2022', name: 'Spoke Wheel BS6', engine: '648cc Parallel Twin', cc: 648 }] },
      ] },
      { id: 're-hunter-350', brandId: 'royal-enfield', name: 'Hunter 350', years: [
        { id: 're-hu350-2024', modelId: 're-hunter-350', year: 2024, variants: [{ id: 're-hu350-24-metro', yearId: 're-hu350-2024', name: 'Metro Dapper', engine: '349cc J-Series', cc: 349 }] },
      ] },
    ],
  },
  {
    id: 'ktm',
    name: 'KTM',
    logo: '/images/suspension.svg',
    models: [
      { id: 'ktm-duke-390', brandId: 'ktm', name: '390 Duke', years: [
        { id: 'ktm-d390-2024', modelId: 'ktm-duke-390', year: 2024, variants: [{ id: 'ktm-d390-24-gen3', yearId: 'ktm-d390-2024', name: 'Gen 3 LC4c', engine: '398.6cc Single', cc: 399 }] },
        { id: 'ktm-d390-2022', modelId: 'ktm-duke-390', year: 2022, variants: [{ id: 'ktm-d390-22-bs6', yearId: 'ktm-d390-2022', name: 'BS6 Quickshifter+', engine: '373.2cc Single', cc: 373 }] },
      ] },
      { id: 'ktm-rc-390', brandId: 'ktm', name: 'RC 390', years: [
        { id: 'ktm-rc390-2024', modelId: 'ktm-rc-390', year: 2024, variants: [{ id: 'ktm-rc390-24-gp', yearId: 'ktm-rc390-2024', name: 'GP Edition', engine: '373.2cc Single', cc: 373 }] },
      ] },
      { id: 'ktm-adv-390', brandId: 'ktm', name: '390 Adventure', years: [
        { id: 'ktm-a390-2024', modelId: 'ktm-adv-390', year: 2024, variants: [{ id: 'ktm-a390-24-sw', yearId: 'ktm-a390-2024', name: 'Spoke Wheel X', engine: '373.2cc Single', cc: 373 }] },
      ] },
    ],
  },
  {
    id: 'bajaj',
    name: 'Bajaj',
    logo: '/images/chain.svg',
    models: [
      { id: 'bajaj-dominar-400', brandId: 'bajaj', name: 'Dominar 400', years: [
        { id: 'baj-d400-2024', modelId: 'bajaj-dominar-400', year: 2024, variants: [{ id: 'baj-d400-24-ug', yearId: 'baj-d400-2024', name: 'UG Touring', engine: '373.3cc Triple Spark', cc: 373 }] },
      ] },
      { id: 'bajaj-pulsar-ns200', brandId: 'bajaj', name: 'Pulsar NS200', years: [
        { id: 'baj-ns200-2024', modelId: 'bajaj-pulsar-ns200', year: 2024, variants: [{ id: 'baj-ns200-24-usd', yearId: 'baj-ns200-2024', name: 'LED USD Fork', engine: '199.5cc DTS-i', cc: 200 }] },
      ] },
      { id: 'bajaj-pulsar-rs200', brandId: 'bajaj', name: 'Pulsar RS200', years: [
        { id: 'baj-rs200-2023', modelId: 'bajaj-pulsar-rs200', year: 2023, variants: [{ id: 'baj-rs200-23-abs', yearId: 'baj-rs200-2023', name: 'Dual Channel ABS', engine: '199.5cc FI', cc: 200 }] },
      ] },
    ],
  },
  {
    id: 'yamaha',
    name: 'Yamaha',
    logo: '/images/brake.svg',
    models: [
      { id: 'yamaha-r15-v4', brandId: 'yamaha', name: 'YZF R15 V4', years: [
        { id: 'yam-r15-2024', modelId: 'yamaha-r15-v4', year: 2024, variants: [{ id: 'yam-r15-24-m', yearId: 'yam-r15-2024', name: 'R15M Quickshifter', engine: '155cc VVA', cc: 155 }, { id: 'yam-r15-24-std', yearId: 'yam-r15-2024', name: 'Racing Blue', engine: '155cc VVA', cc: 155 }] },
      ] },
      { id: 'yamaha-mt15', brandId: 'yamaha', name: 'MT-15 V2', years: [
        { id: 'yam-mt15-2024', modelId: 'yamaha-mt15', year: 2024, variants: [{ id: 'yam-mt15-24-dlx', yearId: 'yam-mt15-2024', name: 'Deluxe Dual ABS', engine: '155cc VVA', cc: 155 }] },
      ] },
      { id: 'yamaha-fz-s', brandId: 'yamaha', name: 'FZ-S Fi V4', years: [
        { id: 'yam-fzs-2024', modelId: 'yamaha-fz-s', year: 2024, variants: [{ id: 'yam-fzs-24-dlx', yearId: 'yam-fzs-2024', name: 'TCS Deluxe', engine: '149cc SOHC', cc: 149 }] },
      ] },
    ],
  },
  {
    id: 'tvs',
    name: 'TVS',
    logo: '/images/brake.svg',
    models: [
      { id: 'tvs-rr310', brandId: 'tvs', name: 'Apache RR 310', years: [
        { id: 'tvs-rr310-2024', modelId: 'tvs-rr310', year: 2024, variants: [{ id: 'tvs-rr310-24-bto', yearId: 'tvs-rr310-2024', name: 'BTO Dynamic Kit', engine: '312.2cc Reverse Inclined', cc: 312 }] },
      ] },
      { id: 'tvs-rtr-200', brandId: 'tvs', name: 'Apache RTR 200 4V', years: [
        { id: 'tvs-rtr200-2024', modelId: 'tvs-rtr-200', year: 2024, variants: [{ id: 'tvs-rtr200-24-abs', yearId: 'tvs-rtr200-2024', name: 'Dual Channel ABS', engine: '197.75cc Oil Cooled', cc: 198 }] },
      ] },
      { id: 'tvs-ronin', brandId: 'tvs', name: 'Ronin', years: [
        { id: 'tvs-ronin-2024', modelId: 'tvs-ronin', year: 2024, variants: [{ id: 'tvs-ronin-24-td', yearId: 'tvs-ronin-2024', name: 'TD Special Edition', engine: '225.9cc', cc: 226 }] },
      ] },
    ],
  },
  {
    id: 'honda',
    name: 'Honda',
    logo: '/images/engine.svg',
    models: [
      { id: 'honda-cb350', brandId: 'honda', name: 'Hness CB350', years: [
        { id: 'hon-cb350-2024', modelId: 'honda-cb350', year: 2024, variants: [{ id: 'hon-cb350-24-dlx', yearId: 'hon-cb350-2024', name: 'DLX Pro Chrome', engine: '348.36cc', cc: 348 }] },
      ] },
      { id: 'honda-cb300r', brandId: 'honda', name: 'CB300R', years: [
        { id: 'hon-cb300r-2024', modelId: 'honda-cb300r', year: 2024, variants: [{ id: 'hon-cb300r-24-std', yearId: 'hon-cb300r-2024', name: 'Neo Sports Cafe', engine: '286.01cc', cc: 286 }] },
      ] },
      { id: 'honda-hornet-2', brandId: 'honda', name: 'Hornet 2.0', years: [
        { id: 'hon-h2-2024', modelId: 'honda-hornet-2', year: 2024, variants: [{ id: 'hon-h2-24-std', yearId: 'hon-h2-2024', name: 'OBD2', engine: '184.4cc', cc: 184 }] },
      ] },
    ],
  },
  {
    id: 'hero',
    name: 'Hero',
    logo: '/images/engine.svg',
    models: [
      { id: 'hero-xpulse-200', brandId: 'hero', name: 'XPulse 200 4V', years: [
        { id: 'her-xp200-2024', modelId: 'hero-xpulse-200', year: 2024, variants: [{ id: 'her-xp200-24-pro', yearId: 'her-xp200-2024', name: 'Pro Rally Edition', engine: '199.6cc 4V', cc: 200 }] },
      ] },
      { id: 'hero-karizma-xmr', brandId: 'hero', name: 'Karizma XMR', years: [
        { id: 'her-xmr-2024', modelId: 'hero-karizma-xmr', year: 2024, variants: [{ id: 'her-xmr-24-std', yearId: 'her-xmr-2024', name: 'DOHC Liquid Cooled', engine: '210cc', cc: 210 }] },
      ] },
    ],
  },
  {
    id: 'suzuki',
    name: 'Suzuki',
    logo: '/images/chain.svg',
    models: [
      { id: 'suzuki-vstrom-sx', brandId: 'suzuki', name: 'V-Strom SX', years: [
        { id: 'suz-vsx-2024', modelId: 'suzuki-vstrom-sx', year: 2024, variants: [{ id: 'suz-vsx-24-std', yearId: 'suz-vsx-2024', name: '250cc Adventure', engine: '249cc SOCS', cc: 249 }] },
      ] },
      { id: 'suzuki-gixxer-sf250', brandId: 'suzuki', name: 'Gixxer SF 250', years: [
        { id: 'suz-gsf250-2024', modelId: 'suzuki-gixxer-sf250', year: 2024, variants: [{ id: 'suz-gsf250-24-std', yearId: 'suz-gsf250-2024', name: 'MotoGP Edition', engine: '249cc SOCS', cc: 249 }] },
      ] },
    ],
  },
  {
    id: 'jawa',
    name: 'Jawa',
    logo: '/images/engine.svg',
    models: [
      { id: 'jawa-42-bobber', brandId: 'jawa', name: '42 Bobber', years: [
        { id: 'jaw-42b-2024', modelId: 'jawa-42-bobber', year: 2024, variants: [{ id: 'jaw-42b-24-black', yearId: 'jaw-42b-2024', name: 'Black Mirror', engine: '334cc', cc: 334 }] },
      ] },
      { id: 'jawa-perak', brandId: 'jawa', name: 'Perak', years: [
        { id: 'jaw-perak-2024', modelId: 'jawa-perak', year: 2024, variants: [{ id: 'jaw-perak-24-std', yearId: 'jaw-perak-2024', name: 'Stealth Matte', engine: '334cc', cc: 334 }] },
      ] },
    ],
  },
  {
    id: 'yezdi',
    name: 'Yezdi',
    logo: '/images/suspension.svg',
    models: [
      { id: 'yezdi-adventure', brandId: 'yezdi', name: 'Adventure', years: [
        { id: 'yez-adv-2024', modelId: 'yezdi-adventure', year: 2024, variants: [{ id: 'yez-adv-24-std', yearId: 'yez-adv-2024', name: 'Tornado Black', engine: '334cc', cc: 334 }] },
      ] },
      { id: 'yezdi-scrambler', brandId: 'yezdi', name: 'Scrambler', years: [
        { id: 'yez-scr-2024', modelId: 'yezdi-scrambler', year: 2024, variants: [{ id: 'yez-scr-24-std', yearId: 'yez-scr-2024', name: 'Fire Orange', engine: '334cc', cc: 334 }] },
      ] },
    ],
  },
  {
    id: 'kawasaki',
    name: 'Kawasaki',
    logo: '/images/brake.svg',
    models: [
      { id: 'kawasaki-ninja-300', brandId: 'kawasaki', name: 'Ninja 300', years: [
        { id: 'kaw-n300-2024', modelId: 'kawasaki-ninja-300', year: 2024, variants: [{ id: 'kaw-n300-24-krt', yearId: 'kaw-n300-2024', name: 'Lime Green KRT', engine: '296cc Parallel Twin', cc: 296 }] },
      ] },
      { id: 'kawasaki-z900', brandId: 'kawasaki', name: 'Z900', years: [
        { id: 'kaw-z900-2024', modelId: 'kawasaki-z900', year: 2024, variants: [{ id: 'kaw-z900-24-std', yearId: 'kaw-z900-2024', name: 'Metallic Spark Black', engine: '948cc Inline-4', cc: 948 }] },
      ] },
    ],
  },
  {
    id: 'triumph',
    name: 'Triumph',
    logo: '/images/engine.svg',
    models: [
      { id: 'triumph-speed-400', brandId: 'triumph', name: 'Speed 400', years: [
        { id: 'tri-s400-2024', modelId: 'triumph-speed-400', year: 2024, variants: [{ id: 'tri-s400-24-std', yearId: 'tri-s400-2024', name: 'Carnival Red', engine: '398.15cc TR-Series', cc: 398 }] },
      ] },
      { id: 'triumph-scrambler-400x', brandId: 'triumph', name: 'Scrambler 400 X', years: [
        { id: 'tri-sc400x-2024', modelId: 'triumph-scrambler-400x', year: 2024, variants: [{ id: 'tri-sc400x-24-std', yearId: 'tri-sc400x-2024', name: 'Matt Khaki Green', engine: '398.15cc TR-Series', cc: 398 }] },
      ] },
    ],
  },
  {
    id: 'bmw-motorrad',
    name: 'BMW Motorrad',
    logo: '/images/suspension.svg',
    models: [
      { id: 'bmw-g310r', brandId: 'bmw-motorrad', name: 'G 310 R', years: [
        { id: 'bmw-g310r-2024', modelId: 'bmw-g310r', year: 2024, variants: [{ id: 'bmw-g310r-24-sport', yearId: 'bmw-g310r-2024', name: 'Style Sport', engine: '313cc', cc: 313 }] },
      ] },
      { id: 'bmw-g310gs', brandId: 'bmw-motorrad', name: 'G 310 GS', years: [
        { id: 'bmw-g310gs-2024', modelId: 'bmw-g310gs', year: 2024, variants: [{ id: 'bmw-g310gs-24-rallye', yearId: 'bmw-g310gs-2024', name: 'Style Rallye', engine: '313cc', cc: 313 }] },
      ] },
    ],
  },
]

const IMG = {
  engine: '/images/engine.svg',
  brake: '/images/brake.svg',
  clutch: '/images/engine.svg',
  chain: '/images/chain.svg',
  suspension: '/images/suspension.svg',
  electrical: '/images/electrical.svg',
  headlight: '/images/electrical.svg',
  body: '/images/suspension.svg',
}

interface RawProductSeed {
  id: string
  sku: string
  name: string
  shortDescription: string
  brandId: string
  brandName: string
  categoryId: string
  categoryName: string
  image: string
  price: number
  originalPrice: number
  stock: number
  isOEM: boolean
  oemPartNumber?: string
  rating: number
  reviewCount: number
  isNew?: boolean
  isFeatured?: boolean
  isBestSeller?: boolean
  warrantyMonths: number
  bikeBrandId: string
  bikeBrandName: string
  bikeModelId: string
  bikeModelName: string
  year: number
  variant: string
  specs: Record<string, string>
}

const SEEDS: RawProductSeed[] = [
  { id: 'prod-01', sku: 'MP-BRM-001', name: 'Brembo Sintered Front Brake Pads (SA Compound)', shortDescription: 'High-friction sintered road & track front brake pads with superior thermal stability.', brandId: 'brembo', brandName: 'Brembo', categoryId: 'brake-parts', categoryName: 'Brake Parts', image: IMG.brake, price: 2890, originalPrice: 3400, stock: 24, isOEM: false, oemPartNumber: '07BB37SA', rating: 4.9, reviewCount: 0, isFeatured: true, isBestSeller: true, warrantyMonths: 12, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-duke-390', bikeModelName: '390 Duke', year: 2024, variant: 'Gen 3 LC4c', specs: { Compound: 'Sintered Metal', Position: 'Front Caliper', 'Operating Temp': 'Up to 650°C', Origin: 'Italy' } },
  { id: 'prod-02', sku: 'MP-MOT-002', name: 'Motul 7100 4T 10W-50 100% Synthetic Engine Oil (1.5L)', shortDescription: 'Ester-technology fully synthetic 4-stroke motorcycle oil for high-revving engines.', brandId: 'motul', brandName: 'Motul', categoryId: 'lubricants', categoryName: 'Lubricants', image: IMG.engine, price: 1395, originalPrice: 1550, stock: 68, isOEM: false, rating: 4.8, reviewCount: 0, isFeatured: true, isBestSeller: true, warrantyMonths: 0, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-duke-390', bikeModelName: '390 Duke', year: 2024, variant: 'Gen 3 LC4c', specs: { Viscosity: '10W-50', Standard: 'API SN / JASO MA2', Base: '100% Synthetic Ester', Volume: '1.5 Litres' } },
  { id: 'prod-03', sku: 'MP-ROL-003', name: 'Rolon Brass X-Ring Chain & Sprocket Kit (42T/15T)', shortDescription: 'Heavy-duty brass-plated X-ring drive chain with hardened steel front and rear sprockets.', brandId: 'rolon', brandName: 'Rolon', categoryId: 'chain-sprocket', categoryName: 'Chain and Sprocket', image: IMG.chain, price: 2650, originalPrice: 3100, stock: 19, isOEM: true, oemPartNumber: 'RLN-RE-350X', rating: 4.7, reviewCount: 0, isFeatured: true, isBestSeller: true, warrantyMonths: 6, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-classic-350', bikeModelName: 'Classic 350', year: 2024, variant: 'Halcyon Dual Channel', specs: { Pitch: '520', Links: '104L', 'Rear Teeth': '42T', 'Front Teeth': '15T' } },
  { id: 'prod-04', sku: 'MP-NGK-004', name: 'NGK Iridium IX Spark Plug (CR8EIX)', shortDescription: 'Laser-welded iridium center electrode for sharper throttle response and longer life.', brandId: 'ngk', brandName: 'NGK Spark Plugs', categoryId: 'electrical-parts', categoryName: 'Electrical Parts', image: IMG.electrical, price: 780, originalPrice: 920, stock: 55, isOEM: false, oemPartNumber: 'CR8EIX-4218', rating: 4.9, reviewCount: 0, isBestSeller: true, warrantyMonths: 12, bikeBrandId: 'yamaha', bikeBrandName: 'Yamaha', bikeModelId: 'yamaha-r15-v4', bikeModelName: 'YZF R15 V4', year: 2024, variant: 'R15M Quickshifter', specs: { 'Thread Size': '10mm', Reach: '19mm', Gap: '0.8mm', Electrode: 'Iridium' } },
  { id: 'prod-05', sku: 'MP-REG-005', name: 'Royal Enfield Genuine Oil Filter & O-Ring Kit (J-Series)', shortDescription: 'Factory OEM paper-pleated oil filter element with Viton sealing O-rings.', brandId: 're-genuine', brandName: 'Royal Enfield Genuine', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 185, originalPrice: 210, stock: 140, isOEM: true, oemPartNumber: 'RAL00047/A', rating: 4.8, reviewCount: 0, isBestSeller: true, warrantyMonths: 6, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-classic-350', bikeModelName: 'Classic 350', year: 2024, variant: 'Halcyon Dual Channel', specs: { Type: 'Cartridge Element', Fitment: 'J-Series 349cc', Includes: 'Filter + 2 O-rings' } },
  { id: 'prod-eng-01', sku: 'MP-KTM-101', name: 'KTM Genuine Forged Piston & Ring Kit (89mm)', shortDescription: 'OEM high-compression forged aluminum piston with low-friction molybdenum rings.', brandId: 'ktm-powerparts', brandName: 'KTM Genuine', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 4850, originalPrice: 5400, stock: 14, isOEM: true, oemPartNumber: '90230007000', rating: 4.9, reviewCount: 0, isFeatured: true, warrantyMonths: 6, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-duke-390', bikeModelName: '390 Duke', year: 2024, variant: 'Gen 3 LC4c', specs: { Bore: '89mm', Material: 'Forged Aluminum' } },
  { id: 'prod-eng-02', sku: 'MP-REG-102', name: 'Royal Enfield Complete Engine Gasket & Seal Kit', shortDescription: 'Full top-end and bottom-end OEM gasket set including head, base, and clutch cover.', brandId: 're-genuine', brandName: 'Royal Enfield Genuine', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 1150, originalPrice: 1350, stock: 32, isOEM: true, oemPartNumber: '1480021/A', rating: 4.7, reviewCount: 0, warrantyMonths: 6, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-classic-350', bikeModelName: 'Classic 350', year: 2024, variant: 'Halcyon Dual Channel', specs: { Material: 'MLS / Viton', Pieces: '14' } },
  { id: 'prod-eng-03', sku: 'MP-BSH-103', name: 'Heavy-Duty Silent Cam Timing Chain (114L)', shortDescription: 'Heat-treated silent timing chain for rattle-free valvetrain operation.', brandId: 'rolon', brandName: 'Rolon', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 690, originalPrice: 820, stock: 48, isOEM: true, rating: 4.8, reviewCount: 0, warrantyMonths: 6, bikeBrandId: 'bajaj', bikeBrandName: 'Bajaj', bikeModelId: 'bajaj-pulsar-ns200', bikeModelName: 'Pulsar NS200', year: 2024, variant: 'LED USD Fork', specs: { Links: '114L', Type: 'Silent Bush' } },
  { id: 'prod-eng-04', sku: 'MP-KTM-104', name: 'Intake & Exhaust Valve Set (4-Piece Titanium-Nitride)', shortDescription: 'Precision-ground intake and exhaust valves for high-RPM durability.', brandId: 'ktm-powerparts', brandName: 'KTM Genuine', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 3290, originalPrice: 3800, stock: 11, isOEM: true, rating: 4.9, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-rc-390', bikeModelName: 'RC 390', year: 2024, variant: 'GP Edition', specs: { Valves: '2 Intake + 2 Exhaust' } },
  { id: 'prod-eng-05', sku: 'MP-REG-105', name: 'OEM Cylinder Block & Piston Assembly (349cc)', shortDescription: 'Factory-honed Nikasil-coated cylinder barrel with matched piston.', brandId: 're-genuine', brandName: 'Royal Enfield Genuine', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 6450, originalPrice: 7200, stock: 9, isOEM: true, rating: 4.9, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-hunter-350', bikeModelName: 'Hunter 350', year: 2024, variant: 'Metro Dapper', specs: { Displacement: '349cc', Coating: 'Nikasil' } },
  { id: 'prod-eng-06', sku: 'MP-SKF-106', name: 'Crankshaft Main Bearing & Oil Seal Kit', shortDescription: 'High-speed C3 clearance crankshaft bearings for smooth engine revving.', brandId: 'skf', brandName: 'SKF', categoryId: 'engine-parts', categoryName: 'Engine Parts', image: IMG.engine, price: 1280, originalPrice: 1500, stock: 27, isOEM: true, rating: 4.8, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'yamaha', bikeBrandName: 'Yamaha', bikeModelId: 'yamaha-r15-v4', bikeModelName: 'YZF R15 V4', year: 2024, variant: 'R15M Quickshifter', specs: { Clearance: 'C3 High-Speed' } },
  { id: 'prod-06', sku: 'MP-BMC-006', name: 'BMC High-Flow Performance Air Filter (FM01097)', shortDescription: 'Reusable oiled cotton gauze air filter increasing intake airflow by up to 18%.', brandId: 'bmc', brandName: 'BMC Air Filters', categoryId: 'air-filters', categoryName: 'Air Filters', image: IMG.engine, price: 4990, originalPrice: 5600, stock: 11, isOEM: false, oemPartNumber: 'FM01097', rating: 4.8, reviewCount: 0, isNew: true, isFeatured: true, warrantyMonths: 24, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-himalayan-450', bikeModelName: 'Himalayan 450', year: 2024, variant: 'Kaza Brown / Slate', specs: { Material: 'Oiled Cotton Gauze', Washable: 'Yes', Filtration: '7 Microns' } },
  { id: 'prod-07', sku: 'MP-AMR-007', name: 'Amaron Pro Bike Rider 12V 8Ah VRLA Battery (ETZ9-4)', shortDescription: 'Factory-charged maintenance-free AGM battery with high cold cranking amps.', brandId: 'amaron', brandName: 'Amaron Pro Bike Rider', categoryId: 'batteries', categoryName: 'Batteries', image: IMG.electrical, price: 1850, originalPrice: 2200, stock: 32, isOEM: false, rating: 4.6, reviewCount: 0, warrantyMonths: 48, bikeBrandId: 'bajaj', bikeBrandName: 'Bajaj', bikeModelId: 'bajaj-dominar-400', bikeModelName: 'Dominar 400', year: 2024, variant: 'UG Touring', specs: { Voltage: '12V', Capacity: '8Ah', Technology: 'AGM VRLA', Warranty: '48 Months' } },
  { id: 'prod-08', sku: 'MP-APL-008', name: 'Apollo Alpha H1 150/60 R17 Rear Radial Tyre', shortDescription: 'W-rated steel-belted radial rear tyre for razor-sharp cornering and wet grip.', brandId: 'apollo', brandName: 'Apollo Alpha', categoryId: 'tyres-wheels', categoryName: 'Tyres and Wheels', image: IMG.chain, price: 5490, originalPrice: 6200, stock: 15, isOEM: false, rating: 4.8, reviewCount: 0, isFeatured: true, warrantyMonths: 36, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-rc-390', bikeModelName: 'RC 390', year: 2024, variant: 'GP Edition', specs: { Size: '150/60 R17', Type: 'Tubeless Radial', 'Speed Rating': 'W (270 km/h)' } },
  { id: 'prod-09', sku: 'MP-KTM-009', name: 'KTM Genuine Slipper Clutch Assembly Kit', shortDescription: 'Complete PASC slipper clutch hub, pressure plate, and friction plates.', brandId: 'ktm-powerparts', brandName: 'KTM Genuine', categoryId: 'clutch-parts', categoryName: 'Clutch Parts', image: IMG.clutch, price: 4650, originalPrice: 5200, stock: 8, isOEM: true, oemPartNumber: 'JG551400', rating: 4.9, reviewCount: 0, warrantyMonths: 6, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-duke-390', bikeModelName: '390 Duke', year: 2022, variant: 'BS6 Quickshifter+', specs: { Type: 'PASC Slipper', Plates: '7 Friction + 6 Steel', Origin: 'OEM India' } },
  { id: 'prod-10', sku: 'MP-SKF-010', name: 'SKF Tapered Roller Steering Cone Set', shortDescription: 'Heavy-duty tapered roller bearings eliminating handlebar wobble and notchiness.', brandId: 'skf', brandName: 'SKF', categoryId: 'bearings', categoryName: 'Bearings', image: IMG.clutch, price: 890, originalPrice: 1050, stock: 41, isOEM: true, oemPartNumber: 'SKF-32005X', rating: 4.7, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-interceptor-650', bikeModelName: 'Interceptor 650', year: 2024, variant: 'Alloy / Black Ray', specs: { Type: 'Tapered Roller', Material: 'Chrome Steel', Grease: 'High-Temp Lithium' } },
  { id: 'prod-11', sku: 'MP-AKR-011', name: 'Akrapovic Titanium Slip-On Exhaust Muffler', shortDescription: 'EC/ECE type-approved titanium slip-on with carbon end cap and removable dB killer.', brandId: 'akrapovic', brandName: 'Akrapovic', categoryId: 'exhaust-system', categoryName: 'Exhaust System', image: IMG.suspension, price: 48500, originalPrice: 54000, stock: 3, isOEM: false, oemPartNumber: 'S-K9SO7-ASZT', rating: 5.0, reviewCount: 0, isNew: true, isFeatured: true, warrantyMonths: 24, bikeBrandId: 'kawasaki', bikeBrandName: 'Kawasaki', bikeModelId: 'kawasaki-z900', bikeModelName: 'Z900', year: 2024, variant: 'Metallic Spark Black', specs: { Material: 'Grade-5 Titanium', 'Weight Saving': '-2.1 kg', 'Power Gain': '+1.8 HP' } },
  { id: 'prod-12', sku: 'MP-BSH-012', name: 'Bosch High-Pressure Fuel Injector (6-Hole)', shortDescription: 'OEM 6-hole atomizing fuel injector for crisp cold starts and optimal mileage.', brandId: 'bosch', brandName: 'Bosch Automotive', categoryId: 'fuel-system', categoryName: 'Fuel System', image: IMG.electrical, price: 2150, originalPrice: 2500, stock: 17, isOEM: true, oemPartNumber: '0280158233', rating: 4.8, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'tvs', bikeBrandName: 'TVS', bikeModelId: 'tvs-rr310', bikeModelName: 'Apache RR 310', year: 2024, variant: 'BTO Dynamic Kit', specs: { 'Flow Rate': '145 cc/min', Nozzle: '6-Hole EV14', Impedance: '12 Ohm' } },
]

const EXTRA_TEMPLATES: Array<Omit<RawProductSeed, 'id' | 'sku'>> = [
  { name: 'Brembo 320mm Floating Front Brake Rotor', shortDescription: 'Stainless steel drilled floating disc for fade-free braking.', brandId: 'brembo', brandName: 'Brembo', categoryId: 'brake-parts', categoryName: 'Brake Parts', image: IMG.brake, price: 8950, originalPrice: 10200, stock: 9, isOEM: false, rating: 4.9, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-duke-390', bikeModelName: '390 Duke', year: 2024, variant: 'Gen 3 LC4c', specs: { Diameter: '320mm', Thickness: '5mm' } },
  { name: 'Motul C2 Chain Lube Road (400ml)', shortDescription: 'Colorless sticky chain lubricant for high-speed O-ring and X-ring chains.', brandId: 'motul', brandName: 'Motul', categoryId: 'lubricants', categoryName: 'Lubricants', image: IMG.chain, price: 620, originalPrice: 699, stock: 95, isOEM: false, rating: 4.8, reviewCount: 0, warrantyMonths: 0, bikeBrandId: 'yamaha', bikeBrandName: 'Yamaha', bikeModelId: 'yamaha-r15-v4', bikeModelName: 'YZF R15 V4', year: 2024, variant: 'R15M Quickshifter', specs: { Volume: '400ml', Type: 'PTFE White/Clear' } },
  { name: 'Royal Enfield Genuine Touring Crash Guard', shortDescription: 'Powder-coated tubular steel engine guard with sliders.', brandId: 're-genuine', brandName: 'Royal Enfield Genuine', categoryId: 'body-parts', categoryName: 'Body Parts', image: IMG.body, price: 3250, originalPrice: 3650, stock: 22, isOEM: true, oemPartNumber: 'KXA00124', rating: 4.7, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-himalayan-450', bikeModelName: 'Himalayan 450', year: 2024, variant: 'Kaza Brown / Slate', specs: { Material: '25mm Mild Steel', Finish: 'Matte Black' } },
  { name: 'KTM Genuine 43mm USD Fork Oil Seal Kit', shortDescription: 'Low-friction WP Apex dual-lip fork oil and dust seal set.', brandId: 'ktm-powerparts', brandName: 'KTM Genuine', categoryId: 'suspension', categoryName: 'Suspension', image: IMG.suspension, price: 1120, originalPrice: 1300, stock: 28, isOEM: true, oemPartNumber: '48600399', rating: 4.8, reviewCount: 0, warrantyMonths: 6, bikeBrandId: 'ktm', bikeBrandName: 'KTM', bikeModelId: 'ktm-adv-390', bikeModelName: '390 Adventure', year: 2024, variant: 'Spoke Wheel X', specs: { 'Inner Diameter': '43mm', Includes: '2 Oil + 2 Dust Seals' } },
  { name: 'Bosch 7-Inch LED Projector Headlight Assembly', shortDescription: 'E-marked 6000K high/low beam LED projector with halo DRL.', brandId: 'bosch', brandName: 'Bosch Automotive', categoryId: 'headlights', categoryName: 'Headlights', image: IMG.headlight, price: 4290, originalPrice: 4990, stock: 14, isOEM: false, rating: 4.7, reviewCount: 0, warrantyMonths: 18, bikeBrandId: 'royal-enfield', bikeBrandName: 'Royal Enfield', bikeModelId: 're-classic-350', bikeModelName: 'Classic 350', year: 2024, variant: 'Halcyon Dual Channel', specs: { Output: '45W / 4200 Lumens', Waterproof: 'IP67' } },
  { name: 'CNC Aluminum Bar-End Mirrors (Pair)', shortDescription: 'Anti-glare blue-tinted convex mirrors milled from 6061-T6 billet.', brandId: 're-genuine', brandName: 'Royal Enfield Genuine', categoryId: 'riding-accessories', categoryName: 'Riding Accessories', image: IMG.body, price: 2450, originalPrice: 2950, stock: 31, isOEM: false, rating: 4.6, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'triumph', bikeBrandName: 'Triumph', bikeModelId: 'triumph-speed-400', bikeModelName: 'Speed 400', year: 2024, variant: 'Carnival Red', specs: { Material: '6061-T6 Aluminum', Glass: 'Blue Anti-Glare' } },
  { name: 'Rolon 428H Heavy Duty Chain Kit (132L)', shortDescription: 'OEM replacement drive chain and sprocket set for 150-200cc bikes.', brandId: 'rolon', brandName: 'Rolon', categoryId: 'chain-sprocket', categoryName: 'Chain and Sprocket', image: IMG.chain, price: 1480, originalPrice: 1750, stock: 44, isOEM: true, rating: 4.5, reviewCount: 0, warrantyMonths: 6, bikeBrandId: 'bajaj', bikeBrandName: 'Bajaj', bikeModelId: 'bajaj-pulsar-ns200', bikeModelName: 'Pulsar NS200', year: 2024, variant: 'LED USD Fork', specs: { Pitch: '428H', 'Rear Teeth': '39T' } },
  { name: 'Motul RBF 600 Dot 4 Racing Brake Fluid (500ml)', shortDescription: 'High boiling point 312°C synthetic racing brake fluid.', brandId: 'motul', brandName: 'Motul', categoryId: 'lubricants', categoryName: 'Lubricants', image: IMG.brake, price: 980, originalPrice: 1150, stock: 38, isOEM: false, rating: 4.9, reviewCount: 0, warrantyMonths: 0, bikeBrandId: 'kawasaki', bikeBrandName: 'Kawasaki', bikeModelId: 'kawasaki-ninja-300', bikeModelName: 'Ninja 300', year: 2024, variant: 'Lime Green KRT', specs: { 'Dry Boiling': '312°C', Standard: 'DOT 4' } },
  { name: 'SKF 6202-2RSH Sealed Wheel Bearing (Pair)', shortDescription: 'Double-lip rubber sealed deep groove ball bearings.', brandId: 'skf', brandName: 'SKF', categoryId: 'bearings', categoryName: 'Bearings', image: IMG.clutch, price: 420, originalPrice: 520, stock: 85, isOEM: true, rating: 4.8, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'honda', bikeBrandName: 'Honda', bikeModelId: 'honda-cb350', bikeModelName: 'Hness CB350', year: 2024, variant: 'DLX Pro Chrome', specs: { Bore: '15mm', OD: '35mm', Seal: '2RSH' } },
  { name: 'NGK Laser Iridium Spark Plug (LMAR8A-9)', shortDescription: 'Twin-spark OEM grade iridium plug for modern BS6 engines.', brandId: 'ngk', brandName: 'NGK Spark Plugs', categoryId: 'electrical-parts', categoryName: 'Electrical Parts', image: IMG.electrical, price: 950, originalPrice: 1100, stock: 47, isOEM: true, rating: 4.8, reviewCount: 0, warrantyMonths: 12, bikeBrandId: 'hero', bikeBrandName: 'Hero', bikeModelId: 'hero-xpulse-200', bikeModelName: 'XPulse 200 4V', year: 2024, variant: 'Pro Rally Edition', specs: { Thread: '10mm', Electrode: 'Laser Iridium' } },
]

const ALL_SEEDS: RawProductSeed[] = [...SEEDS]
for (let i = 0; i < 40; i++) {
  const tpl = EXTRA_TEMPLATES[i % EXTRA_TEMPLATES.length]
  const num = 13 + i
  ALL_SEEDS.push({
    ...tpl,
    id: `prod-${num}`,
    sku: `MP-${tpl.brandId.slice(0, 3).toUpperCase()}-${String(num).padStart(3, '0')}`,
    name: i >= 10 ? `${tpl.name} (Series ${Math.floor(i / 10) + 1})` : tpl.name,
    price: tpl.price + (i % 4) * 150,
    originalPrice: tpl.originalPrice + (i % 4) * 180,
    stock: ((i * 7) % 45) + 3,
    isNew: i % 5 === 0,
    isFeatured: i % 4 === 0,
    isBestSeller: i % 3 === 0,
  })
}

export const SEED_PRODUCTS: Product[] = ALL_SEEDS.map((s, idx) => ({
  id: s.id,
  sku: s.sku,
  name: s.name,
  description: `${s.shortDescription} Engineered to meet or exceed OEM tolerances for ${s.bikeBrandName} ${s.bikeModelName}. Tested for Indian road and climate conditions.`,
  shortDescription: s.shortDescription,
  brandId: s.brandId,
  brandName: s.brandName,
  categoryId: s.categoryId,
  categoryName: s.categoryName,
  images: [s.image, IMG.engine, IMG.brake],
  price: s.price,
  originalPrice: s.originalPrice,
  discount: Math.round(((s.originalPrice - s.price) / s.originalPrice) * 100),
  stock: s.stock,
  isOEM: s.isOEM,
  oemPartNumber: s.oemPartNumber,
  specifications: s.specs,
  compatibleBikes: [
    {
      brandId: s.bikeBrandId,
      brandName: s.bikeBrandName,
      modelId: s.bikeModelId,
      modelName: s.bikeModelName,
      year: s.year,
      variant: s.variant,
      compatibility: 'confirmed',
    },
  ],
  tags: [s.categoryName, s.brandName, s.isOEM ? 'OEM' : 'Performance', s.bikeBrandName],
  rating: s.rating,
  reviewCount: s.reviewCount,
  isNew: Boolean(s.isNew),
  isFeatured: Boolean(s.isFeatured),
  isBestSeller: Boolean(s.isBestSeller),
  warrantyMonths: s.warrantyMonths,
  createdAt: new Date(2026, 0, (idx % 28) + 1),
  updatedAt: new Date(2026, 1, (idx % 28) + 1),
}))

export const SEED_COUPONS: Coupon[] = [
  { id: 'cpn-1', code: 'RIDE10', description: '10% off on orders above ₹1,499', type: 'percentage', value: 10, minOrderAmount: 1499, maxDiscount: 500, validFrom: new Date('2026-01-01'), validUntil: new Date('2027-12-31'), usageLimit: 1000, usedCount: 0, isActive: true },
  { id: 'cpn-2', code: 'MOTO250', description: 'Flat ₹250 off on orders above ₹2,499', type: 'fixed', value: 250, minOrderAmount: 2499, validFrom: new Date('2026-01-01'), validUntil: new Date('2027-12-31'), usageLimit: 500, usedCount: 0, isActive: true },
  { id: 'cpn-3', code: 'TRACK15', description: '15% off on orders above ₹4,999', type: 'percentage', value: 15, minOrderAmount: 4999, maxDiscount: 2000, validFrom: new Date('2026-01-01'), validUntil: new Date('2027-12-31'), usageLimit: 200, usedCount: 0, isActive: true },
]

export const SEED_WAREHOUSES = [
  { id: 'wh-blr', name: 'Bengaluru Central Hub', code: 'BLR-01', city: 'Bengaluru', state: 'Karnataka', capacityPercent: 78, totalSkus: 58, manager: 'Operations Lead' },
  { id: 'wh-pun', name: 'Pune West Distribution', code: 'PUN-02', city: 'Pune', state: 'Maharashtra', capacityPercent: 64, totalSkus: 58, manager: 'Operations Lead' },
  { id: 'wh-del', name: 'Delhi NCR North Hub', code: 'DEL-03', city: 'Gurugram', state: 'Haryana', capacityPercent: 82, totalSkus: 58, manager: 'Operations Lead' },
  { id: 'wh-chn', name: 'Chennai South Port Hub', code: 'CHN-04', city: 'Chennai', state: 'Tamil Nadu', capacityPercent: 55, totalSkus: 58, manager: 'Operations Lead' },
]

export const SEED_SUPPLIERS = [
  { id: 'sup-01', name: 'Brembo Authorized Supply', contactPerson: 'Trade Desk', email: 'trade@motoparts.in', phone: '+91 22 4001 1122', city: 'Pune', categories: ['Brake Parts'], leadTimeDays: 3, rating: 4.9, status: 'active' },
  { id: 'sup-02', name: 'Motul Regional Distribution', contactPerson: 'Trade Desk', email: 'lubricants@motoparts.in', phone: '+91 22 4002 2233', city: 'Mumbai', categories: ['Lubricants'], leadTimeDays: 2, rating: 4.8, status: 'active' },
  { id: 'sup-03', name: 'LGB Rolon OEM Division', contactPerson: 'Trade Desk', email: 'drivetrain@motoparts.in', phone: '+91 422 254 8899', city: 'Coimbatore', categories: ['Chain and Sprocket'], leadTimeDays: 4, rating: 4.7, status: 'active' },
  { id: 'sup-04', name: 'NGK Ignition Supply', contactPerson: 'Trade Desk', email: 'ignition@motoparts.in', phone: '+91 124 411 9000', city: 'Gurugram', categories: ['Electrical Parts'], leadTimeDays: 3, rating: 4.9, status: 'active' },
  { id: 'sup-05', name: 'Royal Enfield OEM Parts Hub', contactPerson: 'Trade Desk', email: 're-oem@motoparts.in', phone: '+91 44 4223 7700', city: 'Chennai', categories: ['Engine Parts', 'Body Parts'], leadTimeDays: 5, rating: 4.8, status: 'active' },
]

export const SEED_BANNERS = [
  { id: 'ban-1', title: 'Hero: Your Bike. Your Parts.', placement: 'Homepage Hero', status: 'Active' },
  { id: 'ban-2', title: 'Interactive Parts Explorer', placement: 'Mid-Page Strip', status: 'Active' },
  { id: 'ban-3', title: 'Track Day Brake Deals', placement: 'Offers Page', status: 'Active' },
]

export const SEED_CMS_PAGES = [
  { id: 'pg-1', title: 'About MOTOPARTS', slug: '/about', updated: '2026-12-18' },
  { id: 'pg-2', title: 'Shipping & Returns Policy', slug: '/support', updated: '2026-12-18' },
  { id: 'pg-3', title: 'Contact Us', slug: '/contact', updated: '2026-12-18' },
]

export const SEED_ROLES = [
  { id: 'role-1', name: 'Super Admin', users: 1, permissions: 'Full Access' },
  { id: 'role-2', name: 'Catalog Manager', users: 0, permissions: 'Products, Categories, Fitment' },
  { id: 'role-3', name: 'Warehouse Ops', users: 0, permissions: 'Inventory, Shipping, Returns' },
]
