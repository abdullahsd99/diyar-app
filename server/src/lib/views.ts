import { getCategoryById, getSubcategoryById } from '../db/catalog.js';
import { getSupplierById, toPublicSupplier, toAdminSupplier } from '../db/suppliers.js';
import { getCommission, getLatestQuotation, getWarrantyForRequest, listPayments, type RequestRow } from '../db/requests.js';
import { STATUS_LABELS_AR, STATUS_ORDER, statusIndex } from './statuses.js';

/** Fields a customer is allowed to see. No supplier phone, no commission —
 * ever, regardless of what the DB row contains. */
export function customerRequestView(req: RequestRow) {
  const category = getCategoryById(req.category_id);
  const subcategory = getSubcategoryById(req.subcategory_id);
  const supplier = req.supplier_id ? getSupplierById(req.supplier_id) : undefined;
  const quotation = getLatestQuotation(req.id);
  const payments = listPayments(req.id);
  const warranty = getWarrantyForRequest(req.id);
  const si = statusIndex(req.status);

  return {
    id: req.id,
    requestNo: req.request_no,
    status: req.status,
    statusLabel: STATUS_LABELS_AR[req.status],
    statusIndex: si,
    statusOrder: STATUS_ORDER.map((s) => ({ status: s, label: STATUS_LABELS_AR[s] })),
    category: category && { key: category.key, name: category.name, imageUrl: category.image_url },
    subcategory: subcategory && { name: subcategory.name, imageUrl: subcategory.image_url },
    description: req.description,
    photos: JSON.parse(req.photos || '[]') as string[],
    district: req.district,
    measurements: req.measurements,
    needsSiteVisit: !!req.needs_site_visit,
    preferredContactTime: req.preferred_contact_time,
    supplier: supplier ? toPublicSupplier(supplier) : null,
    quotation: quotation && {
      totalPrice: quotation.total_price,
      executionDurationDays: quotation.execution_duration_days,
      depositAmount: quotation.deposit_amount,
      remainingAmount: quotation.remaining_amount,
      warrantyMonths: quotation.warranty_months,
      scopeOfWork: quotation.scope_of_work,
      workshopNotes: quotation.workshop_notes,
      status: quotation.status,
    },
    payments: payments.map((p) => ({ type: p.type, amount: p.amount, status: p.status })),
    // Delivery code is only meaningful to the customer once the workshop has
    // actually marked the request ready — don't leak it earlier.
    deliveryCode: ['ready_for_delivery', 'awaiting_final_payment'].includes(req.status) ? req.delivery_code : null,
    warranty: warranty && { warrantyNo: warranty.warranty_no, status: warranty.status },
    createdAt: req.created_at,
    updatedAt: req.updated_at,
  };
}

/** Everything, including supplier phone and commission — admin/ops only. */
export function adminRequestView(req: RequestRow) {
  const base = customerRequestView(req);
  const supplierRow = req.supplier_id ? getSupplierById(req.supplier_id) : undefined;
  const commission = getCommission(req.id);
  return {
    ...base,
    categoryId: req.category_id,
    subcategoryId: req.subcategory_id,
    supplier: supplierRow ? toAdminSupplier(supplierRow) : null,
    commission: commission && {
      totalValue: commission.total_value,
      commissionRate: commission.commission_rate,
      commissionAmount: commission.commission_amount,
      workshopPayout: commission.workshop_payout,
    },
  };
}
