import React from 'react';
import { LetterGlitch } from '@/components/ui/LetterGlitch';
import { useTheme } from '@/features/theme';

export interface CyberBackgroundProps {
  scrollProgress?: number;
  centerFade?: number;
  edgeFade?: number;
  opacity?: number;
  density?: number;
  spacing?: number;
  glitchAmount?: number;
  speed?: number;
  smooth?: boolean;
  interactive?: boolean;
}

export const CyberBackground: React.FC<CyberBackgroundProps> = ({
  centerFade = 0.2,
  edgeFade = 0.15,
  opacity,
  density = 0.42,
  spacing = 0.9,
  glitchAmount = 0.55,
  speed = 0.85,
  smooth = true,
  interactive = true,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const effectiveOpacity = opacity ?? (isDark ? 0.95 : 0.6);
  const glitchColors = isDark
    ? ['#ffffff', '#34d399', '#38bdf8', '#10b981', '#a7f3d0']
    : ['#0284c7', '#059669', '#18181b', '#0d9488'];

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${
        isDark ? 'bg-black' : 'bg-canvas'
      }`}
      aria-hidden="true"
    >
      {/* Dark / Light Ambient Radial Gradient */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(60,60,60,0.22),rgba(0,0,0,1))]'
            : 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(220,220,230,0.4),rgba(255,255,255,1))]'
        }`}
      />

      {/* Cyber Letter Glitch Canvas */}
      <div className="absolute inset-0" style={{ opacity: effectiveOpacity }}>
        <LetterGlitch
          glitchColors={glitchColors}
          baseColor={isDark ? '#e4e4e7' : '#18181b'}
          lightMode={!isDark}
          glitchAmount={glitchAmount}
          speed={speed}
          smooth={smooth}
          flow={0.5}
          centerFade={centerFade}
          edgeFade={edgeFade}
          density={density}
          spacing={spacing}
          baseOpacity={isDark ? 0.28 : 0.16}
          clickEffect="tear"
          interactive={interactive}
        />
      </div>

      {/* Atmospheric Subtle Architectural Grid */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'opacity-[0.045] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)]'
            : 'opacity-[0.035] bg-[linear-gradient(to_right,#000000_1px,transparent_1px),linear-gradient(to_bottom,#000000_1px,transparent_1px)]'
        } bg-[size:5rem_5rem] pointer-events-none`}
      />

      {/* Horizon Ambient Arc */}
      <div
        className={`absolute -bottom-32 left-1/2 -translate-x-1/2 w-[120vw] h-[380px] ${
          isDark
            ? 'bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(255,255,255,0.05),transparent_70%)]'
            : 'bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(0,0,0,0.03),transparent_70%)]'
        } pointer-events-none`}
      />

      {/* Depth Vignette for Dark Mode */}
      {isDark && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] bg-[radial-gradient(circle,rgba(255,255,255,0.03)_0%,transparent_70%)] blur-3xl pointer-events-none" />
      )}
    </div>
  );
};
