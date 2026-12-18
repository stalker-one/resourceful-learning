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
import { apiUrl } from '../utils/api';

export const RL_ASSETS = {
  appIcon: '/src/assets/images/rl_app_icon.png',
  globeLogo: '/src/assets/images/rl_globe_logo.png',
  rileyMascot: '/src/assets/images/riley_mascot.png',
  rileyAvatar: '/src/assets/images/riley_avatar.png',
  macbethHero: '/src/assets/images/eng_macbeth.png',
  engMacbeth: '/src/assets/images/eng_macbeth.png',
  engRomeo: '/src/assets/images/eng_romeo.png',
  engTempest: '/src/assets/images/eng_tempest.png',
  engCarol: '/src/assets/images/eng_carol.png',
  engPride: '/src/assets/images/eng_pride.png',
  engInspector: '/src/assets/images/eng_inspector.png',
  buzzOffBanner: '/src/assets/images/buzz_off_banner.png',
  megamindBanner: '/src/assets/images/megamind_banner.png',
  wordShiftBanner: '/src/assets/images/word_shift_banner.png',
  suspectBanner: '/src/assets/images/suspect_banner.png',
  daily5Notebook: '/src/assets/images/daily5_notebook.png',
  studyToolkit: '/src/assets/images/study_toolkit.png',
  toolTest5: '/src/assets/images/tool_test5.png',
  toolRoulette: '/src/assets/images/tool_roulette.png',
  toolGrade: '/src/assets/images/tool_grade.png',
  toolExam: '/src/assets/images/tool_exam.png',
  treasureChest: '/src/assets/images/treasure_chest.png',
  revisionMeme: '/src/assets/images/revision_meme.png',
  icons: {
    classic: '/src/assets/images/rl_app_icon.png',
    mascot: '/src/assets/images/rl_icon_mascot.png',
    ramadan: '/src/assets/images/rl_icon_ramadan.png',
    christmas: '/src/assets/images/rl_icon_christmas.png',
    new_year: '/src/assets/images/rl_icon_new_year.png',
    halloween: '/src/assets/images/rl_icon_halloween.png',
    easter: '/src/assets/images/rl_icon_easter.png',
    summer: '/src/assets/images/rl_icon_summer.png',
  } as Record<AppIconTheme, string>,
};

export const SafeAssetImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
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

export const SubjectArtworkBadge: React.FC<{
  iconKey: SubjectItem['iconKey'];
  imageUrl?: string;
  accentBg: string;
  accentText: string;
  name: string;
  boxClassName?: string;
  iconClassName?: string;
}> = ({
  iconKey,
  imageUrl,
  accentBg,
  accentText,
  name,
  boxClassName = 'w-11 h-11 rounded-2xl',
  iconClassName = 'w-5 h-5',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = imageUrl
    ? imageUrl.startsWith('/api/')
      ? apiUrl(imageUrl)
      : imageUrl
    : '';

  if (resolvedSrc && !imgFailed) {
    return (
      <div className={`${boxClassName} ${accentBg} flex items-center justify-center shrink-0 overflow-hidden p-1.5`}>
        <img
          src={resolvedSrc}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className={`${boxClassName} ${accentBg} ${accentText} flex items-center justify-center shrink-0`}>
      <SubjectIcon iconKey={iconKey} className={iconClassName} />
    </div>
  );
};

export const BrandHeaderLockup: React.FC<{
  compact?: boolean;
  stacked?: boolean;
  divider?: boolean;
  iconTheme?: AppIconTheme;
}> = ({ compact = false, stacked = true, divider = false, iconTheme }) => {
  const iconSrc = iconTheme && RL_ASSETS.icons[iconTheme] ? RL_ASSETS.icons[iconTheme] : RL_ASSETS.globeLogo;
  const isTile = Boolean(iconTheme && iconTheme !== 'classic');

  return (
    <div className="flex items-center gap-2 shrink-0 min-w-0">
      <SafeAssetImage
        src={iconSrc}
        alt="Resourceful Learning"
        className={`w-8 h-8 shrink-0 ${
          isTile ? 'rounded-xl object-cover shadow-xs' : 'object-contain'
        }`}
        fallbackLabel="RL"
      />
      {!compact && divider && (
        <span className="h-6 w-px bg-slate-200 dark:bg-slate-700 shrink-0" aria-hidden="true" />
      )}
      {!compact && (
        <div
          className={`font-display font-extrabold tracking-tight text-[#0D1B3E] dark:text-white ${
            stacked ? 'text-[13px] leading-[1.04]' : 'text-[15px] whitespace-nowrap'
          }`}
        >
          {stacked ? (
            <>
              <div>Resourceful</div>
              <div>
                Learning<sup className="text-[8px] font-bold ml-0.5 opacity-60">®</sup>
              </div>
            </>
          ) : (
            <span>Resourceful Learning</span>
          )}
        </div>
      )}
    </div>
  );
};

export const APP_ICON_THEMES: Array<{
  id: AppIconTheme;
  label: string;
  image: string;
}> = [
  { id: 'classic', label: 'Classic RL', image: RL_ASSETS.icons.classic },
  { id: 'mascot', label: 'Riley', image: RL_ASSETS.icons.mascot },
  { id: 'ramadan', label: 'Ramadan', image: RL_ASSETS.icons.ramadan },
  { id: 'christmas', label: 'Christmas', image: RL_ASSETS.icons.christmas },
  { id: 'new_year', label: 'New Year', image: RL_ASSETS.icons.new_year },
  { id: 'halloween', label: 'Halloween', image: RL_ASSETS.icons.halloween },
  { id: 'easter', label: 'Easter', image: RL_ASSETS.icons.easter },
  { id: 'summer', label: 'Summer', image: RL_ASSETS.icons.summer },
];
