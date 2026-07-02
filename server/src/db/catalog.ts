import { db } from './index.js';

export interface Category {
  id: string;
  key: string;
  name: string;
  tag: string;
  description: string;
  image_url: string;
}

export interface Subcategory {
  id: string;
  category_id: string;
  name: string;
  description: string;
  image_url: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  district: string;
  region: string;
}

export function listCategories(): Category[] {
  return db.prepare('SELECT * FROM categories').all() as unknown as Category[];
}

export function getCategoryByKey(key: string): Category | undefined {
  return db.prepare('SELECT * FROM categories WHERE key = ?').get(key) as Category | undefined;
}

export function getCategoryById(id: string): Category | undefined {
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Category | undefined;
}

export function listSubcategories(categoryId: string): Subcategory[] {
  return db.prepare('SELECT * FROM subcategories WHERE category_id = ?').all(categoryId) as unknown as Subcategory[];
}

export function getSubcategoryByName(categoryId: string, name: string): Subcategory | undefined {
  return db.prepare('SELECT * FROM subcategories WHERE category_id = ? AND name = ?').get(categoryId, name) as
    | Subcategory
    | undefined;
}

export function getSubcategoryById(id: string): Subcategory | undefined {
  return db.prepare('SELECT * FROM subcategories WHERE id = ?').get(id) as Subcategory | undefined;
}

export function getCustomerById(id: string): Customer | undefined {
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as Customer | undefined;
}

export function getDemoCustomer() {
  return db.prepare('SELECT * FROM customers LIMIT 1').get() as Customer | undefined;
}

export function ensureCustomer(input: { id: string; name?: string; phone?: string; district?: string; region?: string }): Customer {
  const cleanId = input.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const existing = getCustomerById(cleanId);
  if (existing) return existing;

  const suffix = cleanId.slice(-5).toUpperCase() || String(Math.floor(10000 + Math.random() * 90000));
  const customer: Customer = {
    id: cleanId,
    name: input.name || `عميل ديار ${suffix}`,
    phone: input.phone || 'غير محدد',
    district: input.district || 'غير محدد',
    region: input.region || 'الرياض',
  };

  db.prepare('INSERT INTO customers (id, name, phone, district, region) VALUES (?, ?, ?, ?, ?)').run(
    customer.id,
    customer.name,
    customer.phone,
    customer.district,
    customer.region,
  );

  return customer;
}
