import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';
import type { StarKey } from '../types';

const ROWS: { key: StarKey; label: string }[] = [
  { key: 'quality', label: 'جودة العمل' },
  { key: 'timeliness', label: 'الالتزام بموعد التسليم' },
  { key: 'communication', label: 'التواصل' },
  { key: 'matchAccuracy', label: 'دقّة مطابقة الطلب' },
];

export default function RatingScreen({
  requestNo,
  stars,
  notes,
  onSetStar,
  onNotesChange,
  onBack,
  onSubmit,
}: {
  requestNo: string;
  stars: Record<StarKey, number>;
  notes: string;
  onSetStar: (k: StarKey, v: number) => void;
  onNotesChange: (v: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`تم التسليم · ${requestNo}`} title={<span style={{ fontSize: 22 }}>قيّم الخدمة</span>} />
      <div style={{ flex: 1, overflow: 'auto', padding: '18px 18px 20px' }}>
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 18, padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {ROWS.map((r) => (
              <div key={r.key}>
                <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>{r.label}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => {
                    const on = n <= stars[r.key];
                    return (
                      <button
                        key={n}
                        onClick={() => onSetStar(r.key, n)}
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 11,
                          border: `1px solid ${colors.border}`,
                          background: on ? colors.accent : colors.card,
                          color: on ? '#fff' : '#e0d6c4',
                          fontSize: 19,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 900, color: colors.textBrown, margin: '0 2px 8px' }}>ملاحظات العميل</div>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="شارك تجربتك مع الورشة لمساعدة بقية العملاء…"
          rows={3}
          style={{
            width: '100%',
            background: colors.card,
            border: `1px solid ${colors.border}`,
            borderRadius: 16,
            padding: 14,
            fontSize: 13,
            color: colors.textDark,
            lineHeight: 1.8,
            marginBottom: 18,
            minHeight: 70,
            fontFamily: 'inherit',
            resize: 'vertical',
            outline: 'none',
          }}
        />
        <button
          onClick={onSubmit}
          style={{ width: '100%', background: colors.accent, color: '#fff', border: 'none', borderRadius: 16, padding: 16, fontFamily: 'inherit', fontSize: 16, fontWeight: 900, cursor: 'pointer', boxShadow: '0 12px 28px rgba(176,122,74,.3)' }}
        >
          إرسال التقييم
        </button>
      </div>
    </div>
  );
}
