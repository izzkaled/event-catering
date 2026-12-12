/**
 * Seed Deem Catering menu items as hospitality services + package links.
 * Usage: node --env-file=.env.local scripts/seed-deem-services.mjs
 */
import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL missing')
  process.exit(1)
}
const sql = neon(url)

const DEEM = 'f735c3fe-8eb9-48c7-8055-db610845c1a6'

/** @type {Array<{slug:string, ar:string, en:string, descAr:string, descEn:string, sort:number}>} */
const services = [
  // —— Shared drinks ——
  ['deem-water', 'ماء', 'Water', 'مياه ضمن بوفيه ديم', 'Water included in Deem buffet', 1],
  ['deem-instant-juice', 'عصير فوري', 'Instant juice', 'عصير فوري', 'Instant juice', 2],
  ['deem-tea-arabic-coffee-dates', 'شاي وقهوة عربية مع تمر', 'Tea & Arabic coffee with dates', 'شاي وقهوة عربية مع تمر', 'Tea and Arabic coffee served with dates', 3],
  ['deem-fresh-watermelon-juice', 'عصير بطيخ طازج', 'Fresh watermelon juice', 'عصير بطيخ طازج', 'Fresh watermelon juice', 4],
  ['deem-fresh-orange-juice', 'عصير برتقال طازج', 'Fresh orange juice', 'عصير برتقال طازج', 'Fresh orange juice', 5],
  ['deem-mix-fruit-cocktail-juice', 'عصير كوكتيل فواكه مشكل', 'Mix fruit cocktail juice', 'عصير كوكتيل فواكه مشكل', 'Mixed fruit cocktail juice', 6],

  // —— Shared snacks / starters ——
  ['deem-assorted-cookies', 'كوكيز مشكل', 'Assorted cookies', 'تشكيلة كوكيز', 'Assorted cookies', 10],
  ['deem-hummus', 'حمص', 'Hummus', 'حمص', 'Hummus', 11],
  ['deem-moutabal', 'متبل', 'Moutabal', 'متبل باذنجان', 'Moutabal', 12],
  ['deem-assorted-condiment-dessert', 'متبلات وحلويات متنوعة', 'Assorted condiment & dessert', 'متبلات وحلويات متنوعة مع المقبلات', 'Assorted condiments and desserts with starters', 13],
  ['deem-assorted-bread-basket', 'سلة خبز متنوعة', 'Assorted bread basket', 'سلة خبز متنوعة', 'Assorted bread basket', 14],
  ['deem-white-rice-fried-onion', 'أرز أبيض مع بصل مقلي', 'White rice with fried onion', 'أرز أبيض مع بصل مقلي', 'White rice with fried onion', 15],
  ['deem-fresh-cut-fruits', 'فواكه طازجة مقطعة', 'Fresh cut fruits', 'فواكه طازجة مقطعة', 'Fresh cut fruits', 16],

  // —— Menu A snacks / starters / mains / desserts ——
  ['deem-chicken-tandoori-wrap', 'لفائف تندوري دجاج', 'Chicken Tandoori Wrap', 'لفائف دجاج تندوري', 'Chicken tandoori wrap', 20],
  ['deem-mini-beef-slider', 'سلايدر لحم صغير', 'Mini beef slider', 'سلايدر لحم مصغّر', 'Mini beef slider', 21],
  ['deem-mini-chicken-pizza', 'بيتزا دجاج صغيرة', 'Mini Chicken Pizza', 'بيتزا دجاج مصغّرة', 'Mini chicken pizza', 22],
  ['deem-fattoush-caesar', 'فتوش / سلطة سيزر', 'Fattoush / Caesar salad', 'فتوش أو سلطة سيزر', 'Fattoush or Caesar salad', 23],
  ['deem-chicken-biriyani', 'برياني دجاج', 'Chicken Biriyani', 'برياني دجاج', 'Chicken biriyani', 24],
  ['deem-crumb-fried-fish-tartar', 'سمك مقلي بفتات الخبز مع صوص تارتار', 'Crumb Fried Fish with Tartar Sauce', 'سمك مقرمش مع صوص تارتار', 'Crumb fried fish with tartar sauce', 25],
  ['deem-veg-masala-okra-saluna', 'مسالا خضار / صالونة بامية', 'Vegetable masala / Okra saluna', 'مسالا خضار أو صالونة بامية', 'Vegetable masala or okra saluna', 26],
  ['deem-mini-french-pastries', 'معجنات فرنسية مصغّرة', 'Mini French Pastries', 'معجنات فرنسية مصغّرة', 'Mini French pastries', 27],
  ['deem-omani-date-cake', 'كعكة تمر عُمانية', 'Omani date cake', 'كعكة تمر عُمانية', 'Omani date cake', 28],

  // —— Menu B ——
  ['deem-mini-chicken-shawarma', 'شاورما دجاج مصغّرة', 'Mini chicken shawarma', 'شاورما دجاج مصغّرة', 'Mini chicken shawarma', 30],
  ['deem-bbq-beef-ciabatta', 'شياباتا لحم باربيكيو', 'BBQ Beef Ciabatta', 'شياباتا لحم باربيكيو', 'BBQ beef ciabatta', 31],
  ['deem-cheese-spring-roll', 'سبرينغ رول جبن', 'Cheese spring roll', 'سبرينغ رول بالجبن', 'Cheese spring roll', 32],
  ['deem-arabic-roca-mushroom-salad', 'سلطة عربية / روكا بالمشروم', 'Arabic salad / Roca Mushroom Salad', 'سلطة عربية أو روكا بالمشروم', 'Arabic salad or roca mushroom salad', 33],
  ['deem-lamb-kabuli', 'كابولي لحم', 'Lamb Kabuli', 'كابولي لحم', 'Lamb kabuli', 34],
  ['deem-baked-cheese-macaroni', 'مكرونة بالجبن مخبوزة', 'Baked cheese macaroni', 'مكرونة جبن مخبوزة', 'Baked cheese macaroni', 35],
  ['deem-tandoori-chicken-chutney', 'دجاج تندوري مع تشاتني أخضر', 'Tandoori chicken with green chutney', 'دجاج تندوري مع تشاتني أخضر', 'Tandoori chicken with green chutney', 36],
  ['deem-veg-salona-roasted-potato', 'صالونة خضار / بطاطس مشوية', 'Vegetable salona / Roasted Potato', 'صالونة خضار أو بطاطس مشوية', 'Vegetable salona or roasted potato', 37],
  ['deem-mini-cake-slice', 'شريحة كيك مصغّرة', 'Mini cake slice', 'شريحة كيك مصغّرة', 'Mini cake slice', 38],
  ['deem-basbousa', 'بسبوسة', 'Basbousa', 'بسبوسة', 'Basbousa', 39],

  // —— Menu C ——
  ['deem-falafel-sandwich', 'ساندويش فلافل', 'Falafel sandwich', 'ساندويش فلافل', 'Falafel sandwich', 40],
  ['deem-egg-cheese-brioche', 'ساندويش بيض وجبن بريوش', 'Egg & cheese Brioche Sandwich', 'ساندويش بيض وجبن على بريوش', 'Egg and cheese brioche sandwich', 41],
  ['deem-mini-chicken-puff', 'بف دجاج مصغّر', 'Mini chicken puff', 'بف دجاج مصغّر', 'Mini chicken puff', 42],
  ['deem-greek-mix-lettuce', 'سلطة يونانية / خس مشكل', 'Greek salad / mix lettuce salad', 'سلطة يونانية أو خس مشكل', 'Greek salad or mixed lettuce salad', 43],
  ['deem-chicken-spring-roll', 'سبرينغ رول دجاج', 'Chicken spring roll', 'سبرينغ رول دجاج', 'Chicken spring roll', 44],
  ['deem-fish-sayadieh-arabic-rice', 'صيادية سمك مع أرز عربي', 'Fish sayadieh with Arabic rice', 'صيادية سمك مع أرز عربي', 'Fish sayadieh with Arabic rice', 45],
  ['deem-chicken-kofta', 'كفتة دجاج', 'Chicken Kofta', 'كفتة دجاج', 'Chicken kofta', 46],
  ['deem-veg-kadai-spaghetti-napolitana', 'خضار كاداي / سباغيتي نابوليتانا', 'Vegetable Kadai / Spaghetti Napolitana', 'خضار كاداي أو سباغيتي نابوليتانا', 'Vegetable kadai or spaghetti napolitana', 47],
  ['deem-saffron-cake-slice', 'شريحة كيك زعفران', 'Saffron cake slice', 'شريحة كيك بالزعفران', 'Saffron cake slice', 48],
  ['deem-cheese-kunafa', 'كنافة بالجبن', 'Cheese kunafa', 'كنافة بالجبن', 'Cheese kunafa', 49],

  // —— Menu D ——
  ['deem-roasted-chicken-sandwich', 'ساندويش دجاج مشوي', 'Roasted chicken Sandwich', 'ساندويش دجاج مشوي', 'Roasted chicken sandwich', 50],
  ['deem-beef-burritos', 'بوريتو لحم', 'Beef burritos', 'بوريتو لحم', 'Beef burritos', 51],
  ['deem-cheese-fatayer', 'فتائر جبن', 'Cheese fatayer', 'فتائر جبن', 'Cheese fatayer', 52],
  ['deem-banana-cake-slice', 'شريحة كيك موز', 'Banana cake slice', 'شريحة كيك موز', 'Banana cake slice', 53],
  ['deem-vegetable-cutlet', 'كستليتة خضار', 'Vegetable cutlet', 'كستليتة خضار', 'Vegetable cutlet', 54],
  ['deem-spinach-rice', 'أرز سبانخ', 'Spinach rice', 'أرز بالسبانخ', 'Spinach rice', 55],
  ['deem-baked-fish-fillet', 'فيليه سمك مخبوز', 'Baked Fish Fillet', 'فيليه سمك مخبوز', 'Baked fish fillet', 56],
  ['deem-grilled-veg-okra-saluna', 'خضار مشوي / صالونة بامية', 'Grilled vegetable / okra saluna', 'خضار مشوي أو صالونة بامية', 'Grilled vegetables or okra saluna', 57],
  ['deem-fruit-tart', 'تارت فواكه', 'Fruit tart', 'تارت فواكه', 'Fruit tart', 58],
  ['deem-red-velvet-cake-slice', 'شريحة ريد فلفيت', 'Red velvet cake slice', 'شريحة كيك ريد فلفيت', 'Red velvet cake slice', 59],
  ['deem-umm-ali', 'أم علي', 'Umm Ali', 'أم علي', 'Umm Ali', 60],

  // —— Menu E ——
  ['deem-egg-cheese-finger-sandwich', 'ساندويش أصابع بيض وجبن', 'Egg & cheese finger sandwich', 'ساندويش أصابع بيض وجبن', 'Egg and cheese finger sandwich', 70],
  ['deem-chicken-caesar-wrap', 'لفائف سيزر دجاج', 'Chicken Caesar wrap', 'لفائف سيزر دجاج', 'Chicken Caesar wrap', 71],
  ['deem-chicken-puff', 'بف دجاج', 'Chicken puff', 'بف دجاج', 'Chicken puff', 72],
  ['deem-chocolate-muffin', 'مافن شوكولاتة', 'Chocolate muffin', 'مافن شوكولاتة', 'Chocolate muffin', 73],
  ['deem-garden-creamy-potato-salad', 'سلطة حدائق خضراء / سلطة بطاطس كريمية', 'Mix garden green / creamy potato salad', 'سلطة خضراء أو سلطة بطاطس كريمية', 'Garden greens or creamy potato salad', 74],
  ['deem-kachori', 'كاتشوري', 'Kachori', 'كاتشوري', 'Kachori', 75],
  ['deem-beef-ouzi-rice', 'لحم مع أرز أوزي', 'Beef with ouzi rice', 'لحم مع أرز أوزي', 'Beef with ouzi rice', 76],
  ['deem-grilled-chicken-mushroom', 'دجاج مشوي بصلصة المشروم', 'Grilled chicken with mushroom sauce', 'دجاج مشوي بصلصة المشروم', 'Grilled chicken with mushroom sauce', 77],
  ['deem-vegetable-masala', 'مسالا خضار', 'Vegetable masala', 'مسالا خضار', 'Vegetable masala', 78],
  ['deem-pasta-cream-paprika-potato', 'باستا كريمة / بطاطس بابريكا', 'Pasta cream sauce / paprika potato', 'باستا بصلصة كريمة أو بطاطس بابريكا', 'Pasta cream sauce or paprika potato', 79],
  ['deem-fruit-pavlova', 'بافلوا فواكه', 'Fruit pavlova', 'بافلوا فواكه', 'Fruit pavlova', 80],
  ['deem-chocolate-cake-slice', 'شريحة كيك شوكولاتة', 'Chocolate cake slice', 'شريحة كيك شوكولاتة', 'Chocolate cake slice', 81],
  ['deem-mahalabiya', 'مهلبية', 'Mahalabiya', 'مهلبية', 'Mahalabiya', 82],

  // —— Gold (from event photos / Gold proposal title) ——
  ['deem-gold-canapes-platter', 'صينية مقبلات ذهبية', 'Gold canapés platter', 'مقبلات راقية متعددة الطبقات من عرض ديم الذهبي', 'Elegant multi-tier canapés from Deem Gold presentation', 90],
  ['deem-gold-deviled-eggs', 'بيض محشي مزيّن', 'Garnished deviled eggs', 'بيض محشي مزيّن برمان وأعشاب', 'Deviled eggs with pomegranate and herbs', 91],
  ['deem-gold-sushi-bites', 'قطع سوشي في أكواب', 'Sushi cup bites', 'قطع سوشي مصغّرة في أكواب تقديم', 'Mini sushi servings in cups', 92],
  ['deem-gold-skewers', 'أسياخ طماطم وجبن وزيتون', 'Tomato cheese olive skewers', 'أسياخ كرز طماطم وجبن وزيتون', 'Cherry tomato, cheese and olive skewers', 93],
  ['deem-gold-fresh-juices', 'عصائر طازجة للمناسبة', 'Occasion fresh juices', 'عصائر طازجة ملونة لضيافة المناسبة', 'Colorful fresh juices for occasion service', 94],
  ['deem-gold-sparkling-flutes', 'مشروب فوار في كؤوس طويلة', 'Sparkling drink flutes', 'تقديم مشروب فوار أنيق في كؤوس طويلة', 'Elegant sparkling service in tall flutes', 95],
  ['deem-gold-dessert-glasses', 'حلويات وكوكتيلات في أكواب', 'Dessert & parfait glasses', 'حلويات وكوكتيلات ملونة في أكواب تقديم', 'Dessert and parfait glasses', 96],
  ['deem-gold-floral-styling', 'تنسيق زهور وديكور طاولة', 'Floral table styling', 'تنسيق زهور بيضاء وديكور طاولة راقٍ', 'White floral styling and elegant table decor', 97],
].map(([slug, ar, en, descAr, descEn, sort]) => ({
  slug,
  ar,
  en,
  descAr,
  descEn,
  sort,
}))

/** Package slug → included service slugs (document order) */
const packageMenus = {
  'deem-snack-lunch-a': [
    'deem-water',
    'deem-instant-juice',
    'deem-tea-arabic-coffee-dates',
    'deem-chicken-tandoori-wrap',
    'deem-mini-beef-slider',
    'deem-mini-chicken-pizza',
    'deem-assorted-cookies',
    'deem-hummus',
    'deem-fattoush-caesar',
    'deem-assorted-condiment-dessert',
    'deem-assorted-bread-basket',
    'deem-chicken-biriyani',
    'deem-white-rice-fried-onion',
    'deem-crumb-fried-fish-tartar',
    'deem-veg-masala-okra-saluna',
    'deem-fresh-cut-fruits',
    'deem-mini-french-pastries',
    'deem-omani-date-cake',
    'deem-fresh-watermelon-juice',
  ],
  'deem-snack-lunch-b': [
    'deem-water',
    'deem-instant-juice',
    'deem-tea-arabic-coffee-dates',
    'deem-mini-chicken-shawarma',
    'deem-bbq-beef-ciabatta',
    'deem-cheese-spring-roll',
    'deem-assorted-cookies',
    'deem-moutabal',
    'deem-arabic-roca-mushroom-salad',
    'deem-assorted-condiment-dessert',
    'deem-assorted-bread-basket',
    'deem-lamb-kabuli',
    'deem-baked-cheese-macaroni',
    'deem-tandoori-chicken-chutney',
    'deem-veg-salona-roasted-potato',
    'deem-fresh-cut-fruits',
    'deem-mini-cake-slice',
    'deem-basbousa',
    'deem-fresh-orange-juice',
  ],
  'deem-snack-lunch-c': [
    'deem-water',
    'deem-instant-juice',
    'deem-tea-arabic-coffee-dates',
    'deem-falafel-sandwich',
    'deem-egg-cheese-brioche',
    'deem-mini-chicken-puff',
    'deem-assorted-cookies',
    'deem-hummus',
    'deem-greek-mix-lettuce',
    'deem-assorted-condiment-dessert',
    'deem-assorted-bread-basket',
    'deem-chicken-spring-roll',
    'deem-fish-sayadieh-arabic-rice',
    'deem-white-rice-fried-onion',
    'deem-chicken-kofta',
    'deem-veg-kadai-spaghetti-napolitana',
    'deem-fresh-cut-fruits',
    'deem-saffron-cake-slice',
    'deem-cheese-kunafa',
    'deem-mix-fruit-cocktail-juice',
  ],
  'deem-snack-lunch-d': [
    'deem-water',
    'deem-instant-juice',
    'deem-tea-arabic-coffee-dates',
    'deem-roasted-chicken-sandwich',
    'deem-beef-burritos',
    'deem-cheese-fatayer',
    'deem-banana-cake-slice',
    'deem-moutabal',
    'deem-greek-mix-lettuce',
    'deem-assorted-condiment-dessert',
    'deem-assorted-bread-basket',
    'deem-vegetable-cutlet',
    'deem-spinach-rice',
    'deem-white-rice-fried-onion',
    'deem-baked-fish-fillet',
    'deem-grilled-veg-okra-saluna',
    'deem-fruit-tart',
    'deem-red-velvet-cake-slice',
    'deem-umm-ali',
    'deem-fresh-watermelon-juice',
  ],
  'deem-snack-lunch-e': [
    'deem-water',
    'deem-instant-juice',
    'deem-tea-arabic-coffee-dates',
    'deem-egg-cheese-finger-sandwich',
    'deem-chicken-caesar-wrap',
    'deem-chicken-puff',
    'deem-chocolate-muffin',
    'deem-hummus',
    'deem-garden-creamy-potato-salad',
    'deem-assorted-condiment-dessert',
    'deem-assorted-bread-basket',
    'deem-kachori',
    'deem-beef-ouzi-rice',
    'deem-grilled-chicken-mushroom',
    'deem-vegetable-masala',
    'deem-pasta-cream-paprika-potato',
    'deem-fruit-pavlova',
    'deem-chocolate-cake-slice',
    'deem-mahalabiya',
    'deem-fresh-watermelon-juice',
  ],
  'deem-catering-gold': [
    'deem-gold-canapes-platter',
    'deem-gold-deviled-eggs',
    'deem-gold-sushi-bites',
    'deem-gold-skewers',
    'deem-gold-fresh-juices',
    'deem-gold-sparkling-flutes',
    'deem-gold-dessert-glasses',
    'deem-gold-floral-styling',
    'deem-tea-arabic-coffee-dates',
    'deem-water',
  ],
}

async function main() {
  console.log(`Seeding ${services.length} Deem services…`)

  for (const s of services) {
    await sql`
      INSERT INTO hospitality_services (
        supplier_id, slug, name_ar, name_en,
        description_ar, description_en,
        category, pricing_model, price_omr,
        is_active, is_archived, sort_order, updated_at
      ) VALUES (
        ${DEEM}, ${s.slug}, ${s.ar}, ${s.en},
        ${s.descAr}, ${s.descEn},
        'food_beverage', 'fixed', 0,
        true, false, ${s.sort}, now()
      )
      ON CONFLICT (slug) DO UPDATE SET
        supplier_id = EXCLUDED.supplier_id,
        name_ar = EXCLUDED.name_ar,
        name_en = EXCLUDED.name_en,
        description_ar = EXCLUDED.description_ar,
        description_en = EXCLUDED.description_en,
        category = EXCLUDED.category,
        pricing_model = EXCLUDED.pricing_model,
        price_omr = EXCLUDED.price_omr,
        is_active = true,
        is_archived = false,
        sort_order = EXCLUDED.sort_order,
        updated_at = now()
    `
  }

  const rows = await sql`
    SELECT id, slug FROM hospitality_services
    WHERE supplier_id = ${DEEM} AND slug LIKE 'deem-%'
  `
  const idBySlug = Object.fromEntries(rows.map((r) => [r.slug, r.id]))

  const pkgs = await sql`
    SELECT id, slug FROM packages WHERE supplier_id = ${DEEM}
  `
  const pkgBySlug = Object.fromEntries(pkgs.map((p) => [p.slug, p.id]))

  for (const [pkgSlug, serviceSlugs] of Object.entries(packageMenus)) {
    const packageId = pkgBySlug[pkgSlug]
    if (!packageId) {
      console.warn('Missing package', pkgSlug)
      continue
    }

    await sql`DELETE FROM package_services WHERE package_id = ${packageId}`

    const featuresEn = []
    const featuresAr = []

    for (let i = 0; i < serviceSlugs.length; i++) {
      const svcSlug = serviceSlugs[i]
      const serviceId = idBySlug[svcSlug]
      if (!serviceId) {
        console.warn('Missing service', svcSlug)
        continue
      }
      const meta = services.find((s) => s.slug === svcSlug)
      if (meta) {
        featuresEn.push(meta.en)
        featuresAr.push(meta.ar)
      }

      await sql`
        INSERT INTO package_services (
          package_id, service_id, role, included, quantity, sort_order
        ) VALUES (
          ${packageId}, ${serviceId}, 'included', true, 1, ${i + 1}
        )
      `
    }

    await sql`
      UPDATE packages SET
        features_en = ${featuresEn},
        features_ar = ${featuresAr},
        updated_at = now()
      WHERE id = ${packageId}
    `

    console.log(`${pkgSlug}: ${serviceSlugs.length} services linked`)
  }

  const summary = await sql`
    SELECT p.slug,
      (SELECT count(*)::int FROM package_services ps WHERE ps.package_id = p.id) AS linked
    FROM packages p
    WHERE p.supplier_id = ${DEEM}
    ORDER BY p.sort_order
  `
  console.log('Done:', summary)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
