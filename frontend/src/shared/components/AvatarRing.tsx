import React from 'react';
import { cn } from '@/shared/utils/cn';

interface AvatarRingProps {
  children: React.ReactNode;
  className?: string;
}

export const AvatarRing: React.FC<AvatarRingProps> = ({ children, className }) => (
  <div className={cn('shrink-0 rounded-full bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)] p-[2px]', className)}>
    <div className="rounded-full bg-surface p-[2px]">{children}</div>
  </div>
);
