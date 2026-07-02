import { colors } from '../theme';
import BottomNav from '../components/BottomNav';
import type { RequestDTO, ScreenName } from '../types';

export default function MyRequestsScreen({
  myRequests,
  screen,
  onToHome,
  onOpenRequest,
  onNav,
}: {
  myRequests: RequestDTO[];
  screen: ScreenName;
  onToHome: () => void;
  onOpenRequest: (id: string) => void;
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
        <div style={{ fontSize: 23, fontWeight: 900 }}>طلباتي</div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 20px 96px' }}>
        {myRequests.length === 0 && (
          <div style={{ textAlign: 'center', color: colors.textFaint, fontSize: 13, padding: '40px 0' }}>لا توجد طلبات بعد — ابدأ من الرئيسية.</div>
        )}
        {myRequests.map((r) => (
          <button
            key={r.id}
            onClick={() => onOpenRequest(r.id)}
            style={{ width: '100%', textAlign: 'right', background: colors.card, border: '1px solid #d9c9ab', borderRadius: 18, padding: 15, cursor: 'pointer', fontFamily: 'inherit', marginBottom: 12, boxShadow: '0 8px 20px rgba(76,58,30,.07)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
              <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: colors.textFaint }}>{r.requestNo}</span>
              <span style={{ fontSize: 11, fontWeight: 800, color: colors.tagBadgeText, background: colors.tagBadgeBg, padding: '4px 11px', borderRadius: 999 }}>{r.statusLabel}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src={r.subcategory?.imageUrl} alt="" style={{ width: 52, height: 52, borderRadius: 13, objectFit: 'cover', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15.5, fontWeight: 900 }}>
                  {r.subcategory?.name} · {r.category?.name}
                </div>
                <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 3 }}>{r.supplier ? r.supplier.name : 'بانتظار التعيين'}</div>
              </div>
              <span style={{ color: colors.chevron, fontSize: 20 }}>←</span>
            </div>
          </button>
        ))}
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto' }}>
        <BottomNav current={screen} onTap={onNav} />
      </div>
    </div>
  );
}
