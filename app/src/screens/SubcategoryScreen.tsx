import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';
import type { CategoryDTO } from '../types';

export default function SubcategoryScreen({
  category,
  onBack,
  onSelectSub,
}: {
  category: CategoryDTO;
  onBack: () => void;
  onSelectSub: (name: string) => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`${category.name} · اختر نوع الخدمة`} title="ماذا تريد أن تنفّذ؟" />
      <div style={{ flex: 1, overflow: 'auto', padding: '14px 18px 24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {category.subcategories.map((s) => (
            <button
              key={s.name}
              onClick={() => onSelectSub(s.name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 13,
                width: '100%',
                textAlign: 'right',
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: 18,
                padding: 11,
                cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: '0 6px 16px rgba(76,58,30,.05)',
              }}
            >
              <img src={s.imageUrl} alt={s.name} style={{ width: 66, height: 66, borderRadius: 13, flexShrink: 0, objectFit: 'cover' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: colors.textDark }}>{s.name}</div>
                <div style={{ fontSize: 12.5, color: colors.textMuted, marginTop: 3, lineHeight: 1.6 }}>{s.description}</div>
              </div>
              <span style={{ color: colors.chevron, fontSize: 20 }}>←</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
