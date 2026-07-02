import type { CSSProperties } from 'react';
import { colors } from '../theme';
import type { ScreenName } from '../types';

const items: { icon: string; label: string; key: Extract<ScreenName, 'home' | 'requests' | 'account'> }[] = [
  { icon: '⌂', label: 'الرئيسية', key: 'home' },
  { icon: '▤', label: 'طلباتي', key: 'requests' },
  { icon: '◍', label: 'حسابي', key: 'account' },
];

const navStyle: CSSProperties = {
  background: 'rgba(255,253,249,.94)',
  backdropFilter: 'blur(12px)',
  borderTop: `1px solid ${colors.border}`,
  display: 'flex',
  padding: '10px 16px calc(14px + env(safe-area-inset-bottom))',
  flexShrink: 0,
};

const itemStyle: CSSProperties = {
  flex: 1,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontFamily: 'inherit',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 4,
  padding: 4,
};

export default function BottomNav({ current, onTap }: { current: ScreenName; onTap: (s: ScreenName) => void }) {
  return (
    <div style={navStyle}>
      {items.map((n) => {
        const active = current === n.key;
        const color = active ? colors.accent : colors.textFainter;
        return (
          <button key={n.key} onClick={() => onTap(n.key)} style={itemStyle}>
            <span style={{ fontSize: 20, color }}>{n.icon}</span>
            <span style={{ fontSize: 11, fontWeight: 800, color }}>{n.label}</span>
          </button>
        );
      })}
    </div>
  );
}
