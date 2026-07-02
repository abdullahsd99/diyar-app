import { Router } from 'express';
import { getCategoryByKey, getDemoCustomer, getSubcategoryByName, listCategories, listSubcategories } from '../db/catalog.js';
import {
  confirmDelivery,
  createRequest,
  getRequestById,
  listRequestsByCustomer,
  openWarrantyRequest,
  payDeposit,
  payFinal,
  startFinalPayment,
  submitRating,
  approveQuotation,
} from '../db/requests.js';
import { listMessages, sendMessage } from '../db/messages.js';
import { customerRequestView } from '../lib/views.js';

export const requestsRouter = Router();

// The demo build has one seeded customer and no login flow — every request
// in this v1 is scoped to them. Swap getCurrentCustomer() for real session
// auth before adding a second customer.
function getCurrentCustomer() {
  const customer = getDemoCustomer();
  if (!customer) throw new Error('no seeded customer — run the seed script');
  return customer;
}

function ownedRequestOr404(id: string, res: import('express').Response) {
  const req = getRequestById(id);
  const customer = getCurrentCustomer();
  if (!req || req.customer_id !== customer.id) {
    res.status(404).json({ error: 'request not found' });
    return null;
  }
  return req;
}

requestsRouter.get('/catalog', (_req, res) => {
  const categories = listCategories().map((c) => ({
    key: c.key,
    name: c.name,
    tag: c.tag,
    description: c.description,
    imageUrl: c.image_url,
    subcategories: listSubcategories(c.id).map((s) => ({ name: s.name, description: s.description, imageUrl: s.image_url })),
  }));
  res.json({ categories });
});

requestsRouter.get('/me', (_req, res) => {
  const c = getCurrentCustomer();
  res.json({ id: c.id, name: c.name, phone: c.phone, district: c.district, region: c.region });
});

requestsRouter.post('/requests', (req, res) => {
  const customer = getCurrentCustomer();
  const body = req.body as {
    categoryKey?: string;
    subcategoryName?: string;
    description?: string;
    photos?: string[];
    district?: string;
    measurements?: string;
    needsSiteVisit?: boolean;
    preferredContactTime?: string;
  };

  const category = body.categoryKey ? getCategoryByKey(body.categoryKey) : undefined;
  if (!category) {
    res.status(400).json({ error: 'unknown categoryKey' });
    return;
  }
  const subcategory = body.subcategoryName ? getSubcategoryByName(category.id, body.subcategoryName) : undefined;
  if (!subcategory) {
    res.status(400).json({ error: 'unknown subcategoryName for this category' });
    return;
  }

  const created = createRequest({
    customerId: customer.id,
    categoryId: category.id,
    subcategoryId: subcategory.id,
    description: body.description || '',
    photos: Array.isArray(body.photos) ? body.photos.slice(0, 12) : [],
    district: body.district || customer.district,
    measurements: body.measurements || '',
    needsSiteVisit: !!body.needsSiteVisit,
    preferredContactTime: body.preferredContactTime || '',
  });
  res.status(201).json(customerRequestView(created));
});

requestsRouter.get('/requests', (_req, res) => {
  const customer = getCurrentCustomer();
  res.json(listRequestsByCustomer(customer.id).map(customerRequestView));
});

requestsRouter.get('/requests/:id', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  res.json(customerRequestView(row));
});

requestsRouter.get('/requests/:id/messages', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  res.json(listMessages(row.id));
});

requestsRouter.post('/requests/:id/messages', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  const text = String((req.body as { text?: string }).text || '').trim();
  if (!text) {
    res.status(400).json({ error: 'text is required' });
    return;
  }
  const customer = getCurrentCustomer();
  const result = sendMessage({ requestId: row.id, senderType: 'customer', senderLabel: customer.name, text });
  res.status(201).json(result);
});

requestsRouter.post('/requests/:id/quotation/approve', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  try {
    const { quotation } = approveQuotation(row.id);
    res.json({ quotation, request: customerRequestView(getRequestById(row.id)!) });
  } catch (e) {
    res.status(409).json({ error: (e as Error).message });
  }
});

requestsRouter.post('/requests/:id/payments/deposit', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  const method = String((req.body as { method?: string }).method || 'apple_pay');
  try {
    const payment = payDeposit(row.id, method);
    res.json({ payment, request: customerRequestView(getRequestById(row.id)!) });
  } catch (e) {
    res.status(409).json({ error: (e as Error).message });
  }
});

requestsRouter.post('/requests/:id/payments/final/start', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  startFinalPayment(row.id);
  res.json(customerRequestView(getRequestById(row.id)!));
});

requestsRouter.post('/requests/:id/payments/final', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  const method = String((req.body as { method?: string }).method || 'apple_pay');
  try {
    const payment = payFinal(row.id, method);
    res.json({ payment, request: customerRequestView(getRequestById(row.id)!) });
  } catch (e) {
    res.status(409).json({ error: (e as Error).message });
  }
});

requestsRouter.post('/requests/:id/delivery/confirm', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  const code = String((req.body as { code?: string }).code || '');
  const ok = confirmDelivery(row.id, code);
  if (!ok) {
    res.status(400).json({ error: 'invalid code' });
    return;
  }
  res.json(customerRequestView(getRequestById(row.id)!));
});

requestsRouter.post('/requests/:id/rating', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  const body = req.body as { quality?: number; timeliness?: number; communication?: number; matchAccuracy?: number; notes?: string };
  submitRating(row.id, {
    quality: Number(body.quality) || 0,
    timeliness: Number(body.timeliness) || 0,
    communication: Number(body.communication) || 0,
    matchAccuracy: Number(body.matchAccuracy) || 0,
    notes: body.notes || '',
  });
  res.json(customerRequestView(getRequestById(row.id)!));
});

requestsRouter.post('/requests/:id/warranty', (req, res) => {
  const row = ownedRequestOr404(req.params.id, res);
  if (!row) return;
  if (!['under_warranty', 'closed'].includes(row.status) && row.status !== 'delivered') {
    res.status(409).json({ error: 'warranty can only be opened after delivery' });
    return;
  }
  const warranty = openWarrantyRequest(row.id);
  res.json({ warranty, request: customerRequestView(getRequestById(row.id)!) });
});
