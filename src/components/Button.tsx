import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { usePalette } from '~/hooks';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'sage';
  size?: 's' | 'm';
  fullWidth?: boolean;
  icon?: ReactNode;
}

export const Button = ({
  title,
  variant = 'primary',
  size = 'm',
  fullWidth = false,
  icon,
  style,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) => {
  const palette = usePalette();

  const backgroundMap = {
    primary: palette.accent,
    secondary: palette.card,
    ghost: 'transparent',
    sage: palette.sageTint,
  };

  const borderMap = {
    primary: palette.accent,
    secondary: palette.borderStrong,
    ghost: palette.border,
    sage: palette.sageBorder,
  };

  const colorMap = {
    primary: palette.onAccent,
    secondary: palette.ink,
    ghost: palette.inkMuted,
    sage: palette.sage,
  };

  return (
    <button
      type={type}
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        width: fullWidth ? '100%' : undefined,
        padding: size === 's' ? '7px 12px' : '11px 18px',
        fontSize: size === 's' ? '0.8rem' : '0.9rem',
        fontWeight: 700,
        borderRadius: '10px',
        border: `1px solid ${borderMap[variant]}`,
        background: backgroundMap[variant],
        color: colorMap[variant],
        opacity: disabled ? 0.48 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'transform 0.14s ease, opacity 0.14s ease, background 0.14s ease',
        ...style,
      }}
      {...rest}
    >
      {icon}
      <span>{title}</span>
    </button>
  );
};
