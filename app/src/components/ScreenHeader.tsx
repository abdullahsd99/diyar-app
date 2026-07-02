import type { CSSProperties, ReactNode } from 'react';
import { colors } from '../theme';

const headerStyle: CSSProperties = {
  padding: '20px 18px 14px',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  background: colors.cream,
  borderBottom: `1px solid ${colors.creamAlt}`,
  flexShrink: 0,
};

const backBtnStyle: CSSProperties = {
  width: 38,
  height: 38,
  borderRadius: 12,
  border: `1px solid ${colors.borderAlt}`,
  background: colors.card,
  color: colors.textBrown,
  fontSize: 19,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

export default function ScreenHeader({
  onBack,
  subtitle,
  title,
  extra,
}: {
  onBack: () => void;
  subtitle: ReactNode;
  title: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div style={headerStyle}>
      <button onClick={onBack} style={backBtnStyle} aria-label="رجوع">
        →
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, color: colors.textMuted, fontWeight: 600 }}>{subtitle}</div>
        <div style={{ fontSize: 19, fontWeight: 900 }}>{title}</div>
      </div>
      {extra}
    </div>
  );
}
