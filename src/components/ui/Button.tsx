import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#D9B77D] text-[#081522] border border-[#D9B77D] hover:bg-[#E7CCA0] active:bg-[#C6A266] font-semibold',
  secondary:
    'bg-[#142C44]/75 text-[#F5F0E6] border border-[#D9B77D]/45 hover:border-[#D9B77D] hover:bg-[#1B3854]',
  ghost:
    'bg-transparent text-[#F5F0E6] border border-transparent hover:border-[#D9B77D]/35 hover:bg-[#142C44]/50',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-xs tracking-wider',
  md: 'px-4 py-2.5 text-sm tracking-wide',
  lg: 'px-6 py-3 text-sm tracking-widest uppercase',
};

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[3px] transition-colors duration-200 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
    </button>
  );
}

export interface ImmersiveNavButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  eyebrow: string;
  label: string;
  meta?: string;
  accent?: 'gold' | 'mexico' | 'peru' | 'nature';
}

const ACCENT_BORDER: Record<
  NonNullable<ImmersiveNavButtonProps['accent']>,
  string
> = {
  gold: 'border-[#D9B77D]/40 hover:border-[#D9B77D]',
  mexico: 'border-[#D48C54]/45 hover:border-[#D48C54]',
  peru: 'border-[#D9B77D]/45 hover:border-[#E7CCA0]',
  nature: 'border-[#3B8C66]/45 hover:border-[#48B882]',
};

export function ImmersiveNavButton({
  eyebrow,
  label,
  meta,
  accent = 'gold',
  className = '',
  type = 'button',
  ...rest
}: ImmersiveNavButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={`group flex w-full items-center justify-between gap-4 rounded-[3px] border bg-[#081522]/80 px-5 py-4 text-left transition-colors duration-200 hover:bg-[#142C44]/85 cursor-pointer ${ACCENT_BORDER[accent]} ${className}`}
      {...rest}
    >
      <span className="flex flex-col gap-1">
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D9B77D]">
          {eyebrow}
        </span>
        <span className="font-display text-lg font-medium text-[#F5F0E6]">
          {label}
        </span>
        {meta && <span className="text-xs text-[#C8C1B4]">{meta}</span>}
      </span>
      <ArrowRight
        className="h-5 w-5 shrink-0 text-[#D9B77D] transition-transform duration-200 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </button>
  );
}
