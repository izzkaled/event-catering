/**
 * Seed Aljawhara Hospitality supplier and menu packages.
 * Usage: node --env-file=.env.local scripts/seed-aljawhara.mjs
 */
import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL missing')
  process.exit(1)
}
const sql = neon(url)

const CORPORATE = '2a646d83-2b5d-4ba5-965a-53fc274e92e9'
const OPENINGS = '5ae98c0e-224b-43c7-b2b1-180f4565d5b3'

const services = [
  ['aljawhara-hot-drinks', 'مشروب ساخن', 'Hot drinks', 'مشروبات ساخنة ضمن باقة الجوهرة', 'Hot drinks included in the Aljawhara package', 'food_beverage', 1],
  ['aljawhara-cold-drinks', 'مشروب بارد', 'Cold drinks', 'مشروبات باردة ضمن باقة الجوهرة', 'Cold drinks included in the Aljawhara package', 'food_beverage', 2],
  ['aljawhara-savory', 'الموالح', 'Savory items', 'أصناف الموالح ضمن الباقة', 'Savory items included in the package', 'food_beverage', 3],
  ['aljawhara-sweets', 'أصناف الحلويات', 'Sweets', 'أصناف الحلويات ضمن الباقة', 'Sweets included in the package', 'food_beverage', 4],
  ['aljawhara-fruit-platter', 'صنف من الموالح', 'Fruit platter', 'صنف فواكه ضمن باقة البوفيه', 'Fruit platter included in the buffet package', 'food_beverage', 5],
  ['aljawhara-sweets-savory', 'أصناف من الحلويات / الموالح', 'Sweets and savories', 'تشكيلة حلويات وموالح', 'Assorted sweets and savory items', 'food_beverage', 6],
  ['aljawhara-hostess', 'مضيفة', 'Hostess', 'مضيفة بلبس موحد يناسب ألوان المناسبة', 'Hostess in a uniform matching the occasion colors', 'staff', 7],
]

function hospitalityFeatures(food, drinks, ladies) {
  return {
    ar: [
      `${food} مأكولات و${drinks} مشروبات`,
      `${ladies} مضيفات`,
      'مشروب ساخن',
      'مشروب بارد',
      'الموالح',
      'أصناف الحلويات',
    ],
    en: [
      `${food} food & ${drinks} drinks`,
      `${ladies} hostess${ladies === 1 ? '' : 'es'}`,
      'Hot drinks',
      'Cold drinks',
      'Savory items',
      'Sweets',
    ],
    services: ['aljawhara-hot-drinks', 'aljawhara-cold-drinks', 'aljawhara-savory', 'aljawhara-sweets', 'aljawhara-hostess'],
  }
}

const groups = [
  {
    key: 'a',
    cover: '/images/suppliers/aljawhara/package-a.jpg',
    guestsLabelAr: '20 إلى 30 شخص',
    guestsLabelEn: '20 to 30 guests',
    min: 20,
    max: 30,
    guests: 25,
    options: [
      { n: 1, food: 3, drinks: 3, ladies: 2, price: 129 },
      { n: 2, food: 4, drinks: 4, ladies: 3, price: 227 },
      { n: 3, food: 5, drinks: 5, ladies: 3, price: 237 },
      { n: 4, food: 6, drinks: 6, ladies: 3, price: 267 },
    ],
  },
  {
    key: 'b',
    cover: '/images/suppliers/aljawhara/package-b.jpg',
    guestsLabelAr: '50 إلى 60 شخص',
    guestsLabelEn: '50 to 60 guests',
    min: 50,
    max: 60,
    guests: 55,
    options: [
      { n: 1, food: 3, drinks: 3, ladies: 2, price: 163 },
      { n: 2, food: 4, drinks: 4, ladies: 2, price: 190 },
      { n: 3, food: 5, drinks: 5, ladies: 2, price: 210 },
      { n: 4, food: 6, drinks: 6, ladies: 3, price: 232 },
    ],
  },
  {
    key: 'c',
    cover: '/images/suppliers/aljawhara/package-c.jpg',
    guestsLabelAr: '70 إلى 80 شخص',
    guestsLabelEn: '70 to 80 guests',
    min: 70,
    max: 80,
    guests: 75,
    options: [
      { n: 1, food: 3, drinks: 3, ladies: 2, price: 177 },
      { n: 2, food: 4, drinks: 4, ladies: 2, price: 195 },
      { n: 3, food: 5, drinks: 5, ladies: 2, price: 215 },
      { n: 4, food: 6, drinks: 6, ladies: 3, price: 237 },
    ],
  },
  {
    key: 'e',
    cover: '/images/suppliers/aljawhara/package-e.jpg',
    guestsLabelAr: '150 شخص',
    guestsLabelEn: '150 guests',
    min: 150,
    max: 150,
    guests: 150,
    options: [
      { n: 1, food: 3, drinks: 3, ladies: 3, price: 197 },
      { n: 2, food: 4, drinks: 4, ladies: 3, price: 227 },
      { n: 3, food: 5, drinks: 5, ladies: 3, price: 237 },
      { n: 4, food: 6, drinks: 6, ladies: 3, price: 267 },
    ],
  },
  {
    key: 'f',
    cover: '/images/suppliers/aljawhara/package-f.jpg',
    guestsLabelAr: '200 شخص',
    guestsLabelEn: '200 guests',
    min: 200,
    max: 200,
    guests: 200,
    options: [
      { n: 1, food: 3, drinks: 3, ladies: 4, price: 245 },
      { n: 2, food: 4, drinks: 4, ladies: 4, price: 286 },
      { n: 3, food: 5, drinks: 5, ladies: 4, price: 291 },
      { n: 4, food: 6, drinks: 6, ladies: 4, price: 340 },
    ],
  },
]

const buffets = [
  {
    slug: 'aljawhara-buffet-1',
    name_ar: 'الجوهرة — الباقة الأولى لـ 100 شخص',
    name_en: 'Aljawhara Buffet 1 — 100 guests',
    price: 185,
    features_ar: ['2 مشروب ساخن', '1 مشروب بارد', '5 أصناف من الحلويات / الموالح', 'مضيفتان بلبس موحد يناسب ألوان المناسبة'],
    features_en: ['2 hot drinks', '1 cold drink', '5 sweets / savory items', 'Two hostesses in uniforms matching the occasion colors'],
    services: ['aljawhara-hot-drinks', 'aljawhara-cold-drinks', 'aljawhara-sweets-savory', 'aljawhara-hostess'],
    popular: false,
    recommended: false,
  },
  {
    slug: 'aljawhara-buffet-2',
    name_ar: 'الجوهرة — الباقة الثانية لـ 100 شخص',
    name_en: 'Aljawhara Buffet 2 — 100 guests',
    price: 220,
    features_ar: ['3 مشروبات ساخنة', '2 مشروب بارد', '5 أصناف من الحلويات', '1 صنف من الموالح', 'مضيفتان بلبس موحد يناسب ألوان المناسبة'],
    features_en: ['3 hot drinks', '2 cold drinks', '5 sweets', '1 savory item', 'Two hostesses in uniforms matching the occasion colors'],
    services: ['aljawhara-hot-drinks', 'aljawhara-cold-drinks', 'aljawhara-sweets', 'aljawhara-savory', 'aljawhara-hostess'],
    popular: true,
    recommended: true,
  },
  {
    slug: 'aljawhara-buffet-3',
    name_ar: 'الجوهرة — الباقة الثالثة لـ 100 شخص',
    name_en: 'Aljawhara Buffet 3 — 100 guests',
    price: 255,
    features_ar: ['4 مشروبات ساخنة', '3 مشروبات باردة', '2 صنف من الموالح', '5 أصناف من الحلويات', 'مضيفتان مع لبس موحد يناسب ألوان المناسبة'],
    features_en: ['4 hot drinks', '3 cold drinks', '2 savory items', '5 sweets', 'Two hostesses in uniforms matching the occasion colors'],
    services: ['aljawhara-hot-drinks', 'aljawhara-cold-drinks', 'aljawhara-savory', 'aljawhara-sweets', 'aljawhara-hostess'],
    popular: false,
    recommended: true,
  },
]

async function upsertPackage(supplierId, pkg) {
  const existing = await sql`SELECT id FROM packages WHERE slug = ${pkg.slug} LIMIT 1`
  const perGuest = (pkg.price / Math.max(pkg.guests, 1)).toFixed(2)
  if (existing[0]) {
    await sql`
      UPDATE packages SET
        section_id = ${pkg.section_id},
        supplier_id = ${supplierId},
        name_ar = ${pkg.name_ar},
        name_en = ${pkg.name_en},
        short_description_ar = ${pkg.short_ar},
        short_description_en = ${pkg.short_en},
        description_ar = ${pkg.desc_ar},
        description_en = ${pkg.desc_en},
        occasion_types = ${pkg.occasions},
        pricing_model = 'fixed',
        hours_per_visit = 4,
        visits_per_week = ${pkg.guests},
        visits_per_month = ${pkg.guests},
        min_guests = ${pkg.min},
        max_guests = ${pkg.max},
        per_guest_omr = ${perGuest},
        price_omr = ${pkg.price.toFixed(2)},
        cover_image = ${pkg.cover},
        gallery = ${pkg.gallery},
        features_ar = ${pkg.features_ar},
        features_en = ${pkg.features_en},
        status = 'published',
        is_active = true,
        is_popular = ${pkg.popular},
        is_featured = ${pkg.popular},
        is_recommended = ${pkg.recommended},
        is_new = true,
        is_best_value = ${pkg.bestValue},
        sort_order = ${pkg.sort},
        updated_at = now()
      WHERE id = ${existing[0].id}
    `
    return existing[0].id
  }

  const inserted = await sql`
    INSERT INTO packages (
      section_id, supplier_id, slug, name_ar, name_en,
      short_description_ar, short_description_en, description_ar, description_en,
      occasion_types, pricing_model, hours_per_visit, visits_per_week, visits_per_month,
      min_guests, max_guests, per_guest_omr, price_omr, cover_image, gallery,
      features_ar, features_en, status, is_active, is_popular, is_featured,
      is_recommended, is_new, is_best_value, sort_order, updated_at
    ) VALUES (
      ${pkg.section_id}, ${supplierId}, ${pkg.slug}, ${pkg.name_ar}, ${pkg.name_en},
      ${pkg.short_ar}, ${pkg.short_en}, ${pkg.desc_ar}, ${pkg.desc_en},
      ${pkg.occasions}, 'fixed', 4, ${pkg.guests}, ${pkg.guests},
      ${pkg.min}, ${pkg.max}, ${perGuest}, ${pkg.price.toFixed(2)}, ${pkg.cover}, ${pkg.gallery},
      ${pkg.features_ar}, ${pkg.features_en}, 'published', true, ${pkg.popular}, ${pkg.popular},
      ${pkg.recommended}, true, ${pkg.bestValue}, ${pkg.sort}, now()
    )
    RETURNING id
  `
  return inserted[0].id
}

async function linkServices(packageId, serviceSlugs, idBySlug) {
  await sql`DELETE FROM package_services WHERE package_id = ${packageId}`
  for (let i = 0; i < serviceSlugs.length; i++) {
    const serviceId = idBySlug[serviceSlugs[i]]
    if (!serviceId) continue
    await sql`
      INSERT INTO package_services (package_id, service_id, role, included, quantity, sort_order)
      VALUES (${packageId}, ${serviceId}, 'included', true, 1, ${i + 1})
    `
  }
}

async function main() {
  const supplierRows = await sql`
    INSERT INTO suppliers (
      slug, name_ar, name_en, description_ar, description_en,
      logo_url, contact_phone, is_active, sort_order, updated_at
    ) VALUES (
      'aljawhara',
      'ضيافة الجوهرة',
      'Aljawhara Hospitality',
      'ضيافة راقية للمناسبات. باقات حسب عدد الضيوف تشمل مأكولات ومشروبات ومضيفات، مع باقات بوفيه لـ 100 شخص.',
      'Refined occasion hospitality. Guest-count packages with food, drinks and hostesses, plus buffet packages for 100 guests.',
      '/images/suppliers/aljawhara/logo.jpg',
      '+96897015553',
      true,
      2,
      now()
    )
    ON CONFLICT (slug) DO UPDATE SET
      name_ar = EXCLUDED.name_ar,
      name_en = EXCLUDED.name_en,
      description_ar = EXCLUDED.description_ar,
      description_en = EXCLUDED.description_en,
      logo_url = EXCLUDED.logo_url,
      contact_phone = EXCLUDED.contact_phone,
      is_active = true,
      sort_order = 2,
      updated_at = now()
    RETURNING id
  `
  const supplierId = supplierRows[0].id

  for (const [slug, ar, en, descAr, descEn, category, sort] of services) {
    await sql`
      INSERT INTO hospitality_services (
        supplier_id, slug, name_ar, name_en, description_ar, description_en,
        category, pricing_model, price_omr, is_active, is_archived, sort_order, updated_at
      ) VALUES (
        ${supplierId}, ${slug}, ${ar}, ${en}, ${descAr}, ${descEn},
        ${category}, 'fixed', 0, true, false, ${sort}, now()
      )
      ON CONFLICT (slug) DO UPDATE SET
        supplier_id = EXCLUDED.supplier_id,
        name_ar = EXCLUDED.name_ar,
        name_en = EXCLUDED.name_en,
        description_ar = EXCLUDED.description_ar,
        description_en = EXCLUDED.description_en,
        category = EXCLUDED.category,
        is_active = true,
        is_archived = false,
        sort_order = EXCLUDED.sort_order,
        updated_at = now()
    `
  }

  const serviceRows = await sql`
    SELECT id, slug FROM hospitality_services WHERE supplier_id = ${supplierId}
  `
  const idBySlug = Object.fromEntries(serviceRows.map((r) => [r.slug, r.id]))

  let sort = 20
  for (const group of groups) {
    for (const option of group.options) {
      const features = hospitalityFeatures(option.food, option.drinks, option.ladies)
      const letter = group.key.toUpperCase()
      const packageId = await upsertPackage(supplierId, {
        slug: `aljawhara-${group.key}-${option.n}`,
        section_id: CORPORATE,
        name_ar: `الجوهرة ${letter}${option.n} — ${group.guestsLabelAr}`,
        name_en: `Aljawhara ${letter}${option.n} — ${group.guestsLabelEn}`,
        short_ar: `${option.food} مأكولات و${option.drinks} مشروبات مع ${option.ladies} مضيفات`,
        short_en: `${option.food} food & ${option.drinks} drinks with ${option.ladies} hostesses`,
        desc_ar: `باقة الضيافة ${letter} رقم ${option.n} من ضيافة الجوهرة لـ ${group.guestsLabelAr}. تشمل ${option.food} مأكولات و${option.drinks} مشروبات مع ${option.ladies} مضيفات: مشروب ساخن، مشروب بارد، الموالح، وأصناف الحلويات. السعر ${option.price} ر.ع.`,
        desc_en: `Aljawhara hospitality package ${letter}${option.n} for ${group.guestsLabelEn}. Includes ${option.food} food items and ${option.drinks} drinks with ${option.ladies} hostesses: hot drinks, cold drinks, savory items and sweets. Price ${option.price} OMR.`,
        occasions: ['corporate', 'meeting', 'private'],
        guests: group.guests,
        min: group.min,
        max: group.max,
        price: option.price,
        cover: '/images/brand/package-cover.webp',
        gallery: [group.cover, '/images/suppliers/aljawhara/buffet.jpg'],
        features_ar: features.ar,
        features_en: features.en,
        popular: group.key === 'a' && option.n === 1,
        recommended: option.n === 2,
        bestValue: option.n === 1,
        sort: sort++,
      })
      await linkServices(packageId, features.services, idBySlug)
      console.log(`aljawhara-${group.key}-${option.n}`)
    }
  }

  for (const buffet of buffets) {
    const packageId = await upsertPackage(supplierId, {
      slug: buffet.slug,
      section_id: OPENINGS,
      name_ar: buffet.name_ar,
      name_en: buffet.name_en,
      short_ar: `باقة بوفيه لـ 100 شخص بسعر ${buffet.price} ر.ع`,
      short_en: `Buffet package for 100 guests at ${buffet.price} OMR`,
      desc_ar: `${buffet.name_ar}. ${buffet.features_ar.join('، ')}. السعر ${buffet.price} ريال عماني.`,
      desc_en: `${buffet.name_en}. ${buffet.features_en.join(', ')}. Price ${buffet.price} OMR.`,
      occasions: ['private', 'celebration', 'events'],
      guests: 100,
      min: 100,
      max: 100,
      price: buffet.price,
      cover: '/images/brand/package-cover.webp',
      gallery: ['/images/suppliers/aljawhara/buffet.jpg', '/images/suppliers/aljawhara/package-a.jpg'],
      features_ar: buffet.features_ar,
      features_en: buffet.features_en,
      popular: buffet.popular,
      recommended: buffet.recommended,
      bestValue: buffet.slug === 'aljawhara-buffet-1',
      sort: sort++,
    })
    await linkServices(packageId, buffet.services, idBySlug)
    console.log(buffet.slug)
  }

  const summary = await sql`
    SELECT slug, price_omr, min_guests, max_guests
    FROM packages
    WHERE supplier_id = ${supplierId}
    ORDER BY sort_order
  `
  console.log('Seeded', summary.length, 'packages')
  console.log(summary)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
