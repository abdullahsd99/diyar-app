import { HERO_IMG } from '../data';

export default function RegionScreen({ onEnterRiyadh }: { onEnterRiyadh: () => void }) {
  return (
    <div
      style={{
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg,#241d15 0%,#3a2c1c 46%,#2c2114 100%)',
        color: '#f7f1e8',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'repeating-linear-gradient(115deg,rgba(176,122,74,.10) 0 2px,transparent 2px 26px)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 30px', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'auto', paddingTop: 40 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#b07a4a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, color: '#fff' }}>
            د
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: 0.5 }}>دِيار</div>
        </div>
        <div style={{ margin: '0 0 30px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#c8a882', letterSpacing: 1, marginBottom: 14 }}>منصّة الخدمات المنزلية المخصّصة</div>
          <h1 style={{ fontSize: 38, lineHeight: 1.25, fontWeight: 900, margin: '0 0 14px' }}>
            أثاث خشبي،
            <br />
            رخام، وحديد
            <br />
            حسب طلبك
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.85, color: '#d8c9b3', margin: 0, maxWidth: 300 }}>
            اختر منطقتك لعرض أفضل الورش والموردين المعتمدين بالقرب منك.
          </p>
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#c8a882', marginBottom: 12 }}>اختر المنطقة</div>
        <button
          onClick={onEnterRiyadh}
          style={{
            width: '100%',
            border: '1px solid rgba(200,168,130,.35)',
            background: 'rgba(247,241,232,.06)',
            backdropFilter: 'blur(6px)',
            borderRadius: 22,
            padding: 0,
            overflow: 'hidden',
            cursor: 'pointer',
            textAlign: 'right',
            color: 'inherit',
            fontFamily: 'inherit',
            boxShadow: '0 16px 40px rgba(0,0,0,.3)',
          }}
        >
          <div style={{ height: 134, position: 'relative', overflow: 'hidden' }}>
            <img src={HERO_IMG} alt="الرياض" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(36,29,21,.1),rgba(36,29,21,.5))' }} />
            <span style={{ position: 'absolute', top: 12, left: 12, fontSize: 11, fontWeight: 800, color: '#101010', background: '#c8a35b', padding: '5px 12px', borderRadius: 999 }}>
              متوفر الآن
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px' }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#f7f1e8' }}>الرياض</div>
              <div style={{ fontSize: 12.5, color: '#c8b79f', marginTop: 3 }}>أكثر من ٤٠ ورشة ومورد معتمد</div>
            </div>
            <div style={{ width: 38, height: 38, borderRadius: 999, background: '#b07a4a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20 }}>‹</div>
          </div>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '18px 2px 0', color: '#a08d72', fontSize: 12 }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: '#6b5c45', display: 'inline-block' }} />
          نخدم حالياً مدينة الرياض فقط — مناطق أخرى قريباً
        </div>
        <div style={{ marginTop: 'auto', paddingBottom: 40 }} />
      </div>
    </div>
  );
}
