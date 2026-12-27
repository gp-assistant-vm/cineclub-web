import type { HTMLAttributes, ReactNode } from 'react';
import { usePalette } from '~/hooks';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'eyebrow';
  muted?: boolean;
  accent?: boolean;
  children: ReactNode;
}

export const Text = ({
  variant = 'body',
  muted = false,
  accent = false,
  children,
  style,
  ...rest
}: TextProps) => {
  const palette = usePalette();
  const color = accent ? palette.accent : muted ? palette.inkMuted : palette.ink;

  const variantStyles: Record<NonNullable<TextProps['variant']>, React.CSSProperties> = {
    h1: { fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 },
    h2: { fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.01em', margin: 0 },
    h3: { fontSize: '0.96rem', fontWeight: 700, margin: 0 },
    body: { fontSize: '0.9rem', fontWeight: 400, margin: 0 },
    caption: { fontSize: '0.76rem', fontWeight: 500, margin: 0 },
    eyebrow: {
      fontSize: '0.68rem',
      fontWeight: 700,
      letterSpacing: '0.09em',
      textTransform: 'uppercase',
      margin: 0,
    },
  };

  const Tag = variant === 'h1' ? 'h1' : variant === 'h2' ? 'h2' : variant === 'h3' ? 'h3' : 'p';

  return (
    <Tag style={{ color, ...variantStyles[variant], ...style }} {...rest}>
      {children}
    </Tag>
  );
};
