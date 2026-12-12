import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'outline' | 'muted' | 'navy' | 'plain' | 'darken';
type ButtonSize = 'md' | 'popup' | 'wide' | 'form' | 'bare';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** md: form Back/Continue. popup: the Submitted popup buttons. wide: Download PDF on the guides. form: admin popup actions (width from className). */
  size?: ButtonSize;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:brightness-110',
  outline: 'bg-white text-navy hover:bg-card',
  muted: 'bg-panel-grey/72 text-navy hover:bg-panel-grey',
  navy: 'bg-navy text-white hover:brightness-125',
  plain: 'bg-white text-legend-ink/80 hover:bg-card',
  /** Blue that turns navy on hover (Figma: Submit Request / Done). */
  darken: 'bg-primary text-white hover:bg-navy',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'h-control min-w-32 border border-navy/40 px-6 type-button shadow-raised',
  popup: 'flex h-control w-55.75 items-center justify-center gap-2.5 type-button',
  wide: 'flex h-control w-70.25 items-center justify-center gap-3 type-button shadow-raised',
  /** No size of its own: height, width and text come from className. */
  bare: 'flex items-center justify-center',
  form: 'flex h-control items-center justify-center rounded-field border-[0.5px] border-black/17 type-button shadow-raised',
};

/** Rounded action button (Figma: Continue / Back, Copy Reference / Track Status). */
export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-[var(--btn-radius)] transition disabled:cursor-not-allowed disabled:opacity-50 ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
