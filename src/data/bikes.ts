import { BikeBrand } from '@/types'

export const BIKE_BRANDS: BikeBrand[] = [
  {
    id: 'royal-enfield',
    name: 'Royal Enfield',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=120&h=120&fit=crop',
    models: [
      {
        id: 're-classic-350',
        brandId: 'royal-enfield',
        name: 'Classic 350',
        image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&h=400&fit=crop',
        years: [
          { id: 're-c350-2024', modelId: 're-classic-350', year: 2024, variants: [{ id: 're-c350-24-std', yearId: 're-c350-2024', name: 'Halcyon Dual Channel', engine: '349cc J-Series', cc: 349 }, { id: 're-c350-24-sig', yearId: 're-c350-2024', name: 'Signals / Dark', engine: '349cc J-Series', cc: 349 }] },
          { id: 're-c350-2023', modelId: 're-classic-350', year: 2023, variants: [{ id: 're-c350-23-std', yearId: 're-c350-2023', name: 'Redditch Single Channel', engine: '349cc J-Series', cc: 349 }] },
          { id: 're-c350-2021', modelId: 're-classic-350', year: 2021, variants: [{ id: 're-c350-21-uce', yearId: 're-c350-2021', name: 'BS6 UCE', engine: '346cc UCE', cc: 346 }] },
        ],
      },
      {
        id: 're-himalayan-450',
        brandId: 'royal-enfield',
        name: 'Himalayan 450',
        image: 'https://images.unsplash.com/photo-1609630875171-b1321377aa65?w=600&h=400&fit=crop',
        years: [
          { id: 're-h450-2024', modelId: 're-himalayan-450', year: 2024, variants: [{ id: 're-h450-24-base', yearId: 're-h450-2024', name: 'Kaza Brown / Slate', engine: '452cc Sherpa', cc: 452 }, { id: 're-h450-24-kamet', yearId: 're-h450-2024', name: 'Kamet White Tubeless', engine: '452cc Sherpa', cc: 452 }] },
        ],
      },
      {
        id: 're-interceptor-650',
        brandId: 'royal-enfield',
        name: 'Interceptor 650',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&h=400&fit=crop',
        years: [
          { id: 're-int650-2024', modelId: 're-interceptor-650', year: 2024, variants: [{ id: 're-int650-24-std', yearId: 're-int650-2024', name: 'Alloy / Black Ray', engine: '648cc Parallel Twin', cc: 648 }] },
          { id: 're-int650-2022', modelId: 're-interceptor-650', year: 2022, variants: [{ id: 're-int650-22-std', yearId: 're-int650-2022', name: 'Spoke Wheel BS6', engine: '648cc Parallel Twin', cc: 648 }] },
        ],
      },
      {
        id: 're-hunter-350',
        brandId: 'royal-enfield',
        name: 'Hunter 350',
        image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&h=400&fit=crop',
        years: [
          { id: 're-hu350-2024', modelId: 're-hunter-350', year: 2024, variants: [{ id: 're-hu350-24-metro', yearId: 're-hu350-2024', name: 'Metro Dapper', engine: '349cc J-Series', cc: 349 }] },
        ],
      },
    ],
  },
  {
    id: 'ktm',
    name: 'KTM',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=120&h=120&fit=crop',
    models: [
      {
        id: 'ktm-duke-390',
        brandId: 'ktm',
        name: '390 Duke',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&h=400&fit=crop',
        years: [
          { id: 'ktm-d390-2024', modelId: 'ktm-duke-390', year: 2024, variants: [{ id: 'ktm-d390-24-gen3', yearId: 'ktm-d390-2024', name: 'Gen 3 LC4c', engine: '398.6cc Single', cc: 399 }] },
          { id: 'ktm-d390-2022', modelId: 'ktm-duke-390', year: 2022, variants: [{ id: 'ktm-d390-22-bs6', yearId: 'ktm-d390-2022', name: 'BS6 Quickshifter+', engine: '373.2cc Single', cc: 373 }] },
        ],
      },
      {
        id: 'ktm-rc-390',
        brandId: 'ktm',
        name: 'RC 390',
        image: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=600&h=400&fit=crop',
        years: [
          { id: 'ktm-rc390-2024', modelId: 'ktm-rc-390', year: 2024, variants: [{ id: 'ktm-rc390-24-gp', yearId: 'ktm-rc390-2024', name: 'GP Edition', engine: '373.2cc Single', cc: 373 }] },
        ],
      },
      {
        id: 'ktm-adv-390',
        brandId: 'ktm',
        name: '390 Adventure',
        image: 'https://images.unsplash.com/photo-1609630875171-b1321377aa65?w=600&h=400&fit=crop',
        years: [
          { id: 'ktm-a390-2024', modelId: 'ktm-adv-390', year: 2024, variants: [{ id: 'ktm-a390-24-sw', yearId: 'ktm-a390-2024', name: 'Spoke Wheel X', engine: '373.2cc Single', cc: 373 }] },
        ],
      },
    ],
  },
  {
    id: 'bajaj',
    name: 'Bajaj',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=120&h=120&fit=crop',
    models: [
      {
        id: 'bajaj-dominar-400',
        brandId: 'bajaj',
        name: 'Dominar 400',
        image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&h=400&fit=crop',
        years: [
          { id: 'baj-d400-2024', modelId: 'bajaj-dominar-400', year: 2024, variants: [{ id: 'baj-d400-24-ug', yearId: 'baj-d400-2024', name: 'UG Touring', engine: '373.3cc Triple Spark', cc: 373 }] },
        ],
      },
      {
        id: 'bajaj-pulsar-ns200',
        brandId: 'bajaj',
        name: 'Pulsar NS200',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&h=400&fit=crop',
        years: [
          { id: 'baj-ns200-2024', modelId: 'bajaj-pulsar-ns200', year: 2024, variants: [{ id: 'baj-ns200-24-usd', yearId: 'baj-ns200-2024', name: 'LED USD Fork', engine: '199.5cc DTS-i', cc: 200 }] },
        ],
      },
      {
        id: 'bajaj-pulsar-rs200',
        brandId: 'bajaj',
        name: 'Pulsar RS200',
        years: [
          { id: 'baj-rs200-2023', modelId: 'bajaj-pulsar-rs200', year: 2023, variants: [{ id: 'baj-rs200-23-abs', yearId: 'baj-rs200-2023', name: 'Dual Channel ABS', engine: '199.5cc FI', cc: 200 }] },
        ],
      },
    ],
  },
  {
    id: 'yamaha',
    name: 'Yamaha',
    logo: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=120&h=120&fit=crop',
    models: [
      {
        id: 'yamaha-r15-v4',
        brandId: 'yamaha',
        name: 'YZF R15 V4',
        image: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=600&h=400&fit=crop',
        years: [
          { id: 'yam-r15-2024', modelId: 'yamaha-r15-v4', year: 2024, variants: [{ id: 'yam-r15-24-m', yearId: 'yam-r15-2024', name: 'R15M Quickshifter', engine: '155cc VVA', cc: 155 }, { id: 'yam-r15-24-std', yearId: 'yam-r15-2024', name: 'Racing Blue', engine: '155cc VVA', cc: 155 }] },
        ],
      },
      {
        id: 'yamaha-mt15',
        brandId: 'yamaha',
        name: 'MT-15 V2',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&h=400&fit=crop',
        years: [
          { id: 'yam-mt15-2024', modelId: 'yamaha-mt15', year: 2024, variants: [{ id: 'yam-mt15-24-dlx', yearId: 'yam-mt15-2024', name: 'Deluxe Dual ABS', engine: '155cc VVA', cc: 155 }] },
        ],
      },
      {
        id: 'yamaha-fz-s',
        brandId: 'yamaha',
        name: 'FZ-S Fi V4',
        years: [
          { id: 'yam-fzs-2024', modelId: 'yamaha-fz-s', year: 2024, variants: [{ id: 'yam-fzs-24-dlx', yearId: 'yam-fzs-2024', name: 'TCS Deluxe', engine: '149cc SOHC', cc: 149 }] },
        ],
      },
    ],
  },
  {
    id: 'tvs',
    name: 'TVS',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=120&h=120&fit=crop',
    models: [
      {
        id: 'tvs-rr310',
        brandId: 'tvs',
        name: 'Apache RR 310',
        image: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=600&h=400&fit=crop',
        years: [
          { id: 'tvs-rr310-2024', modelId: 'tvs-rr310', year: 2024, variants: [{ id: 'tvs-rr310-24-bto', yearId: 'tvs-rr310-2024', name: 'BTO Dynamic Kit', engine: '312.2cc Reverse Inclined', cc: 312 }] },
        ],
      },
      {
        id: 'tvs-rtr-200',
        brandId: 'tvs',
        name: 'Apache RTR 200 4V',
        years: [
          { id: 'tvs-rtr200-2024', modelId: 'tvs-rtr-200', year: 2024, variants: [{ id: 'tvs-rtr200-24-abs', yearId: 'tvs-rtr200-2024', name: 'Dual Channel ABS', engine: '197.75cc Oil Cooled', cc: 198 }] },
        ],
      },
      {
        id: 'tvs-ronin',
        brandId: 'tvs',
        name: 'Ronin',
        years: [
          { id: 'tvs-ronin-2024', modelId: 'tvs-ronin', year: 2024, variants: [{ id: 'tvs-ronin-24-td', yearId: 'tvs-ronin-2024', name: 'TD Special Edition', engine: '225.9cc', cc: 226 }] },
        ],
      },
    ],
  },
  {
    id: 'honda',
    name: 'Honda',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=120&h=120&fit=crop',
    models: [
      {
        id: 'honda-cb350',
        brandId: 'honda',
        name: 'Hness CB350',
        image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&h=400&fit=crop',
        years: [
          { id: 'hon-cb350-2024', modelId: 'honda-cb350', year: 2024, variants: [{ id: 'hon-cb350-24-dlx', yearId: 'hon-cb350-2024', name: 'DLX Pro Chrome', engine: '348.36cc', cc: 348 }] },
        ],
      },
      {
        id: 'honda-cb300r',
        brandId: 'honda',
        name: 'CB300R',
        years: [
          { id: 'hon-cb300r-2024', modelId: 'honda-cb300r', year: 2024, variants: [{ id: 'hon-cb300r-24-std', yearId: 'hon-cb300r-2024', name: 'Neo Sports Cafe', engine: '286.01cc', cc: 286 }] },
        ],
      },
      {
        id: 'honda-hornet-2',
        brandId: 'honda',
        name: 'Hornet 2.0',
        years: [
          { id: 'hon-h2-2024', modelId: 'honda-hornet-2', year: 2024, variants: [{ id: 'hon-h2-24-std', yearId: 'hon-h2-2024', name: 'OBD2', engine: '184.4cc', cc: 184 }] },
        ],
      },
    ],
  },
  {
    id: 'hero',
    name: 'Hero',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=120&h=120&fit=crop',
    models: [
      {
        id: 'hero-xpulse-200',
        brandId: 'hero',
        name: 'XPulse 200 4V',
        image: 'https://images.unsplash.com/photo-1609630875171-b1321377aa65?w=600&h=400&fit=crop',
        years: [
          { id: 'her-xp200-2024', modelId: 'hero-xpulse-200', year: 2024, variants: [{ id: 'her-xp200-24-pro', yearId: 'her-xp200-2024', name: 'Pro Rally Edition', engine: '199.6cc 4V', cc: 200 }] },
        ],
      },
      {
        id: 'hero-karizma-xmr',
        brandId: 'hero',
        name: 'Karizma XMR',
        years: [
          { id: 'her-xmr-2024', modelId: 'hero-karizma-xmr', year: 2024, variants: [{ id: 'her-xmr-24-std', yearId: 'her-xmr-2024', name: 'DOHC Liquid Cooled', engine: '210cc', cc: 210 }] },
        ],
      },
    ],
  },
  {
    id: 'suzuki',
    name: 'Suzuki',
    logo: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=120&h=120&fit=crop',
    models: [
      {
        id: 'suzuki-vstrom-sx',
        brandId: 'suzuki',
        name: 'V-Strom SX',
        years: [
          { id: 'suz-vsx-2024', modelId: 'suzuki-vstrom-sx', year: 2024, variants: [{ id: 'suz-vsx-24-std', yearId: 'suz-vsx-2024', name: '250cc Adventure', engine: '249cc SOCS', cc: 249 }] },
        ],
      },
      {
        id: 'suzuki-gixxer-sf250',
        brandId: 'suzuki',
        name: 'Gixxer SF 250',
        years: [
          { id: 'suz-gsf250-2024', modelId: 'suzuki-gixxer-sf250', year: 2024, variants: [{ id: 'suz-gsf250-24-std', yearId: 'suz-gsf250-2024', name: 'MotoGP Edition', engine: '249cc SOCS', cc: 249 }] },
        ],
      },
    ],
  },
  {
    id: 'jawa',
    name: 'Jawa',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=120&h=120&fit=crop',
    models: [
      {
        id: 'jawa-42-bobber',
        brandId: 'jawa',
        name: '42 Bobber',
        years: [
          { id: 'jaw-42b-2024', modelId: 'jawa-42-bobber', year: 2024, variants: [{ id: 'jaw-42b-24-black', yearId: 'jaw-42b-2024', name: 'Black Mirror', engine: '334cc', cc: 334 }] },
        ],
      },
      {
        id: 'jawa-perak',
        brandId: 'jawa',
        name: 'Perak',
        years: [
          { id: 'jaw-perak-2024', modelId: 'jawa-perak', year: 2024, variants: [{ id: 'jaw-perak-24-std', yearId: 'jaw-perak-2024', name: 'Stealth Matte', engine: '334cc', cc: 334 }] },
        ],
      },
    ],
  },
  {
    id: 'yezdi',
    name: 'Yezdi',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=120&h=120&fit=crop',
    models: [
      {
        id: 'yezdi-adventure',
        brandId: 'yezdi',
        name: 'Adventure',
        years: [
          { id: 'yez-adv-2024', modelId: 'yezdi-adventure', year: 2024, variants: [{ id: 'yez-adv-24-std', yearId: 'yez-adv-2024', name: 'Tornado Black', engine: '334cc', cc: 334 }] },
        ],
      },
      {
        id: 'yezdi-scrambler',
        brandId: 'yezdi',
        name: 'Scrambler',
        years: [
          { id: 'yez-scr-2024', modelId: 'yezdi-scrambler', year: 2024, variants: [{ id: 'yez-scr-24-std', yearId: 'yez-scr-2024', name: 'Fire Orange', engine: '334cc', cc: 334 }] },
        ],
      },
    ],
  },
  {
    id: 'kawasaki',
    name: 'Kawasaki',
    logo: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?w=120&h=120&fit=crop',
    models: [
      {
        id: 'kawasaki-ninja-300',
        brandId: 'kawasaki',
        name: 'Ninja 300',
        years: [
          { id: 'kaw-n300-2024', modelId: 'kawasaki-ninja-300', year: 2024, variants: [{ id: 'kaw-n300-24-krt', yearId: 'kaw-n300-2024', name: 'Lime Green KRT', engine: '296cc Parallel Twin', cc: 296 }] },
        ],
      },
      {
        id: 'kawasaki-z900',
        brandId: 'kawasaki',
        name: 'Z900',
        years: [
          { id: 'kaw-z900-2024', modelId: 'kawasaki-z900', year: 2024, variants: [{ id: 'kaw-z900-24-std', yearId: 'kaw-z900-2024', name: 'Metallic Spark Black', engine: '948cc Inline-4', cc: 948 }] },
        ],
      },
    ],
  },
  {
    id: 'triumph',
    name: 'Triumph',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=120&h=120&fit=crop',
    models: [
      {
        id: 'triumph-speed-400',
        brandId: 'triumph',
        name: 'Speed 400',
        years: [
          { id: 'tri-s400-2024', modelId: 'triumph-speed-400', year: 2024, variants: [{ id: 'tri-s400-24-std', yearId: 'tri-s400-2024', name: 'Carnival Red', engine: '398.15cc TR-Series', cc: 398 }] },
        ],
      },
      {
        id: 'triumph-scrambler-400x',
        brandId: 'triumph',
        name: 'Scrambler 400 X',
        years: [
          { id: 'tri-sc400x-2024', modelId: 'triumph-scrambler-400x', year: 2024, variants: [{ id: 'tri-sc400x-24-std', yearId: 'tri-sc400x-2024', name: 'Matt Khaki Green', engine: '398.15cc TR-Series', cc: 398 }] },
        ],
      },
    ],
  },
  {
    id: 'bmw-motorrad',
    name: 'BMW Motorrad',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=120&h=120&fit=crop',
    models: [
      {
        id: 'bmw-g310r',
        brandId: 'bmw-motorrad',
        name: 'G 310 R',
        years: [
          { id: 'bmw-g310r-2024', modelId: 'bmw-g310r', year: 2024, variants: [{ id: 'bmw-g310r-24-sport', yearId: 'bmw-g310r-2024', name: 'Style Sport', engine: '313cc', cc: 313 }] },
        ],
      },
      {
        id: 'bmw-g310gs',
        brandId: 'bmw-motorrad',
        name: 'G 310 GS',
        years: [
          { id: 'bmw-g310gs-2024', modelId: 'bmw-g310gs', year: 2024, variants: [{ id: 'bmw-g310gs-24-rallye', yearId: 'bmw-g310gs-2024', name: 'Style Rallye', engine: '313cc', cc: 313 }] },
        ],
      },
    ],
  },
]
