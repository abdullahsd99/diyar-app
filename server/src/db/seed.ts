import { db } from './index.js';
import { newId } from '../lib/ids.js';

function unsplash(id: string, w = 600): string {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
}

const CATEGORIES = [
  {
    key: 'wood',
    name: 'أثاث خشبي',
    tag: 'WOOD',
    desc: 'تصميم وتنفيذ أثاث خشبي مخصّص بخامات مختارة.',
    imgId: '1616486338812-3dadae4b4ace',
    subs: [
      { name: 'كنب', desc: 'كنب مجالس وصالات بقياس وتصميم مخصّص', imgId: '1555041469-a586c61ea9bc' },
      { name: 'طاولات', desc: 'طاولات طعام وقهوة بخامات مختارة', imgId: '1533090481720-856c6e3c1fdc' },
      { name: 'كراسي', desc: 'كراسي طعام ومكاتب حسب الطلب', imgId: '1592078615290-033ee584e267' },
      { name: 'كونسولات', desc: 'كونسولات مداخل ووحدات تلفزيون', imgId: '1616486338812-3dadae4b4ace' },
      { name: 'أسرة', desc: 'أسرّة وقواعد بتنجيد فاخر', imgId: '1505693416388-ac5ce068fe85' },
      { name: 'دواليب', desc: 'دواليب وخزائن ملابس مدمجة', imgId: '1558997519-83ea9252edf8' },
    ],
  },
  {
    key: 'marble',
    name: 'رخام',
    tag: 'MARBLE',
    desc: 'توريد وتركيب الرخام الطبيعي والصناعي بدقّة.',
    imgId: '1541123437800-1bb1317badc2',
    subs: [
      { name: 'رخام الحمامات', desc: 'أسطح ومغاسل رخام للحمامات', imgId: '1600566752355-35792bedcfea' },
      { name: 'رخام المطابخ', desc: 'أسطح مطابخ رخام وكوارتز', imgId: '1541123437800-1bb1317badc2' },
      { name: 'طاولات رخام', desc: 'طاولات رخام بتصاميم مميّزة', imgId: '1600585152220-90363fe7e115' },
      { name: 'أرضيات رخام', desc: 'توريد وتركيب أرضيات رخام', imgId: '1600607687939-ce8a6c25118c' },
      { name: 'تكسيات داخلية', desc: 'تكسيات جدران رخام داخلية', imgId: '1631679706909-1844bbd07221' },
      { name: 'أعمال مخصّصة', desc: 'قطع رخام حسب الطلب', imgId: '1584622650111-993a426fbf0a' },
    ],
  },
  {
    key: 'metal',
    name: 'حديد',
    tag: 'METAL',
    desc: 'أعمال الحديد والمعادن والتصاميم الحديثة.',
    imgId: '1519567241046-7f570eee3ce6',
    subs: [
      { name: 'أبواب حديد', desc: 'أبواب حديد وليزر بتصاميم حديثة', imgId: '1487958449943-2429e8be8625' },
      { name: 'درابزين', desc: 'درابزين درج وشرفات', imgId: '1524230572899-a752b3835840' },
      { name: 'مظلات', desc: 'مظلات سيارات وحدائق', imgId: '1519567241046-7f570eee3ce6' },
      { name: 'فواصل', desc: 'فواصل وبارتيشن حديد', imgId: '1518005020951-eccb494ad742' },
      { name: 'جلسات خارجية', desc: 'جلسات وأثاث حديد خارجي', imgId: '1590674899484-d5640e854abe' },
      { name: 'أعمال مخصّصة', desc: 'تصنيع حديد حسب الطلب', imgId: '1504917595217-d4dc5ebe6122' },
    ],
  },
];

const SUPPLIERS: Record<string, { name: string; phone: string; rating: number; completed: number; avgResponse: number; complaint: number; commission: number }[]> = {
  wood: [
    { name: 'ورشة صُنّاع الديار', phone: '0550000001', rating: 4.8, completed: 214, avgResponse: 12, complaint: 0.4, commission: 15 },
    { name: 'مشغل الأثاث الملكي', phone: '0550000002', rating: 4.5, completed: 132, avgResponse: 25, complaint: 1.2, commission: 15 },
  ],
  marble: [
    { name: 'مؤسسة الرخام الملكي', phone: '0550000003', rating: 4.7, completed: 178, avgResponse: 18, complaint: 0.6, commission: 15 },
    { name: 'رخام الواحة', phone: '0550000004', rating: 4.3, completed: 96, avgResponse: 30, complaint: 1.8, commission: 15 },
  ],
  metal: [
    { name: 'ورشة المعادن الحديثة', phone: '0550000005', rating: 4.6, completed: 143, avgResponse: 20, complaint: 0.9, commission: 15 },
    { name: 'مصنع الحديد المتين', phone: '0550000006', rating: 4.4, completed: 88, avgResponse: 22, complaint: 1.1, commission: 15 },
  ],
};

function isSeeded(): boolean {
  const row = db.prepare('SELECT COUNT(*) as n FROM categories').get() as { n: number };
  return row.n > 0;
}

export function seed() {
  if (isSeeded()) return;

  const insertCategory = db.prepare(
    'INSERT INTO categories (id, key, name, tag, description, image_url) VALUES (?, ?, ?, ?, ?, ?)',
  );
  const insertSub = db.prepare(
    'INSERT INTO subcategories (id, category_id, name, description, image_url) VALUES (?, ?, ?, ?, ?)',
  );
  const insertSupplier = db.prepare(
    `INSERT INTO suppliers
      (id, name, category_id, subcategory_names, city, districts_served, phone, rating, completed_orders, avg_response_minutes, complaint_rate, availability_status, commission_rate, portfolio_images)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?)`,
  );
  const insertCustomer = db.prepare(
    'INSERT INTO customers (id, name, phone, district, region) VALUES (?, ?, ?, ?, ?)',
  );

  db.exec('BEGIN');
  try {
    for (const cat of CATEGORIES) {
      const catId = newId('cat');
      insertCategory.run(catId, cat.key, cat.name, cat.tag, cat.desc, unsplash(cat.imgId, 700));

      const subNames: string[] = [];
      for (const sub of cat.subs) {
        insertSub.run(newId('sub'), catId, sub.name, sub.desc, unsplash(sub.imgId, 400));
        subNames.push(sub.name);
      }

      for (const supplier of SUPPLIERS[cat.key]) {
        insertSupplier.run(
          newId('sup'),
          supplier.name,
          catId,
          JSON.stringify(subNames),
          'الرياض',
          JSON.stringify(['حي النرجس', 'حي الملقا', 'حي العليا', 'حي اليرموك']),
          supplier.phone,
          supplier.rating,
          supplier.completed,
          supplier.avgResponse,
          supplier.complaint,
          supplier.commission,
          JSON.stringify(cat.subs.slice(0, 3).map((s) => unsplash(s.imgId, 400))),
        );
      }
    }

    insertCustomer.run(newId('cus'), 'عبدالله المطيري', '0554000034', 'حي النرجس', 'الرياض');

    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

seed();
