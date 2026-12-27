import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Text } from './Text';

export interface BottomSheetModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  wide?: boolean;
  children: ReactNode;
}

export const BottomSheetModal = ({
  open,
  onClose,
  title,
  eyebrow,
  wide = false,
  children,
}: BottomSheetModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`cc-modal-dialog ${wide ? 'wide' : ''}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="cc-modal-card">
        <div className="cc-modal-header">
          <div>
            {eyebrow && (
              <Text variant="eyebrow" accent style={{ marginBottom: '2px' }}>
                {eyebrow}
              </Text>
            )}
            <Text variant="h2">{title}</Text>
          </div>
          <button type="button" className="cc-icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="cc-modal-body">{children}</div>
      </div>
    </dialog>
  );
};
