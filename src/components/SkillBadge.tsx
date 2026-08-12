import React from 'react';
import {
  Sparkles,
  Trophy,
  Zap,
  Crown,
  Flame,
  Award,
  Shield,
  Star
} from 'lucide-react';
import { SkillLevel } from '../types';

interface SkillBadgeProps {
  level?: SkillLevel | string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showTooltip?: boolean;
  className?: string;
}

export const SkillBadge: React.FC<SkillBadgeProps> = ({
  level = 'Intermediate',
  size = 'md',
  showIcon = true,
  showTooltip = true,
  className = ''
}) => {
  const normalizedLevel = (level || 'Intermediate').trim().toLowerCase();

  let label = 'Intermediate';
  let badgeConfig = {
    bg: 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100',
    iconBg: 'bg-amber-500 text-white',
    icon: Trophy,
    description: 'Level 2 • Consistent rallies & active matchplay',
    dots: 2,
    gradient: 'from-amber-500 to-orange-500',
  };

  if (normalizedLevel.includes('begin')) {
    label = 'Beginner';
    badgeConfig = {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100',
      iconBg: 'bg-emerald-600 text-white',
      icon: Sparkles,
      description: 'Level 1 • Learning basics & recreational play',
      dots: 1,
      gradient: 'from-emerald-500 to-teal-500',
    };
  } else if (normalizedLevel.includes('intermed')) {
    label = 'Intermediate';
    badgeConfig = {
      bg: 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100',
      iconBg: 'bg-amber-500 text-white',
      icon: Trophy,
      description: 'Level 2 • Consistent rallies & active matchplay',
      dots: 2,
      gradient: 'from-amber-500 to-orange-500',
    };
  } else if (normalizedLevel.includes('advanc')) {
    label = 'Advanced';
    badgeConfig = {
      bg: 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100',
      iconBg: 'bg-indigo-600 text-white',
      icon: Zap,
      description: 'Level 3 • High accuracy, strategy & speed',
      dots: 3,
      gradient: 'from-indigo-600 to-blue-600',
    };
  } else if (normalizedLevel.includes('pro')) {
    label = 'Professional';
    badgeConfig = {
      bg: 'bg-slate-900 text-amber-300 border-amber-400/40 hover:border-amber-400 shadow-xs',
      iconBg: 'bg-amber-400 text-slate-950 font-black',
      icon: Crown,
      description: 'Level 4 • Semi-pro/tournament competitive player',
      dots: 4,
      gradient: 'from-amber-400 to-amber-600',
    };
  }

  const IconComponent = badgeConfig.icon;

  // Size styling
  let padding = 'px-2.5 py-1 text-xs';
  let iconSize = 'w-3 h-3';
  let dotSize = 'w-1 h-1';

  if (size === 'xs') {
    padding = 'px-1.5 py-0.5 text-[10px]';
    iconSize = 'w-2.5 h-2.5';
    dotSize = 'w-0.5 h-0.5';
  } else if (size === 'sm') {
    padding = 'px-2 py-0.5 text-[11px]';
    iconSize = 'w-3 h-3';
    dotSize = 'w-1 h-1';
  } else if (size === 'lg') {
    padding = 'px-3.5 py-1.5 text-sm font-extrabold';
    iconSize = 'w-4 h-4';
    dotSize = 'w-1.5 h-1.5';
  }

  return (
    <div
      title={showTooltip ? `${label} Player: ${badgeConfig.description}` : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold transition-all duration-150 select-none ${badgeConfig.bg} ${padding} ${className}`}
    >
      {showIcon && (
        <span className={`p-0.5 rounded-full flex items-center justify-center shrink-0 ${badgeConfig.iconBg}`}>
          <IconComponent className={iconSize} />
        </span>
      )}

      <span className="font-display tracking-tight whitespace-nowrap">{label}</span>

      {/* Level indicators */}
      <div className="flex items-center gap-0.5 ml-0.5 opacity-80">
        {[1, 2, 3, 4].map((dot) => (
          <span
            key={dot}
            className={`rounded-full transition-all ${dotSize} ${
              dot <= badgeConfig.dots
                ? label === 'Professional' ? 'bg-amber-400' : 'bg-current'
                : 'bg-slate-300/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
