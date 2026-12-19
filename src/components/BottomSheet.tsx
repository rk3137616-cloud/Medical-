import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = 'lg:max-w-lg',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0b1a2b]/45 backdrop-blur-[2px] lg:items-center lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[90dvh] w-full flex-col rounded-t-3xl bg-white shadow-2xl transition-transform lg:rounded-2xl ${maxWidthClass}`}
      >
        {/* Android bottom sheet drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 lg:hidden">
          <div className="h-1 w-10 rounded-full bg-[#cbd8e3]" />
        </div>

        <div className="flex items-start justify-between gap-4 border-b border-[#e3ebf2] px-5 py-3.5 lg:px-6 lg:py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold tracking-tight text-[#0b1a2b] lg:text-lg">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-[#5b7285]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#5b7285] transition-colors hover:bg-[#f5f8fb] hover:text-[#0b1a2b] focus-visible:outline-2 focus-visible:outline-[#0d9488]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto px-5 py-4 lg:px-6">
          {children}
        </div>

        {footer && (
          <div className="pb-safe border-t border-[#e3ebf2] bg-[#fbfdff] px-5 py-3.5 lg:rounded-b-2xl lg:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
