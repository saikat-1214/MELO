import React from 'react';
import { Activity, BookOpen, Coffee, Compass, Gamepad2, Sparkles, type LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  activity: Activity,
  'book-open': BookOpen,
  coffee: Coffee,
  compass: Compass,
  'gamepad-2': Gamepad2,
  sparkles: Sparkles,
};

interface CategoryIconProps {
  icon?: string | null;
  className?: string;
}

// Categories store a lucide icon name; fallback data may use an emoji instead.
export const CategoryIcon: React.FC<CategoryIconProps> = ({ icon, className }) => {
  if (!icon) return null;
  const Icon = CATEGORY_ICONS[icon];
  if (Icon) {
    return <Icon aria-hidden="true" className={cn('inline-block h-3.5 w-3.5 shrink-0 align-[-2px]', className)} />;
  }
  return <span aria-hidden="true" className={className}>{icon}</span>;
};
