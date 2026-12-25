import React from 'react';
import { cn } from '@/lib/utils';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className }) => {
  const sizes = {
    sm: 'text-base sm:text-lg',
    md: 'text-lg sm:text-[21px]',
    lg: 'text-2xl sm:text-[28px]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-baseline font-sans font-bold uppercase tracking-[0.06em] leading-none whitespace-nowrap select-none',
        sizes[size],
        className
      )}
    >
      <span className="text-text-primary">CYBER</span>
      <span className="text-primary">SHIELD</span>
    </span>
  );
};
