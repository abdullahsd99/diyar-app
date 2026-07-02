import { db } from './index.js';
import { newId, newRequestNo, newWarrantyNo } from '../lib/ids.js';
import type { RequestStatus } from '../lib/statuses.js';

export interface RequestRow {
  id: string;
  request_no: string;
  customer_id: string;
  category_id: string;
  subcategory_id: string;
  description: string;
  photos: string;
  district: string | null;
  measurements: string | null;
  needs_site_visit: number;
  preferred_contact_time: string | null;
  status: RequestStatus;
  supplier_id: string | null;
  assigned_at: string | null;
  delivery_code: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

function touch(id: string) {
  db.prepare("UPDATE requests SET updated_at = datetime('now') WHERE id = ?").run(id);
}

export function createRequest(input: {
  customerId: string;
  categoryId: string;
  subcategoryId: string;
  description: string;
  photos: string[];
  district: string;
  measurements: string;
  needsSiteVisit: boolean;
  preferredContactTime: string;
}): RequestRow {
  const id = newId('req');
  const requestNo = newRequestNo();
  db.prepare(
    `INSERT INTO requests
      (id, request_no, customer_id, category_id, subcategory_id, description, photos, district, measurements, needs_site_visit, preferred_contact_time, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
  ).run(
    id,
    requestNo,
    input.customerId,
    input.categoryId,
    input.subcategoryId,
    input.description,
    JSON.stringify(input.photos),
    input.district,
    input.measurements,
    input.needsSiteVisit ? 1 : 0,
    input.preferredContactTime,
  );
  addSystemMessage(id, `تم إنشاء الطلب رقم ${requestNo}. سيراجعه فريق ديار ويحوّله لأنسب مختص.`);
  return getRequestById(id)!;
}

export function getRequestById(id: string): RequestRow | undefined {
  return db.prepare('SELECT * FROM requests WHERE id = ?').get(id) as RequestRow | undefined;
}

export function getRequestByNo(requestNo: string): RequestRow | undefined {
  return db.prepare('SELECT * FROM requests WHERE request_no = ?').get(requestNo) as RequestRow | undefined;
}

export function listRequestsByCustomer(customerId: string): RequestRow[] {
  return db
    .prepare('SELECT * FROM requests WHERE customer_id = ? ORDER BY created_at DESC')
    .all(customerId) as unknown as RequestRow[];
}

export function listAllRequests(): RequestRow[] {
  return db.prepare('SELECT * FROM requests ORDER BY created_at DESC').all() as unknown as RequestRow[];
}

export function setStatus(id: string, status: RequestStatus) {
  db.prepare("UPDATE requests SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
}

// ---- Chat -----------------------------------------------------------------

export function addSystemMessage(requestId: string, text: string) {
  db.prepare(
    `INSERT INTO messages (id, request_id, sender_type, sender_label, type, body)
     VALUES (?, ?, 'system', 'ديار', 'system', ?)`,
  ).run(newId('msg'), requestId, text);
}

// ---- Assignment -------------------------------------------------------------

export function assignSupplier(requestId: string, supplierId: string, supplierName: string) {
  db.prepare(
    `UPDATE requests SET supplier_id = ?, assigned_at = datetime('now'), status = 'chat_opened', updated_at = datetime('now')
     WHERE id = ?`,
  ).run(supplierId, requestId);
  addSystemMessage(requestId, `تم تحويل الطلب إلى ${supplierName}. يمكنكم الآن التواصل داخل هذه المحادثة.`);
}

// ---- Quotation --------------------------------------------------------------

export interface QuotationRow {
  id: string;
  request_id: string;
  total_price: number;
  execution_duration_days: number;
  deposit_amount: number;
  remaining_amount: number;
  warranty_months: number;
  scope_of_work: string;
  workshop_notes: string;
  status: 'pending' | 'approved';
  created_at: string;
  approved_at: string | null;
}

export function getLatestQuotation(requestId: string): QuotationRow | undefined {
  return db
    .prepare('SELECT * FROM quotations WHERE request_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(requestId) as QuotationRow | undefined;
}

export function createQuotation(
  requestId: string,
  input: {
    totalPrice: number;
    executionDurationDays: number;
    depositAmount: number;
    remainingAmount: number;
    warrantyMonths: number;
    scopeOfWork: string;
    workshopNotes: string;
  },
): QuotationRow {
  const id = newId('quo');
  db.prepare(
    `INSERT INTO quotations
      (id, request_id, total_price, execution_duration_days, deposit_amount, remaining_amount, warranty_months, scope_of_work, workshop_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    requestId,
    input.totalPrice,
    input.executionDurationDays,
    input.depositAmount,
    input.remainingAmount,
    input.warrantyMonths,
    input.scopeOfWork,
    input.workshopNotes,
  );

  const req = getRequestById(requestId)!;
  const supplier = req.supplier_id
    ? (db.prepare('SELECT name FROM suppliers WHERE id = ?').get(req.supplier_id) as { name: string } | undefined)
    : undefined;
  db.prepare(
    `INSERT INTO messages (id, request_id, sender_type, sender_label, type, body, quotation_id)
     VALUES (?, ?, 'supplier', ?, 'quote', 'تم إرسال عرض سعر رسمي لطلبك — يمكنك مراجعته واعتماده.', ?)`,
  ).run(newId('msg'), requestId, supplier?.name || 'الورشة', id);

  setStatus(requestId, 'awaiting_approval');
  return getLatestQuotation(requestId)!;
}

export function approveQuotation(requestId: string): { quotation: QuotationRow; commission: CommissionRow } {
  const quotation = getLatestQuotation(requestId);
  if (!quotation || quotation.status === 'approved') {
    throw new Error('no pending quotation for this request');
  }
  db.prepare("UPDATE quotations SET status = 'approved', approved_at = datetime('now') WHERE id = ?").run(
    quotation.id,
  );

  const req = getRequestById(requestId)!;
  const supplier = db.prepare('SELECT commission_rate FROM suppliers WHERE id = ?').get(req.supplier_id) as
    | { commission_rate: number }
    | undefined;
  const rate = supplier?.commission_rate ?? 15;
  const commissionAmount = Math.round(quotation.total_price * rate) / 100;
  const payout = Math.round((quotation.total_price - commissionAmount) * 100) / 100;

  db.prepare(
    `INSERT INTO commissions (id, request_id, total_value, commission_rate, commission_amount, workshop_payout)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(request_id) DO UPDATE SET total_value=excluded.total_value, commission_rate=excluded.commission_rate,
       commission_amount=excluded.commission_amount, workshop_payout=excluded.workshop_payout`,
  ).run(newId('com'), requestId, quotation.total_price, rate, commissionAmount, payout);

  db.prepare(
    `INSERT INTO payments (id, request_id, type, amount, status) VALUES (?, ?, 'deposit', ?, 'pending')`,
  ).run(newId('pay'), requestId, quotation.deposit_amount);
  db.prepare(
    `INSERT INTO payments (id, request_id, type, amount, status) VALUES (?, ?, 'final', ?, 'pending')`,
  ).run(newId('pay'), requestId, quotation.remaining_amount);

  setStatus(requestId, 'awaiting_deposit');
  return { quotation: getLatestQuotation(requestId)!, commission: getCommission(requestId)! };
}

// ---- Payments -----------------------------------------------------------------

export interface PaymentRow {
  id: string;
  request_id: string;
  type: 'deposit' | 'final';
  amount: number;
  method: string | null;
  status: 'pending' | 'paid';
  paid_at: string | null;
  created_at: string;
}

export function listPayments(requestId: string): PaymentRow[] {
  return db
    .prepare('SELECT * FROM payments WHERE request_id = ? ORDER BY created_at ASC')
    .all(requestId) as unknown as PaymentRow[];
}

export function payDeposit(requestId: string, method: string): PaymentRow {
  const payment = db
    .prepare("SELECT * FROM payments WHERE request_id = ? AND type = 'deposit' ORDER BY created_at DESC LIMIT 1")
    .get(requestId) as PaymentRow | undefined;
  if (!payment) throw new Error('no deposit payment record for this request');
  db.prepare("UPDATE payments SET status = 'paid', method = ?, paid_at = datetime('now') WHERE id = ?").run(
    method,
    payment.id,
  );
  setStatus(requestId, 'in_progress');
  addSystemMessage(requestId, 'تم دفع العربون. بدأ تنفيذ الطلب.');
  return { ...payment, status: 'paid', method, paid_at: new Date().toISOString() };
}

export function markReadyForDelivery(requestId: string): string {
  const code = String(Math.floor(1000 + Math.random() * 9000));
  db.prepare(
    "UPDATE requests SET status = 'ready_for_delivery', delivery_code = ?, updated_at = datetime('now') WHERE id = ?",
  ).run(code, requestId);
  addSystemMessage(requestId, 'العمل جاهز للتسليم.');
  return code;
}

export function startFinalPayment(requestId: string) {
  setStatus(requestId, 'awaiting_final_payment');
}

export function payFinal(requestId: string, method: string): PaymentRow {
  const payment = db
    .prepare("SELECT * FROM payments WHERE request_id = ? AND type = 'final' ORDER BY created_at DESC LIMIT 1")
    .get(requestId) as PaymentRow | undefined;
  if (!payment) throw new Error('no final payment record for this request');
  db.prepare("UPDATE payments SET status = 'paid', method = ?, paid_at = datetime('now') WHERE id = ?").run(
    method,
    payment.id,
  );
  setStatus(requestId, 'awaiting_final_payment');
  return { ...payment, status: 'paid', method, paid_at: new Date().toISOString() };
}

export function confirmDelivery(requestId: string, code: string): boolean {
  const req = getRequestById(requestId)!;
  if (!req.delivery_code || req.delivery_code !== code.trim()) return false;
  db.prepare(
    "UPDATE requests SET status = 'delivered', delivered_at = datetime('now'), updated_at = datetime('now') WHERE id = ?",
  ).run(requestId);
  return true;
}

// ---- Commission (admin-only) -----------------------------------------------

export interface CommissionRow {
  id: string;
  request_id: string;
  total_value: number;
  commission_rate: number;
  commission_amount: number;
  workshop_payout: number;
  created_at: string;
}

export function getCommission(requestId: string): CommissionRow | undefined {
  return db.prepare('SELECT * FROM commissions WHERE request_id = ?').get(requestId) as CommissionRow | undefined;
}

// ---- Rating -----------------------------------------------------------------

export function submitRating(
  requestId: string,
  input: { quality: number; timeliness: number; communication: number; matchAccuracy: number; notes: string },
) {
  db.prepare(
    `INSERT INTO ratings (id, request_id, quality, timeliness, communication, match_accuracy, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(request_id) DO UPDATE SET quality=excluded.quality, timeliness=excluded.timeliness,
       communication=excluded.communication, match_accuracy=excluded.match_accuracy, notes=excluded.notes`,
  ).run(newId('rat'), requestId, input.quality, input.timeliness, input.communication, input.matchAccuracy, input.notes);
  setStatus(requestId, 'under_warranty');
}

// ---- Warranty -----------------------------------------------------------------

export function openWarrantyRequest(requestId: string) {
  const existing = db.prepare('SELECT * FROM warranty_requests WHERE request_id = ?').get(requestId);
  if (existing) return existing as { warranty_no: string };
  const warrantyNo = newWarrantyNo();
  db.prepare(
    `INSERT INTO warranty_requests (id, warranty_no, request_id) VALUES (?, ?, ?)`,
  ).run(newId('war'), warrantyNo, requestId);
  return { warranty_no: warrantyNo };
}

export function getWarrantyForRequest(requestId: string) {
  return db.prepare('SELECT * FROM warranty_requests WHERE request_id = ?').get(requestId) as
    | { warranty_no: string; status: string; opened_at: string }
    | undefined;
}
