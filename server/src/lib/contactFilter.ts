// Authoritative server-side contact-info filter. The client-side check in the
// customer app is only for instant UX feedback — this is what actually
// decides whether a message reaches the other party.
const BLOCK_RX =
  /(wa\.me)|(whatsapp)|(https?:\/\/)|(\.com)|(instagram|snap|telegram|gmail)|(واتساب|واتس|جوال|رقمي|جوالي|رقم|تواصل خارج|خارج التطبيق|ايميل|إيميل|بريد|انستقرام|انستا|سناب|تويتر|تلجرام|تليجرام|حسابي)/i;

export const CONTACT_BLOCK_MESSAGE =
  'مشاركة بيانات التواصل خارج التطبيق غير مسموحة. يجب أن تتم جميع تفاصيل الطلب عبر المنصة لحماية الطرفين والحفاظ على ضمان الخدمة.';

export function isBlockedMessage(text: string): boolean {
  const digits = (text.match(/\d/g) || []).length;
  return BLOCK_RX.test(text) || digits >= 9;
}
