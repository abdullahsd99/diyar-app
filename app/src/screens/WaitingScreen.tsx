import { colors } from '../theme';

export default function WaitingScreen({ requestNo }: { requestNo: string }) {
  return (
    <div
      style={{
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 34px',
        textAlign: 'center',
        background: 'linear-gradient(180deg,#f7f1e8,#efe6d6)',
      }}
    >
      <div style={{ width: 74, height: 74, borderRadius: 999, border: '3px solid #e6dbc7', borderTopColor: colors.accent, animation: 'diyarSpin 1s linear infinite', marginBottom: 26 }} />
      <h2 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 10px' }}>بانتظار مراجعة طلبك</h2>
      <p style={{ fontSize: 14, color: colors.textMuted, margin: '0 0 24px', lineHeight: 1.8 }}>
        طلب {requestNo} وصل لفريق ديار وسيُحوَّل لأنسب مختص خلال وقت قصير — ستُفتح المحادثة تلقائياً هنا فور التحويل.
      </p>
      <div style={{ width: '100%', maxWidth: 280, background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 18, padding: '16px 18px', textAlign: 'right' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 13, color: colors.textBrown, fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ color: colors.green, fontSize: 15 }}>✓</span>تم استلام الطلب وتفاصيله
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ color: colors.green, fontSize: 15 }}>✓</span>جارٍ مطابقته مع المختصين المناسبين
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, opacity: 0.55, animation: 'diyarPulse 1.2s infinite' }}>
            <span style={{ color: colors.accent, fontSize: 15 }}>◍</span>بانتظار تعيين المختص وفتح المحادثة…
          </div>
        </div>
      </div>
    </div>
  );
}
