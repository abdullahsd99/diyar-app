import { useState } from 'react';
import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';

type Method = 'apple' | 'mada' | 'visa';

export default function PaymentScreen({
  requestNo,
  payTitle,
  payAmount,
  isDepositMode,
  onBack,
  onPay,
}: {
  requestNo: string;
  payTitle: string;
  payAmount: string;
  isDepositMode: boolean;
  onBack: () => void;
  onPay: (method: string) => void;
}) {
  const [method, setMethod] = useState<Method>('apple');

  const row = (key: Method, chip: React.ReactNode, label: string, dark: boolean) => {
    const active = method === key;
    return (
      <button
        key={key}
        onClick={() => setMethod(key)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: dark ? colors.textDark : colors.card,
          color: dark ? colors.cream : colors.textDark,
          border: dark ? 'none' : `1px solid ${colors.border}`,
          borderRadius: 15,
          padding: '15px 16px',
          width: '100%',
          textAlign: 'right',
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      >
        {chip}
        <span style={{ flex: 1, fontWeight: 800, fontSize: 14.5 }}>{label}</span>
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: 999,
            border: active ? `5px solid ${colors.accent}` : '1.5px solid #d5c8b2',
            background: '#fff',
            flexShrink: 0,
          }}
        />
      </button>
    );
  };

  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`دفع داخل التطبيق · ${requestNo}`} title={payTitle} />
      <div style={{ flex: 1, overflow: 'auto', padding: '18px 18px 20px' }}>
        <div style={{ textAlign: 'center', background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 24, marginBottom: 18 }}>
          <div style={{ fontSize: 13, color: colors.textMuted, fontWeight: 700 }}>المبلغ المطلوب</div>
          <div style={{ fontSize: 44, fontWeight: 900, marginTop: 6, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 8 }}>
            {payAmount}
            <span style={{ fontSize: 17, color: colors.textFaint }}>ر.س</span>
          </div>
          {isDepositMode && <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 8, lineHeight: 1.7 }}>لا يبدأ التنفيذ إلا بعد دفع العربون</div>}
        </div>

        <div style={{ fontSize: 13.5, fontWeight: 900, color: colors.textBrown, margin: '0 2px 10px' }}>اختر طريقة الدفع</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {row(
            'apple',
            <span style={{ width: 36, height: 24, borderRadius: 5, background: '#fff', color: '#000', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}> Pay</span>,
            'Apple Pay',
            true,
          )}
          {row(
            'mada',
            <span style={{ width: 36, height: 24, borderRadius: 5, background: '#00a651', color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>mada</span>,
            'بطاقة مدى',
            false,
          )}
          {row(
            'visa',
            <span style={{ width: 36, height: 24, borderRadius: 5, background: '#1a1f71', color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>VISA</span>,
            'بطاقة ائتمانية',
            false,
          )}
        </div>

        <div style={{ background: colors.creamAlt, borderRadius: 14, padding: '12px 14px', fontSize: 11.5, color: '#7a6c56', lineHeight: 1.8, marginBottom: 18, display: 'flex', gap: 9 }}>
          <span style={{ fontSize: 14 }}>🔒</span>
          <span>جميع المدفوعات تتم داخل التطبيق فقط لحفظ حقوقك وضمان الخدمة. لا يُسمح بأي دفع خارج المنصّة.</span>
        </div>

        <button
          onClick={() => onPay(method === 'apple' ? 'apple_pay' : method)}
          style={{ width: '100%', background: colors.accent, color: '#fff', border: 'none', borderRadius: 16, padding: 16, fontFamily: 'inherit', fontSize: 16, fontWeight: 900, cursor: 'pointer', boxShadow: '0 12px 28px rgba(176,122,74,.3)' }}
        >
          تأكيد الدفع · {payAmount} ر.س
        </button>
      </div>
    </div>
  );
}
