import { db } from './index.js';

export interface SupplierRow {
  id: string;
  name: string;
  category_id: string;
  subcategory_names: string;
  city: string;
  districts_served: string;
  phone: string;
  rating: number;
  completed_orders: number;
  avg_response_minutes: number;
  complaint_rate: number;
  availability_status: string;
  commission_rate: number;
  portfolio_images: string;
  created_at: string;
}

export function listSuppliersForCategory(categoryId: string): SupplierRow[] {
  return db
    .prepare('SELECT * FROM suppliers WHERE category_id = ? ORDER BY rating DESC')
    .all(categoryId) as unknown as SupplierRow[];
}

export function listAllSuppliers(): SupplierRow[] {
  return db.prepare('SELECT * FROM suppliers ORDER BY category_id, rating DESC').all() as unknown as SupplierRow[];
}

export function getSupplierById(id: string): SupplierRow | undefined {
  return db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id) as SupplierRow | undefined;
}

/** Public-safe supplier view for anything that might reach the customer:
 *  no phone number, no raw contact info — ever. */
export function toPublicSupplier(s: SupplierRow) {
  return {
    id: s.id,
    name: s.name,
    rating: s.rating,
    completedOrders: s.completed_orders,
    portfolioImages: JSON.parse(s.portfolio_images || '[]') as string[],
  };
}

/** Full view for admin/ops use only — includes phone. */
export function toAdminSupplier(s: SupplierRow) {
  return {
    id: s.id,
    name: s.name,
    categoryId: s.category_id,
    subcategoryNames: JSON.parse(s.subcategory_names || '[]') as string[],
    city: s.city,
    districtsServed: JSON.parse(s.districts_served || '[]') as string[],
    phone: s.phone,
    rating: s.rating,
    completedOrders: s.completed_orders,
    avgResponseMinutes: s.avg_response_minutes,
    complaintRate: s.complaint_rate,
    availabilityStatus: s.availability_status,
    commissionRate: s.commission_rate,
  };
}
