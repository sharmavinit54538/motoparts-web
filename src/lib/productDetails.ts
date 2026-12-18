import { Product } from '@/types'

export interface ProductDetailProfile {
  overview: {
    whatItIs: string
    function: string
    whyImportant: string
    symptoms: string[]
    limitations: string
  }
  installation: {
    difficulty: 'Easy (DIY)' | 'Moderate' | 'Professional Mechanic Recommended'
    mechanicRequired: boolean
    estimatedTime: string
    tools: string[]
    precautions: string[]
  }
  packageContents: {
    included: string[]
    soldSeparately: string[]
  }
  warrantyPolicy: {
    duration: string
    coverage: string
    exclusions: string
    returnWindow: string
  }
  faqs: Array<{ q: string; a: string }>
}

export function getProductDetailProfile(product: Product): ProductDetailProfile {
  const isSafetyCritical = ['brake-parts', 'suspension', 'tyres-wheels', 'bearings'].includes(
    product.categoryId
  )
  const isLubricant = product.categoryId === 'lubricants'

  return {
    overview: {
      whatItIs: `${product.name} manufactured by ${product.brandName} (${
        product.isOEM ? 'Genuine OEM' : 'Aftermarket Performance'
      } grade).`,
      function: product.shortDescription,
      whyImportant: isSafetyCritical
        ? 'Directly impacts riding safety, braking/handling stability, and rider control under load.'
        : 'Maintains optimal engine efficiency, component longevity, and factory-spec reliability.',
      symptoms: isSafetyCritical
        ? [
            'Reduced stopping power or spongy feel',
            'Unusual squealing, grinding, or vibration',
            'Visible wear beyond manufacturer service limit',
          ]
        : [
            'Drop in throttle response or fuel efficiency',
            'Unusual mechanical noise or rough operation',
            'Scheduled service interval reached',
          ],
      limitations:
        'Verify exact model year and variant compatibility before installation. Use only as specified for two-wheeler applications.',
    },
    installation: {
      difficulty: isSafetyCritical
        ? 'Professional Mechanic Recommended'
        : isLubricant
        ? 'Easy (DIY)'
        : 'Moderate',
      mechanicRequired: isSafetyCritical,
      estimatedTime: isLubricant ? '15–20 mins' : isSafetyCritical ? '45–60 mins' : '30–45 mins',
      tools: isLubricant
        ? ['Drain pan', 'Funnel', 'Socket wrench']
        : ['Metric socket & spanner set', 'Torque wrench (use OEM service manual values)'],
      precautions: [
        'Ensure motorcycle is on a stable center/paddock stand and engine is cool.',
        ...(isSafetyCritical
          ? ['Safety-critical component: torque fasteners to OEM service manual specifications and test at low speed first.']
          : ['Inspect surrounding seals and gaskets during replacement.']),
      ],
    },
    packageContents: {
      included: [
        `1 × ${product.name}`,
        product.isOEM ? 'Manufacturer OEM packaging with part label' : 'Brand retail packaging',
      ],
      soldSeparately: isLubricant
        ? ['Drain plug crush washer', 'Oil filter (if applicable)']
        : ['Installation hardware / fasteners (unless specified)', 'Workshop consumables'],
    },
    warrantyPolicy: {
      duration: product.warrantyMonths > 0 ? `${product.warrantyMonths} Months` : 'No Manufacturer Warranty (Consumable)',
      coverage:
        product.warrantyMonths > 0
          ? 'Covers manufacturing defects under normal riding conditions.'
          : 'Consumable item; covered against transit damage or incorrect delivery.',
      exclusions: 'Does not cover improper installation, racing/track abuse, or normal wear and tear.',
      returnWindow: isLubricant
        ? '7-day return only if seal is unopened and packaging is intact.'
        : '10-day easy return/replacement for unused items in original packaging.',
    },
    faqs: [
      {
        q: 'Is this an original OEM or aftermarket product?',
        a: product.isOEM
          ? `This is a Genuine OEM part from ${product.brandName}${product.oemPartNumber ? ` (OEM #: ${product.oemPartNumber})` : ''}.`
          : `This is an Aftermarket Performance component manufactured by ${product.brandName}.`,
      },
      {
        q: 'Does installation require a professional mechanic?',
        a: isSafetyCritical
          ? 'Yes, because this is a safety-critical component, professional installation is strongly recommended.'
          : 'Can be installed by an experienced DIY rider or any certified two-wheeler workshop.',
      },
      {
        q: 'What is included in the box?',
        a: `1 × ${product.name} in ${product.isOEM ? 'OEM' : 'manufacturer'} packaging. Additional hardware is sold separately unless listed.`,
      },
      {
        q: 'Can I return this part if it does not fit?',
        a: isLubricant
          ? 'Consumables are returnable within 7 days only if unopened.'
          : 'Yes, unused parts in original undamaged packaging can be returned within 10 days.',
      },
    ],
  }
}
