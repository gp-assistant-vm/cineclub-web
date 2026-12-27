import { usePalette } from '~/hooks';

export interface StatusStampProps {
  label: string;
  tone?: 'accent' | 'sage' | 'danger' | 'neutral';
}

export const StatusStamp = ({ label, tone = 'accent' }: StatusStampProps) => {
  const palette = usePalette();

  const toneMap = {
    accent: { bg: palette.accentTint, color: palette.accent, border: 'rgba(245, 197, 24, 0.35)' },
    sage: { bg: palette.sageTint, color: palette.sage, border: palette.sageBorder },
    danger: { bg: palette.reserved, color: palette.error, border: palette.reservedBorder },
    neutral: { bg: palette.well, color: palette.inkMuted, border: palette.border },
  };

  const t = toneMap[tone];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 8px',
        borderRadius: '999px',
        fontSize: '0.68rem',
        fontWeight: 700,
        letterSpacing: '0.04em',
        background: t.bg,
        color: t.color,
        border: `1px solid ${t.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
};
