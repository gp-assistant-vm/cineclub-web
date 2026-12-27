import type { HTMLAttributes, ReactNode } from 'react';
import { usePalette } from '~/hooks';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
  elevated?: boolean;
}

export const Card = ({
  children,
  padded = true,
  elevated = false,
  style,
  ...rest
}: CardProps) => {
  const palette = usePalette();
  return (
    <div
      style={{
        background: elevated ? palette.card : palette.surface,
        border: `1px solid ${palette.border}`,
        borderRadius: '14px',
        padding: padded ? '16px' : undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
};
