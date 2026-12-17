import React, { useState } from 'react';
import {
  Atom,
  BookOpen,
  Calculator,
  Dna,
  FlaskConical,
  Globe,
  History,
  Microscope,
  Sparkles,
} from 'lucide-react';
import type { AppIconTheme, SubjectItem } from '../types/rl';

export const RL_ASSETS = {
  globeLogo: '/src/assets/images/rl_globe_logo_1797508792462.jpg',
  rileyMascot: '/src/assets/images/riley_mascot_1797508794335.jpg',
  macbethHero: '/src/assets/images/macbeth_hero_1797508794299.jpg',
  buzzOffBanner: '/src/assets/images/buzz_off_banner_1797508794762.jpg',
  megamindBanner: '/src/assets/images/megamind_banner_1797508793977.jpg',
};

export const SafeAssetImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0056D2] to-[#1D7AFC] text-white p-3 ${className}`}
      >
        <Sparkles className="w-6 h-6 mb-1 opacity-90" />
        <span className="text-xs font-semibold text-center leading-tight">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const SubjectIcon: React.FC<{
  iconKey: SubjectItem['iconKey'];
  className?: string;
}> = ({ iconKey, className = 'w-6 h-6' }) => {
  switch (iconKey) {
    case 'maths':
      return <Calculator className={className} />;
    case 'biology':
      return <Dna className={className} />;
    case 'chemistry':
      return <FlaskConical className={className} />;
    case 'physics':
      return <Atom className={className} />;
    case 'science':
      return <Microscope className={className} />;
    case 'english':
      return <BookOpen className={className} />;
    case 'history':
      return <History className={className} />;
    case 'geography':
      return <Globe className={className} />;
  }
};

export const BrandHeaderLockup: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 shrink-0">
    <SafeAssetImage
      src={RL_ASSETS.globeLogo}
      alt="Resourceful Learning"
      className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
      fallbackLabel="RL"
    />
    {!compact && (
      <span className="font-display font-bold text-[15px] tracking-tight text-[#0D1B3E] dark:text-white whitespace-nowrap shrink-0">
        Resourceful Learning
      </span>
    )}
  </div>
);

export const APP_ICON_THEMES: Array<{
  id: AppIconTheme;
  label: string;
  gradient: string;
  accent: string;
}> = [
  { id: 'classic', label: 'Classic RL', gradient: 'from-[#0056D2] to-[#1D7AFC]', accent: 'RL' },
  { id: 'mascot', label: 'Riley Edition', gradient: 'from-[#003F9E] to-[#0EA5E9]', accent: 'Mascot' },
  { id: 'ramadan', label: 'Ramadan', gradient: 'from-[#0F172A] to-[#1E3A8A]', accent: 'Crescent' },
  { id: 'christmas', label: 'Christmas', gradient: 'from-[#1D4ED8] to-[#0284C7]', accent: 'Winter' },
  { id: 'new_year', label: 'New Year', gradient: 'from-[#312E81] to-[#6D28D9]', accent: 'Fireworks' },
  { id: 'halloween', label: 'Halloween', gradient: 'from-[#4C1D95] to-[#EA580C]', accent: 'Autumn' },
  { id: 'easter', label: 'Easter', gradient: 'from-[#0EA5E9] to-[#10B981]', accent: 'Spring' },
  { id: 'summer', label: 'Summer', gradient: 'from-[#0284C7] to-[#F59E0B]', accent: 'Sun' },
];
