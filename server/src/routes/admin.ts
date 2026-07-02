import { Router } from 'express';
import { db } from '../db/index.js';
import { getCategoryById, getSubcategoryById } from '../db/catalog.js';
import { getSupplierById, listSuppliersForCategory, listAllSuppliers, toAdminSupplier } from '../db/suppliers.js';
import {
  assignSupplier,
  createQuotation,
  getRequestById,
  listAllRequests,
  markReadyForDelivery,
} from '../db/requests.js';
import { listBlockedAttempts, listMessages, sendMessage } from '../db/messages.js';
import { adminRequestView } from '../lib/views.js';
import { STATUS_LABELS_AR } from '../lib/statuses.js';

export const adminRouter = Router();

interface CustomerRow {
  id: string;
  name: string;
  phone: string;
}

function getCustomer(id: string): CustomerRow | undefined {
  return db.prepare('SELECT id, name, phone FROM customers WHERE id = ?').get(id) as CustomerRow | undefined;
}

// ---- Thread list & detail ---------------------------------------------------

adminRouter.get('/threads', (_req, res) => {
  const threads = listAllRequests().map((r) => {
    const customer = getCustomer(r.customer_id);
    const category = getCategoryById(r.category_id);
    const subcategory = getSubcategoryById(r.subcategory_id);
    const supplier = r.supplier_id ? getSupplierById(r.supplier_id) : undefined;
    const messages = listMessages(r.id);
    const last = messages[messages.length - 1];
    return {
      id: r.id,
      requestNo: r.request_no,
      status: r.status,
      statusLabel: STATUS_LABELS_AR[r.status],
      customerName: customer?.name || '—',
      categoryName: category?.name || '—',
      subcategoryName: subcategory?.name || '—',
      supplierId: r.supplier_id,
      supplierName: supplier?.name || null,
      messageCount: messages.length,
      lastMessagePreview: last ? (last.body || '').slice(0, 80) : null,
      lastMessageAt: last?.created_at || r.created_at,
      createdAt: r.created_at,
    };
  });
  threads.sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1));
  res.json(threads);
});

adminRouter.get('/threads/:id', (req, res) => {
  const row = getRequestById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  const customer = getCustomer(row.customer_id);
  res.json({
    request: adminRequestView(row),
    customer,
    messages: listMessages(row.id),
    blockedAttempts: listBlockedAttempts(row.id),
  });
});

// ---- Suppliers ---------------------------------------------------------------

adminRouter.get('/suppliers', (req, res) => {
  const categoryId = req.query.categoryId as string | undefined;
  const rows = categoryId ? listSuppliersForCategory(categoryId) : listAllSuppliers();
  res.json(rows.map(toAdminSupplier));
});

// ---- Manual assignment --------------------------------------------------------

adminRouter.post('/threads/:id/assign', (req, res) => {
  const row = getRequestById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  const supplierId = String((req.body as { supplierId?: string }).supplierId || '');
  const supplier = getSupplierById(supplierId);
  if (!supplier) {
    res.status(400).json({ error: 'unknown supplierId' });
    return;
  }
  if (supplier.category_id !== row.category_id) {
    res.status(400).json({ error: 'supplier specialization does not match this request category' });
    return;
  }
  assignSupplier(row.id, supplier.id, supplier.name);
  res.json(adminRequestView(getRequestById(row.id)!));
});

// ---- Reply on behalf of the assigned workshop --------------------------------
// There's no supplier self-serve portal yet, so ops relay the workshop's
// replies through this endpoint. The customer sees it as coming from the
// workshop (sender_type 'supplier'), same as if the workshop had a login.

adminRouter.post('/threads/:id/messages', (req, res) => {
  const row = getRequestById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  if (!row.supplier_id) {
    res.status(409).json({ error: 'assign a supplier before replying in this thread' });
    return;
  }
  const text = String((req.body as { text?: string }).text || '').trim();
  if (!text) {
    res.status(400).json({ error: 'text is required' });
    return;
  }
  const supplier = getSupplierById(row.supplier_id)!;
  const result = sendMessage({ requestId: row.id, senderType: 'supplier', senderLabel: supplier.name, text });
  res.status(201).json(result);
});

// ---- Quotation (relayed from the workshop until they have their own portal) --

adminRouter.post('/threads/:id/quotation', (req, res) => {
  const row = getRequestById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  if (!row.supplier_id) {
    res.status(409).json({ error: 'assign a supplier before sending a quotation' });
    return;
  }
  const body = req.body as {
    totalPrice?: number;
    executionDurationDays?: number;
    depositAmount?: number;
    remainingAmount?: number;
    warrantyMonths?: number;
    scopeOfWork?: string;
    workshopNotes?: string;
  };
  if (!body.totalPrice || !body.depositAmount || !body.remainingAmount) {
    res.status(400).json({ error: 'totalPrice, depositAmount, and remainingAmount are required' });
    return;
  }
  const quotation = createQuotation(row.id, {
    totalPrice: Number(body.totalPrice),
    executionDurationDays: Number(body.executionDurationDays) || 14,
    depositAmount: Number(body.depositAmount),
    remainingAmount: Number(body.remainingAmount),
    warrantyMonths: Number(body.warrantyMonths) || 12,
    scopeOfWork: body.scopeOfWork || '',
    workshopNotes: body.workshopNotes || '',
  });
  res.status(201).json({ quotation, request: adminRequestView(getRequestById(row.id)!) });
});

// ---- Mark ready for delivery (stand-in for the workshop) ---------------------

adminRouter.post('/threads/:id/ready', (req, res) => {
  const row = getRequestById(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  if (row.status !== 'in_progress') {
    res.status(409).json({ error: 'request must be in_progress before it can be marked ready' });
    return;
  }
  const code = markReadyForDelivery(row.id);
  res.json({ deliveryCode: code, request: adminRequestView(getRequestById(row.id)!) });
});
