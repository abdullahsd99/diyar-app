import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';
import type { CategoryDTO } from '../types';

export default function PortfolioScreen({ category, onBack }: { category: CategoryDTO; onBack: () => void }) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle="معرض الأعمال" title={category.name} />
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 24px' }}>
        <p style={{ fontSize: 13.5, color: colors.textMuted, margin: '0 0 16px', lineHeight: 1.7 }}>
          نماذج تنفيذ سابقة في فئة {category.name} فقط — لكل فئة معرضها الخاص.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {category.subcategories.map((p) => (
            <div key={p.name} style={{ borderRadius: 16, overflow: 'hidden', background: colors.card, border: `1px solid ${colors.border}` }}>
              <div style={{ height: 120, overflow: 'hidden' }}>
                <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </div>
              <div style={{ padding: '10px 11px', fontSize: 13, fontWeight: 800 }}>{p.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
