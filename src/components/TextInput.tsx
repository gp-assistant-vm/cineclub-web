import type { InputHTMLAttributes } from 'react';
import { usePalette } from '~/hooks';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const TextInput = ({ label, hint, error, style, id, ...rest }: TextInputProps) => {
  const palette = usePalette();
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <label htmlFor={inputId} style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: palette.ink }}>{label}</span>
      )}
      <input
        id={inputId}
        style={{
          width: '100%',
          background: palette.card,
          border: `1px solid ${error ? palette.error : palette.border}`,
          borderRadius: '10px',
          padding: '10px 12px',
          color: palette.ink,
          fontSize: '0.92rem',
          outline: 'none',
          ...style,
        }}
        {...rest}
      />
      {error && <span style={{ fontSize: '0.74rem', color: palette.error }}>{error}</span>}
      {!error && hint && <span style={{ fontSize: '0.74rem', color: palette.inkMuted }}>{hint}</span>}
    </label>
  );
};
