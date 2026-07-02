import { colors } from '../theme';
import type { CategoryDTO, ScreenName } from '../types';
import BottomNav from '../components/BottomNav';

export default function HomeScreen({
  catalog,
  onToRegion,
  onSelectCat,
  onViewPortfolio,
  screen,
  onNav,
}: {
  catalog: CategoryDTO[] | null;
  onToRegion: () => void;
  onSelectCat: (key: string) => void;
  onViewPortfolio: (key: string) => void;
  screen: ScreenName;
  onNav: (s: ScreenName) => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 20px 14px 20px', background: colors.cream }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 12.5, color: colors.textMuted, fontWeight: 600 }}>أهلاً بك في</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 2 }}>
              <div style={{ width: 26, height: 26, borderRadius: 8, background: colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 900, color: '#fff' }}>
                د
              </div>
              <span style={{ fontSize: 20, fontWeight: 900 }}>دِيار</span>
            </div>
          </div>
          <button
            onClick={onToRegion}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: colors.card,
              border: `1px solid ${colors.borderAlt}`,
              padding: '8px 13px',
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 700,
              color: colors.textBrown,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 999, background: colors.green, display: 'inline-block' }} />
            الرياض
            <span style={{ color: colors.chevron, fontSize: 15 }}>‹</span>
          </button>
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '6px 20px 96px' }}>
        <h2 style={{ fontSize: 23, fontWeight: 900, margin: '14px 2px 4px' }}>اختر فئة الخدمة</h2>
        <p style={{ fontSize: 13.5, color: colors.textMuted, margin: '0 2px 18px', lineHeight: 1.7 }}>
          ثلاث فئات فقط — اختر ما يناسب مشروعك وسنحوّلك لأفضل مختص.
        </p>
        {!catalog ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: colors.textFaint, fontSize: 13 }}>...جارٍ التحميل</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {catalog.map((c) => (
              <div key={c.key} style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 28px rgba(76,58,30,.07)' }}>
                <div style={{ height: 158, position: 'relative', overflow: 'hidden' }}>
                  <img src={c.imageUrl} alt={c.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '16px 17px 17px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: 19, fontWeight: 900, margin: 0 }}>{c.name}</h3>
                    <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: 10, color: colors.textFaint, border: `1px solid ${colors.borderAlt}`, padding: '3px 8px', borderRadius: 6 }}>
                      {c.tag}
                    </span>
                  </div>
                  <p style={{ fontSize: 13.5, color: colors.textMuted, margin: '7px 0 14px', lineHeight: 1.7 }}>{c.description}</p>
                  <button
                    onClick={() => onViewPortfolio(c.key)}
                    style={{
                      display: 'flex',
                      gap: 8,
                      overflow: 'auto',
                      margin: '0 -2px 15px',
                      padding: '0 2px 2px',
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      width: '100%',
                    }}
                    aria-label={`معرض أعمال ${c.name}`}
                  >
                    {c.subcategories.slice(0, 4).map((s) => (
                      <img key={s.name} src={s.imageUrl} alt="" style={{ flex: '0 0 92px', width: 92, height: 66, borderRadius: 12, objectFit: 'cover' }} />
                    ))}
                  </button>
                  <button
                    onClick={() => onSelectCat(c.key)}
                    style={{ width: '100%', background: colors.textDark, color: colors.cream, border: 'none', borderRadius: 14, padding: 14, fontFamily: 'inherit', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}
                  >
                    اختيار {c.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, maxWidth: 480, margin: '0 auto' }}>
        <BottomNav current={screen} onTap={onNav} />
      </div>
    </div>
  );
}
