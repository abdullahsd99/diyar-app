import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';
import type { WarrantyDTO } from '../types';

export default function WarrantyScreen({
  requestNo,
  warranty,
  onBack,
  onOpenWarranty,
}: {
  requestNo: string;
  warranty: WarrantyDTO | null;
  onBack: () => void;
  onOpenWarranty: () => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`الطلب ${requestNo}`} title="الضمان" />
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 20px' }}>
        <div style={{ background: 'linear-gradient(135deg,#2f4a3a,#3d5c48)', borderRadius: 20, padding: 22, color: '#eef4ee', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13, fontWeight: 800, color: '#bfe0ca' }}>
            <span style={{ fontSize: 16 }}>🛡</span>تحت الضمان
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, marginTop: 12 }}>١٢ شهر</div>
        </div>
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 15, fontSize: 13, color: colors.textBrown, lineHeight: 1.85, marginBottom: 16 }}>
          أي طلب ضمان يُربط تلقائياً برقم طلبك الأصلي <b>{requestNo}</b> ولا يمكن فتحه دون طلب أصلي، لضمان تتبّع كامل للخدمة.
        </div>

        {warranty ? (
          <div style={{ background: colors.warrantyGreenBg, border: `1px solid ${colors.warrantyGreenBorder}`, borderRadius: 16, padding: 16, textAlign: 'center', marginBottom: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#2f4a3a' }}>تم إنشاء طلب الضمان</div>
            <div style={{ fontSize: 12.5, color: '#5a7a63', marginTop: 6, lineHeight: 1.7 }}>
              طلب ضمان {warranty.warrantyNo} مرتبط بالطلب {requestNo} — سيتواصل معك المختص داخل التطبيق.
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenWarranty}
            style={{ width: '100%', background: colors.textDark, color: colors.cream, border: 'none', borderRadius: 16, padding: 16, fontFamily: 'inherit', fontSize: 16, fontWeight: 900, cursor: 'pointer' }}
          >
            فتح طلب ضمان
          </button>
        )}
      </div>
    </div>
  );
}
