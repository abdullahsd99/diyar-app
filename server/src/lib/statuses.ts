export const STATUS_ORDER = [
  'new',
  'assigned',
  'chat_opened',
  'awaiting_quote',
  'awaiting_approval',
  'awaiting_deposit',
  'in_progress',
  'ready_for_delivery',
  'awaiting_final_payment',
  'delivered',
  'under_warranty',
  'closed',
] as const;

export type RequestStatus = (typeof STATUS_ORDER)[number];

export const STATUS_LABELS_AR: Record<RequestStatus, string> = {
  new: 'طلب جديد',
  assigned: 'تم التحويل للمختص',
  chat_opened: 'فتح المحادثة',
  awaiting_quote: 'بانتظار عرض السعر',
  awaiting_approval: 'بانتظار اعتماد العميل',
  awaiting_deposit: 'بانتظار دفع العربون',
  in_progress: 'تحت التنفيذ',
  ready_for_delivery: 'جاهز للتسليم',
  awaiting_final_payment: 'بانتظار الدفع النهائي',
  delivered: 'تم التسليم',
  under_warranty: 'تحت الضمان',
  closed: 'مغلق',
};

export function statusIndex(status: string): number {
  return STATUS_ORDER.indexOf(status as RequestStatus);
}
