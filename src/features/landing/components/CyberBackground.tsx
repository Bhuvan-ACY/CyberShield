import React from 'react';
import { LetterGlitch } from '@/components/ui/LetterGlitch';
import { useTheme } from '@/features/theme';

export interface CyberBackgroundProps {
  scrollProgress?: number;
  centerFade?: number;
  edgeFade?: number;
  opacity?: number;
  glitchAmount?: number;
  speed?: number;
  interactive?: boolean;
}

export const CyberBackground: React.FC<CyberBackgroundProps> = ({
  centerFade = 0.45,
  edgeFade = 0.25,
  opacity,
  glitchAmount = 0.35,
  speed = 0.7,
  interactive = true,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const effectiveOpacity = opacity ?? (isDark ? 0.35 : 0.18);
  const glitchColors = isDark
    ? ['#ffffff', '#34d399', '#38bdf8']
    : ['#0284c7', '#059669', '#18181b'];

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
            ? 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(60,60,60,0.25),rgba(0,0,0,1))]'
            : 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(220,220,230,0.4),rgba(255,255,255,1))]'
        }`}
      />

      {/* Cyber Letter Glitch Canvas */}
      <div className="absolute inset-0" style={{ opacity: effectiveOpacity }}>
        <LetterGlitch
          glitchColors={glitchColors}
          lightMode={!isDark}
          glitchAmount={glitchAmount}
          speed={speed}
          flow={0.45}
          centerFade={centerFade}
          edgeFade={edgeFade}
          baseOpacity={isDark ? 0.1 : 0.06}
          spacing={0.55}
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
