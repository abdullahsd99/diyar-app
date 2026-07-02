import { colors } from '../theme';
import BottomNav from '../components/BottomNav';
import type { MeDTO, ScreenName } from '../types';

const LIST_ITEMS = ['طلباتي', 'العناوين', 'طرق الدفع'];

export default function AccountScreen({
  me,
  screen,
  onToHome,
  onNav,
}: {
  me: MeDTO | null;
  screen: ScreenName;
  onToHome: () => void;
  onNav: (s: ScreenName) => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 20px 14px', background: colors.cream, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={onToHome}
          style={{ width: 38, height: 38, borderRadius: 12, border: `1px solid ${colors.borderAlt}`, background: colors.card, color: colors.textBrown, fontSize: 19, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          →
        </button>
        <div style={{ fontSize: 23, fontWeight: 900 }}>حسابي</div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 20px 96px' }}>
        <div style={{ background: colors.textDark, borderRadius: 20, padding: 20, display: 'flex', alignItems: 'center', gap: 14, color: colors.cream, marginBottom: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 999, background: colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900 }}>
            {me?.name?.[0] || '؟'}
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 900 }}>{me?.name || '...'}</div>
            <div style={{ fontSize: 12.5, color: '#c8b79f', marginTop: 3 }}>
              {me?.phone} · {me?.region}
            </div>
          </div>
        </div>
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 18, overflow: 'hidden', marginBottom: 16 }}>
          {LIST_ITEMS.map((label) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 16px', borderBottom: '1px solid #f1e9db' }}>
              <span style={{ fontSize: 14.5, fontWeight: 700 }}>{label}</span>
              <span style={{ color: colors.chevron }}>←</span>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 16px', borderBottom: '1px solid #f1e9db' }}>
            <span style={{ fontSize: 14.5, fontWeight: 700 }}>اللغة</span>
            <span style={{ fontSize: 13, color: colors.textMuted, fontWeight: 700 }}>العربية</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 16px' }}>
            <span style={{ fontSize: 14.5, fontWeight: 700 }}>المساعدة والدعم</span>
            <span style={{ color: colors.chevron }}>←</span>
          </div>
        </div>
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto' }}>
        <BottomNav current={screen} onTap={onNav} />
      </div>
    </div>
  );
}
