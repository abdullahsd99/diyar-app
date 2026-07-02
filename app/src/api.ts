import type { CategoryDTO, MeDTO, MessageDTO, RequestDTO } from './types';

const DEFAULT_API_BASE = 'https://diyar-server.onrender.com';
const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API_BASE).replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function getCatalog(): Promise<{ categories: CategoryDTO[] }> {
  return request('/catalog');
}

export function getMe(): Promise<MeDTO> {
  return request('/me');
}

export function listMyRequests(): Promise<RequestDTO[]> {
  return request('/requests');
}

export function getRequest(id: string): Promise<RequestDTO> {
  return request(`/requests/${id}`);
}

export interface CreateRequestPayload {
  categoryKey: string;
  subcategoryName: string;
  description: string;
  photos: string[];
  district: string;
  measurements: string;
  needsSiteVisit: boolean;
  preferredContactTime: string;
}

export function createRequest(payload: CreateRequestPayload): Promise<RequestDTO> {
  return request('/requests', { method: 'POST', body: JSON.stringify(payload) });
}

export function getMessages(requestId: string): Promise<MessageDTO[]> {
  return request(`/requests/${requestId}/messages`);
}

export function sendMessage(requestId: string, text: string): Promise<{ blocked: boolean; message: MessageDTO }> {
  return request(`/requests/${requestId}/messages`, { method: 'POST', body: JSON.stringify({ text }) });
}

export function approveQuotation(requestId: string): Promise<{ request: RequestDTO }> {
  return request(`/requests/${requestId}/quotation/approve`, { method: 'POST' });
}

export function payDeposit(requestId: string, method: string): Promise<{ request: RequestDTO }> {
  return request(`/requests/${requestId}/payments/deposit`, { method: 'POST', body: JSON.stringify({ method }) });
}

export function startFinalPayment(requestId: string): Promise<RequestDTO> {
  return request(`/requests/${requestId}/payments/final/start`, { method: 'POST' });
}

export function payFinal(requestId: string, method: string): Promise<{ request: RequestDTO }> {
  return request(`/requests/${requestId}/payments/final`, { method: 'POST', body: JSON.stringify({ method }) });
}

export function confirmDelivery(requestId: string, code: string): Promise<RequestDTO> {
  return request(`/requests/${requestId}/delivery/confirm`, { method: 'POST', body: JSON.stringify({ code }) });
}

export interface RatingPayload {
  quality: number;
  timeliness: number;
  communication: number;
  matchAccuracy: number;
  notes: string;
}

export function submitRating(requestId: string, payload: RatingPayload): Promise<RequestDTO> {
  return request(`/requests/${requestId}/rating`, { method: 'POST', body: JSON.stringify(payload) });
}

export function openWarranty(requestId: string): Promise<{ warranty: { warranty_no: string } }> {
  return request(`/requests/${requestId}/warranty`, { method: 'POST' });
}
