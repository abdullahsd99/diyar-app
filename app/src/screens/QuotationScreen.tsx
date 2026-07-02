import { colors } from '../theme';
import { formatSar } from '../data';
import ScreenHeader from '../components/ScreenHeader';
import type { QuotationDTO } from '../types';

export default function QuotationScreen({
  requestNo,
  quotation,
  onBack,
  onApprove,
}: {
  requestNo: string;
  quotation: QuotationDTO;
  onBack: () => void;
  onApprove: () => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`عرض سعر رسمي · ${requestNo}`} title="تفاصيل العرض" />
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 20px' }}>
        <div style={{ background: colors.textDark, borderRadius: 20, padding: 20, color: colors.cream, marginBottom: 16, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(115deg,rgba(176,122,74,.14) 0 2px,transparent 2px 22px)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 12.5, color: '#c8a882', fontWeight: 700 }}>القيمة الإجمالية</div>
            <div style={{ fontSize: 38, fontWeight: 900, marginTop: 4, display: 'flex', alignItems: 'baseline', gap: 8 }}>
              {formatSar(quotation.totalPrice)}
              <span style={{ fontSize: 16, color: '#c8b79f' }}>ر.س</span>
            </div>
            <div style={{ fontSize: 12, color: '#b8a68b', marginTop: 6 }}>شامل التصنيع والتوصيل والتركيب</div>
          </div>
        </div>

        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 18, overflow: 'hidden', marginBottom: 16 }}>
          {[
            ['مدّة التنفيذ', `${quotation.executionDurationDays} يوم عمل`],
            ['مبلغ العربون', `${formatSar(quotation.depositAmount)} ر.س`],
            ['المبلغ المتبقي', `${formatSar(quotation.remainingAmount)} ر.س`],
            ['مدّة الضمان', `${quotation.warrantyMonths} شهر`],
          ].map(([label, value], i, arr) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 16px', borderBottom: i < arr.length - 1 ? '1px solid #f1e9db' : 'none' }}>
              <span style={{ color: colors.textMuted, fontSize: 13.5 }}>{label}</span>
              <span style={{ fontWeight: 800, fontSize: 14 }}>{value}</span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 13.5, fontWeight: 900, color: colors.textBrown, margin: '0 2px 8px' }}>نطاق العمل</div>
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 14, fontSize: 13, color: colors.textBrown, lineHeight: 1.9, marginBottom: 14 }}>
          {quotation.scopeOfWork || '—'}
        </div>

        <div style={{ fontSize: 13.5, fontWeight: 900, color: colors.textBrown, margin: '0 2px 8px' }}>ملاحظات الورشة</div>
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 14, fontSize: 13, color: colors.textBrown, lineHeight: 1.9, marginBottom: 16 }}>
          {quotation.workshopNotes || '—'}
        </div>

        <div style={{ background: colors.creamAlt, borderRadius: 14, padding: '12px 14px', fontSize: 11.5, color: '#7a6c56', lineHeight: 1.75, marginBottom: 18, display: 'flex', gap: 9 }}>
          <span style={{ fontSize: 14 }}>🔒</span>
          <span>لا يمكن للورشة تعديل السعر بعد اعتمادك إلا عبر طلب تغيير رسمي يوافق عليه مشرف المنصّة.</span>
        </div>

        {quotation.status === 'approved' ? (
          <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: colors.green, padding: 14 }}>تم اعتماد هذا العرض</div>
        ) : (
          <button
            onClick={onApprove}
            style={{ width: '100%', background: colors.accent, color: '#fff', border: 'none', borderRadius: 16, padding: 16, fontFamily: 'inherit', fontSize: 16, fontWeight: 900, cursor: 'pointer', boxShadow: '0 12px 28px rgba(176,122,74,.3)' }}
          >
            اعتماد العرض ودفع العربون
          </button>
        )}
      </div>
    </div>
  );
}
