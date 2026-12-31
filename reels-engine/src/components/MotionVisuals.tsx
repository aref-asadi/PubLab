import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ReelTheme, SlideVisual, SpotlightIconName } from '../types';

/**
 * Rich, colorful editorial ambient canvas (inspired by data-storytelling motion graphics,
 * with warm book-friendly color depth rather than stark monochrome B&W).
 */
export const KineticBackdrop: React.FC<{
  theme: ReelTheme;
  variant?: number;
  durationInFrames: number;
}> = ({ theme, variant = 0, durationInFrames }) => {
  const frame = useCurrentFrame();
  const safeDur = Math.max(1, durationInFrames);

  const secondary = theme.secondaryAccent || '#38BDF8';
  const orb1X = interpolate(frame, [0, safeDur], variant % 2 === 0 ? [24, 72] : [74, 26]);
  const orb1Y = interpolate(frame, [0, safeDur], [28, 42]);
  const orb2X = interpolate(frame, [0, safeDur], variant % 2 === 0 ? [78, 28] : [26, 76]);
  const orb2Y = interpolate(frame, [0, safeDur], [66, 52]);
  const breathe = 1 + Math.sin(frame / 22) * 0.06;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          width: 820,
          height: 820,
          transform: `translate(-50%, -50%) scale(${breathe})`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}2B 0%, ${theme.accent}0A 45%, transparent 72%)`,
          filter: 'blur(42px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          width: 720,
          height: 720,
          transform: `translate(-50%, -50%) scale(${2 - breathe})`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondary}24 0%, ${secondary}08 45%, transparent 72%)`,
          filter: 'blur(48px)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 40%, rgba(4, 7, 15, 0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Animated vector artwork library for `spotlight-icon` module.
 * Delivers rich editorial visual metaphors with zero external image dependencies.
 */
const AnimatedVectorScene: React.FC<{
  icon: SpotlightIconName;
  theme: ReelTheme;
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({ icon, theme, frame, fps, durationInFrames }) => {
  const secondary = theme.secondaryAccent || '#38BDF8';
  const floatY = Math.sin(frame / 14) * 10;
  const glowPulse = 0.45 + Math.abs(Math.sin(frame / 18)) * 0.45;
  const draw = interpolate(frame, [4, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const reveal = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 120 } });

  if (icon === 'gem') {
    const rays = [0, 45, 90, 135, 180, 225, 270, 315];
    const spin = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 30]);
    return (
      <svg width="560" height="520" viewBox="0 0 560 520" fill="none">
        {/* Radiating light beams */}
        <g transform={`translate(280 250) rotate(${spin})`} opacity={glowPulse * 0.7}>
          {rays.map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-140"
              x2="0"
              y2="-210"
              stroke={theme.accent}
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
        {/* Soft aura */}
        <circle cx="280" cy="250" r="150" fill={theme.accent} opacity={0.14 * glowPulse} />
        <circle cx="280" cy="250" r="105" fill={secondary} opacity={0.18 * glowPulse} />
        {/* Faceted glowing gem */}
        <g transform={`translate(0 ${floatY}) scale(${interpolate(reveal, [0, 1], [0.75, 1])})`} style={{ transformOrigin: '280px 250px' }}>
          <polygon
            points="280,105 390,195 350,340 210,340 170,195"
            fill={`${secondary}33`}
            stroke={theme.accent}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <polygon
            points="280,105 340,195 280,340 220,195"
            fill={`${theme.accent}44`}
            stroke="#F8FAFC"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polyline
            points="170,195 220,195 280,105 340,195 390,195"
            stroke="#F8FAFC"
            strokeWidth="3"
            opacity="0.85"
          />
          <line x1="220" y1="195" x2="340" y2="195" stroke="#F8FAFC" strokeWidth="3" opacity="0.9" />
          <line x1="220" y1="195" x2="210" y2="340" stroke={secondary} strokeWidth="2.5" opacity="0.7" />
          <line x1="340" y1="195" x2="350" y2="340" stroke={secondary} strokeWidth="2.5" opacity="0.7" />
        </g>
        {/* Subtle stylized hands cradle curve underneath */}
        <path
          d="M 110 375 C 165 445, 235 458, 280 458 C 325 458, 395 445, 450 375"
          stroke={secondary}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="460"
          strokeDashoffset={460 * (1 - draw)}
          opacity="0.85"
        />
        <path
          d="M 150 360 C 195 415, 245 426, 280 426 C 315 426, 365 415, 410 360"
          stroke={theme.accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="360"
          strokeDashoffset={360 * (1 - draw)}
          opacity="0.65"
        />
      </svg>
    );
  }

  if (icon === 'split-city') {
    const towerRise = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 110 } });
    const oldFade = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 18, stiffness: 120 } });
    return (
      <svg width="640" height="540" viewBox="0 0 640 540" fill="none">
        {/* TOP HALF: Futuristic luminous glass skyline */}
        <g opacity={towerRise} transform={`translate(0 ${interpolate(towerRise, [0, 1], [40, 0])})`}>
          {/* Glowing horizon behind towers */}
          <ellipse cx="320" cy="270" rx="250" ry="70" fill={theme.accent} opacity="0.16" />
          {/* Left glass tower */}
          <polygon points="120,275 120,150 180,120 180,275" fill={`${secondary}33`} stroke={secondary} strokeWidth="4" />
          <polygon points="180,120 220,145 220,275 180,275" fill={`${theme.accent}26`} stroke={theme.accent} strokeWidth="3.5" />
          {/* Center hero spire */}
          <polygon points="265,275 265,85 320,38 320,275" fill={`${theme.accent}44`} stroke={theme.accent} strokeWidth="5" />
          <polygon points="320,38 375,85 375,275 320,275" fill={`${secondary}38`} stroke="#F8FAFC" strokeWidth="4" />
          <line x1="320" y1="38" x2="320" y2="12" stroke={theme.accent} strokeWidth="5" strokeLinecap="round" />
          {/* Right sleek towers */}
          <polygon points="415,275 415,130 475,105 475,275" fill={`${secondary}33`} stroke={theme.accent} strokeWidth="4" />
          <polygon points="475,105 520,140 520,275 475,275" fill={`${theme.accent}22`} stroke={secondary} strokeWidth="3.5" />
          {/* Glowing window lines */}
          {[115, 150, 185, 220].map((y) => (
            <line key={y} x1="282" y1={y} x2="358" y2={y} stroke="#F8FAFC" strokeWidth="2.5" opacity="0.5" />
          ))}
        </g>

        {/* Luminous divider horizon */}
        <line
          x1="70"
          y1="286"
          x2="570"
          y2="286"
          stroke={theme.accent}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="500"
          strokeDashoffset={500 * (1 - draw)}
        />

        {/* BOTTOM HALF: Muted grey old smoky factories (copying the past) */}
        <g opacity={oldFade * 0.65} transform={`translate(0 ${interpolate(oldFade, [0, 1], [-18, 0])})`}>
          <rect x="100" y="385" width="95" height="90" fill={`${theme.muted}22`} stroke={theme.muted} strokeWidth="3" />
          <polygon points="100,385 130,355 130,385 162,355 162,385 195,355 195,385" fill={`${theme.muted}33`} stroke={theme.muted} strokeWidth="3" />
          {/* Smokestacks */}
          <rect x="225" y="325" width="24" height="150" fill={`${theme.muted}28`} stroke={theme.muted} strokeWidth="3" />
          <rect x="265" y="345" width="22" height="130" fill={`${theme.muted}28`} stroke={theme.muted} strokeWidth="3" />
          <rect x="315" y="375" width="110" height="100" fill={`${theme.muted}22`} stroke={theme.muted} strokeWidth="3" />
          <rect x="455" y="335" width="26" height="140" fill={`${theme.muted}28`} stroke={theme.muted} strokeWidth="3" />
          <rect x="495" y="390" width="60" height="85" fill={`${theme.muted}22`} stroke={theme.muted} strokeWidth="3" />
          {/* Drifting muted smoke puffs */}
          <circle cx={237 + Math.sin(frame / 10) * 6} cy="306" r="10" fill={theme.muted} opacity="0.4" />
          <circle cx={468 + Math.cos(frame / 10) * 6} cy="316" r="11" fill={theme.muted} opacity="0.4" />
        </g>
      </svg>
    );
  }

  if (icon === 'rocket') {
    const launchY = interpolate(reveal, [0, 1], [120, 0]) + floatY * 0.6;
    const flameScale = 0.85 + Math.abs(Math.sin(frame * 0.45)) * 0.35;
    return (
      <svg width="560" height="520" viewBox="0 0 560 520" fill="none">
        {/* Background star/grid dots */}
        {[
          [110, 120],
          [440, 100],
          [470, 260],
          [95, 310],
          [410, 390],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={i % 2 === 0 ? 5 : 3.5}
            fill={i % 2 === 0 ? theme.accent : secondary}
            opacity={0.4 + Math.abs(Math.sin(frame / 10 + i)) * 0.5}
          />
        ))}
        {/* Orbit ring */}
        <circle
          cx="280"
          cy="260"
          r="185"
          stroke={`${secondary}44`}
          strokeWidth="3"
          strokeDasharray="10 14"
        />
        {/* Rocket */}
        <g transform={`translate(280 ${250 + launchY})`}>
          {/* Exhaust flame */}
          <path
            d="M -22 75 Q 0 155 22 75 Z"
            fill={theme.accent}
            opacity="0.85"
            transform={`scale(1 ${flameScale})`}
          />
          <path
            d="M -11 75 Q 0 120 11 75 Z"
            fill="#F8FAFC"
            opacity="0.9"
            transform={`scale(1 ${flameScale})`}
          />
          {/* Fins */}
          <path d="M -42 30 L -82 82 L -36 72 Z" fill={secondary} opacity="0.85" />
          <path d="M 42 30 L 82 82 L 36 72 Z" fill={secondary} opacity="0.85" />
          {/* Body */}
          <path
            d="M 0 -135 C 46 -80, 48 15, 38 75 L -38 75 C -48 15, -46 -80, 0 -135 Z"
            fill={`${theme.surface}`}
            stroke={theme.accent}
            strokeWidth="6"
          />
          {/* Nose tip */}
          <path d="M 0 -135 C 18 -110, 26 -88, 30 -72 L -30 -72 C -26 -88, -18 -110, 0 -135 Z" fill={theme.accent} />
          {/* Window */}
          <circle cx="0" cy="-22" r="24" fill={`${secondary}44`} stroke="#F8FAFC" strokeWidth="5" />
          <circle cx="-6" cy="-28" r="6" fill="#F8FAFC" opacity="0.7" />
        </g>
      </svg>
    );
  }

  if (icon === 'monolith') {
    const rise = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 16, stiffness: 110 } });
    return (
      <svg width="560" height="520" viewBox="0 0 560 520" fill="none">
        {/* Clean architectural perspective room */}
        <rect x="130" y="75" width="300" height="330" stroke={`${secondary}55`} strokeWidth="3" />
        <line x1="40" y1="20" x2="130" y2="75" stroke={`${secondary}44`} strokeWidth="2.5" />
        <line x1="520" y1="20" x2="430" y2="75" stroke={`${secondary}44`} strokeWidth="2.5" />
        <line x1="40" y1="490" x2="130" y2="405" stroke={`${secondary}44`} strokeWidth="2.5" />
        <line x1="520" y1="490" x2="430" y2="405" stroke={`${secondary}44`} strokeWidth="2.5" />
        {/* Luminous aura */}
        <ellipse cx="280" cy="270" rx="135" ry="185" fill={theme.accent} opacity={0.18 * glowPulse} />
        {/* Standing 3D monolith */}
        <g transform={`translate(0 ${interpolate(rise, [0, 1], [60, 0])})`} opacity={rise}>
          <polygon
            points="210,120 315,100 315,435 210,415"
            fill={`${theme.accent}33`}
            stroke={theme.accent}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points="315,100 358,124 358,415 315,435"
            fill={`${secondary}38`}
            stroke="#F8FAFC"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {[150, 175, 200, 225].map((y) => (
            <line key={y} x1="230" y1={y} x2="296" y2={y - 10} stroke="#F8FAFC" strokeWidth="3.5" opacity="0.7" />
          ))}
        </g>
      </svg>
    );
  }

  if (icon === 'book') {
    return (
      <svg width="560" height="460" viewBox="0 0 560 460" fill="none">
        <circle cx="280" cy="230" r="165" fill={theme.accent} opacity={0.14 * glowPulse} />
        <g transform={`translate(0 ${floatY})`}>
          {/* Open glowing book */}
          <path
            d="M 105 140 C 175 128, 240 144, 280 180 C 320 144, 385 128, 455 140 L 455 340 C 385 328, 320 344, 280 380 C 240 344, 175 328, 105 340 Z"
            fill={`${theme.surface}`}
            stroke={theme.accent}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <line x1="280" y1="180" x2="280" y2="380" stroke="#F8FAFC" strokeWidth="5" />
          {/* Rising luminous pages / sparks */}
          <path
            d="M 145 190 C 190 185, 232 196, 256 216"
            stroke={secondary}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 145 235 C 190 230, 232 241, 256 261"
            stroke={secondary}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M 415 190 C 370 185, 328 196, 304 216"
            stroke={theme.accent}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 415 235 C 370 230, 328 241, 304 261"
            stroke={theme.accent}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.65"
          />
          {/* Floating emerald spark above spine */}
          <polygon
            points="280,68 292,102 326,114 292,126 280,160 268,126 234,114 268,102"
            fill={theme.accent}
            opacity={0.7 + glowPulse * 0.3}
          />
        </g>
      </svg>
    );
  }

  // Generic crisp geometric icons for target / lightbulb / crown / shield / compass
  return (
    <svg width="520" height="480" viewBox="0 0 520 480" fill="none">
      <circle cx="260" cy="240" r="175" fill={theme.accent} opacity={0.12 * glowPulse} />
      <circle
        cx="260"
        cy="240"
        r="155"
        stroke={secondary}
        strokeWidth="3"
        strokeDasharray="12 14"
        opacity="0.6"
      />
      <g transform={`translate(0 ${floatY})`}>
        {icon === 'target' ? (
          <>
            <circle cx="260" cy="240" r="120" stroke={secondary} strokeWidth="7" opacity="0.55" />
            <circle cx="260" cy="240" r="76" stroke={theme.accent} strokeWidth="8" opacity="0.85" />
            <circle cx="260" cy="240" r="30" fill={theme.accent} />
          </>
        ) : icon === 'shield' ? (
          <path
            d="M 260 95 L 380 142 V 245 C 380 328, 326 376, 260 402 C 194 376, 140 328, 140 245 V 142 Z"
            fill={`${theme.accent}24`}
            stroke={theme.accent}
            strokeWidth="8"
            strokeLinejoin="round"
          />
        ) : icon === 'crown' ? (
          <path
            d="M 125 320 L 105 170 L 195 230 L 260 125 L 325 230 L 415 170 L 395 320 Z"
            fill={`${theme.accent}2B`}
            stroke={theme.accent}
            strokeWidth="8"
            strokeLinejoin="round"
          />
        ) : icon === 'compass' ? (
          <>
            <circle cx="260" cy="240" r="122" stroke={secondary} strokeWidth="7" />
            <polygon points="260,145 292,240 260,335 228,240" fill={`${theme.accent}44`} stroke={theme.accent} strokeWidth="6" />
            <circle cx="260" cy="240" r="14" fill="#F8FAFC" />
          </>
        ) : (
          /* lightbulb default */
          <>
            <path
              d="M 260 105 C 198 105, 160 148, 160 202 C 160 242, 188 272, 206 298 L 214 335 H 306 L 314 298 C 332 272, 360 242, 360 202 C 360 148, 322 105, 260 105 Z"
              fill={`${theme.accent}2A`}
              stroke={theme.accent}
              strokeWidth="8"
              strokeLinejoin="round"
            />
            <line x1="222" y1="362" x2="298" y2="362" stroke={secondary} strokeWidth="8" strokeLinecap="round" />
            <line x1="236" y1="386" x2="284" y2="386" stroke={secondary} strokeWidth="8" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Center hero motion-graphics stage (visual-first, colorful, zero boxy text clutter).
 */
export const MotionGraphicStage: React.FC<{
  visual: SlideVisual;
  theme: ReelTheme;
  durationInFrames: number;
}> = ({ visual, theme, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const secondary = theme.secondaryAccent || '#38BDF8';

  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const scale = interpolate(pop, [0, 1], [0.9, 1]);
  const opacity = interpolate(pop, [0, 1], [0, 1]);

  // 1. AXIS-PROGRESS (Animated X/Y Coordinate Chart: Horizontal 1→n vs Vertical 0→1)
  if (visual.type === 'axis-progress') {
    const axisDraw = interpolate(frame, [2, 24], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const blocks = ['۱', '۲', '۳', '…', 'n'];
    const vertStart = Math.min(48, Math.round(durationInFrames * 0.42));
    const vertProgress = interpolate(frame, [vertStart, vertStart + 28], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const horizArrowProgress = interpolate(frame, [16, 44], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <svg width="780" height="580" viewBox="0 0 780 580" fill="none">
          {/* Subtle coordinate grid */}
          {[140, 240, 340, 440].map((y) => (
            <line key={y} x1="120" y1={y} x2="700" y2={y} stroke={`${theme.text}14`} strokeWidth="2" />
          ))}
          {/* Base X & Y Axes */}
          <line
            x1="120"
            y1="480"
            x2={120 + 580 * axisDraw}
            y2="480"
            stroke={`${theme.muted}AA`}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="120"
            y1="480"
            x2="120"
            y2={480 - 400 * axisDraw}
            stroke={`${theme.muted}AA`}
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Horizontal 1 -> n blocks */}
          {blocks.map((lbl, idx) => {
            const bSpring = spring({
              frame: Math.max(0, frame - (10 + idx * 6)),
              fps,
              config: { damping: 14, stiffness: 170 },
            });
            const bx = 175 + idx * 96;
            return (
              <g key={idx} opacity={bSpring} transform={`translate(0 ${interpolate(bSpring, [0, 1], [24, 0])})`}>
                <rect
                  x={bx}
                  y="390"
                  width="68"
                  height="68"
                  rx="16"
                  fill={`${secondary}33`}
                  stroke={secondary}
                  strokeWidth="3.5"
                />
                <text
                  x={bx + 34}
                  y="436"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="32"
                  fontWeight="800"
                  fontFamily="'Vazirmatn', Tahoma, sans-serif"
                >
                  {lbl}
                </text>
              </g>
            );
          })}

          {/* Horizontal arrow */}
          <line
            x1="175"
            y1="352"
            x2={175 + 455 * horizArrowProgress}
            y2="352"
            stroke={secondary}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {horizArrowProgress > 0.85 ? (
            <polyline points="612,336 634,352 612,368" stroke={secondary} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          ) : null}

          {/* Dramatic Vertical 0 -> 1 Arrow */}
          {vertProgress > 0 ? (
            <g>
              <line
                x1="120"
                y1="480"
                x2="120"
                y2={480 - 385 * vertProgress}
                stroke={theme.accent}
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle
                cx="120"
                cy={480 - 385 * vertProgress}
                r="22"
                fill={theme.accent}
                opacity="0.3"
              />
              {vertProgress > 0.85 ? (
                <polyline
                  points="96,125 120,88 144,125"
                  stroke={theme.accent}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </g>
          ) : null}

          {/* Y Label */}
          <text
            x="164"
            y="145"
            fill={theme.accent}
            fontSize="34"
            fontWeight="800"
            fontFamily="'Vazirmatn', Tahoma, sans-serif"
            opacity={vertProgress}
          >
            {visual.yLabel || 'پیشرفت عمودی (۰ به ۱)'}
          </text>

          {/* X Label */}
          <text
            x="410"
            y="542"
            textAnchor="middle"
            fill={secondary}
            fontSize="32"
            fontWeight="700"
            fontFamily="'Vazirmatn', Tahoma, sans-serif"
            opacity={horizArrowProgress}
          >
            {visual.xLabel || 'پیشرفت افقی (۱ به ∞)'}
          </text>
        </svg>
      </div>
    );
  }

  // 2. CONTRARIAN-CROWD (Grey crowd moving one way, ONE glowing emerald outlier standing apart)
  if (visual.type === 'contrarian-crowd') {
    const people = [
      { x: 95, y: 120, s: 0.85, dir: 1 },
      { x: 205, y: 110, s: 0.9, dir: 1 },
      { x: 325, y: 100, s: 0.85, dir: 1 },
      { x: 455, y: 115, s: 0.9, dir: 1 },
      { x: 575, y: 125, s: 0.85, dir: 1 },
      { x: 135, y: 245, s: 0.95, dir: 1 },
      { x: 235, y: 255, s: 0.9, dir: 1 },
      { x: 475, y: 250, s: 0.95, dir: 1 },
      { x: 595, y: 240, s: 0.9, dir: 1 },
      { x: 105, y: 390, s: 1.0, dir: 1 },
      { x: 225, y: 405, s: 0.95, dir: 1 },
      { x: 465, y: 400, s: 0.95, dir: 1 },
      { x: 580, y: 388, s: 1.0, dir: 1 },
    ];
    const driftX = interpolate(frame, [0, Math.max(1, durationInFrames)], [-22, 26]);
    const outlierPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 12, stiffness: 140 } });
    const ringPulse = 1 + Math.sin(frame / 10) * 0.14;

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          opacity,
        }}
      >
        <svg width="700" height="540" viewBox="0 0 700 540" fill="none">
          {/* Drifting grey conformist crowd */}
          {people.map((p, idx) => {
            const bob = Math.sin(frame / 6 + idx) * 4;
            return (
              <g
                key={idx}
                transform={`translate(${p.x + driftX * (idx % 2 === 0 ? 1 : 0.7)} ${p.y + bob}) scale(${p.s})`}
                opacity={0.34}
              >
                <circle cx="0" cy="-26" r="16" fill={theme.muted} />
                <path d="M -22 36 C -22 2, 22 2, 22 36 Z" fill={theme.muted} />
              </g>
            );
          })}

          {/* Contrarian Hero Outlier in Center */}
          <g transform={`translate(350 265) scale(${interpolate(outlierPop, [0, 1], [0.6, 1.35])})`}>
            {/* Luminous pulse rings */}
            <circle cx="0" cy="4" r={72 * ringPulse} stroke={theme.accent} strokeWidth="2.5" opacity="0.45" />
            <circle cx="0" cy="4" r={104 * (2 - ringPulse * 0.9)} stroke={secondary} strokeWidth="2" opacity="0.25" />
            <circle cx="0" cy="4" r="56" fill={theme.accent} opacity="0.18" />
            {/* Hero silhouette */}
            <circle cx="0" cy="-32" r="20" fill={theme.accent} />
            <path d="M -28 48 C -28 4, 28 4, 28 48 Z" fill={theme.accent} stroke="#F8FAFC" strokeWidth="3" />
          </g>
        </svg>

        {visual.label ? (
          <div style={{ fontSize: 32, fontWeight: 700, color: theme.accent, textAlign: 'center' }}>
            {visual.label}
          </div>
        ) : null}
      </div>
    );
  }

  // 3. COMPETITION-VS-MONOPOLY (Crowded red/muted swarm vs towering luminous emerald monolith)
  if (visual.type === 'competition-vs-monopoly') {
    const swarmShake = Math.sin(frame * 0.6) * 3;
    const pillarGrow = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 110 } });
    const swarmNodes = [
      [110, 155], [160, 130], [210, 155], [135, 195], [185, 195],
      [95, 235], [155, 240], [215, 235], [125, 280], [185, 280],
      [155, 165], [155, 215], [115, 175], [200, 175],
    ];

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          opacity,
        }}
      >
        <svg width="760" height="520" viewBox="0 0 760 520" fill="none">
          {/* LEFT: Crowded Competition Swarm fighting over tiny profit */}
          <g>
            <rect
              x="40"
              y="60"
              width="280"
              height="360"
              rx="28"
              fill="rgba(239, 68, 68, 0.08)"
              stroke="rgba(248, 113, 113, 0.45)"
              strokeWidth="2.5"
            />
            {swarmNodes.map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx + Math.cos(frame * 0.25 + i) * 6}
                cy={cy + Math.sin(frame * 0.25 + i) * 6}
                r="16"
                fill="rgba(248, 113, 113, 0.28)"
                stroke="#F87171"
                strokeWidth="2.5"
              />
            ))}
            {/* Tiny shrinking profit coin at center */}
            <circle cx={160 + swarmShake} cy="210" r="14" fill="#FBBF24" />
            {/* Tiny profit bar */}
            <rect x="95" y="345" width="130" height="16" rx="8" fill={`${theme.text}18`} />
            <rect x="95" y="345" width="22" height="16" rx="8" fill="#F87171" />
            <text
              x="180"
              y="468"
              textAnchor="middle"
              fill="#FCA5A5"
              fontSize="30"
              fontWeight="800"
              fontFamily="'Vazirmatn', Tahoma, sans-serif"
            >
              {visual.leftTitle || 'رقابت شدید'}
            </text>
          </g>

          {/* Center VS divider */}
          <text
            x="380"
            y="250"
            textAnchor="middle"
            fill={theme.muted}
            fontSize="28"
            fontWeight="800"
            fontFamily="'Vazirmatn', Tahoma, sans-serif"
          >
            VS
          </text>

          {/* RIGHT: Creative Monopoly Monolith with full profit */}
          <g>
            <rect
              x="440"
              y="60"
              width="280"
              height="360"
              rx="28"
              fill={`${theme.accent}12`}
              stroke={`${theme.accent}88`}
              strokeWidth="3"
            />
            <circle cx="580" cy="215" r="98" fill={theme.accent} opacity="0.16" />
            {/* Towering glowing emerald pillar */}
            <rect
              x="536"
              y={320 - 210 * pillarGrow}
              width="88"
              height={210 * pillarGrow}
              rx="18"
              fill={theme.accent}
              opacity="0.92"
            />
            <rect
              x="554"
              y={320 - 185 * pillarGrow}
              width="14"
              height={160 * pillarGrow}
              rx="7"
              fill="#F8FAFC"
              opacity="0.45"
            />
            {/* Full profit bar */}
            <rect x="495" y="345" width="170" height="16" rx="8" fill={`${theme.text}18`} />
            <rect x="495" y="345" width={170 * pillarGrow} height="16" rx="8" fill={theme.accent} />
            <text
              x="580"
              y="468"
              textAnchor="middle"
              fill={theme.accent}
              fontSize="30"
              fontWeight="800"
              fontFamily="'Vazirmatn', Tahoma, sans-serif"
            >
              {visual.rightTitle || 'انحصار خلاقانه'}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  // 4. BAR-CHART (Clean animated vertical bars)
  if (visual.type === 'bar-chart') {
    const bars =
      visual.bars && visual.bars.length > 0
        ? visual.bars.slice(0, 5)
        : [
            { label: 'رقبا', value: 18, highlight: false },
            { label: 'میانگین', value: 36, highlight: false },
            { label: 'انحصار', value: 94, highlight: true },
          ];

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          opacity,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 44,
            height: 400,
            padding: '0 32px',
            borderBottom: `3px solid ${theme.muted}44`,
            width: '86%',
            direction: 'rtl',
          }}
        >
          {bars.map((bar, i) => {
            const bSpring = spring({
              frame: Math.max(0, frame - i * 8),
              fps,
              config: { damping: 14, stiffness: 120 },
            });
            const h = Math.max(24, Math.min(340, (bar.value / 100) * 340 * bSpring));
            const color = bar.highlight ? theme.accent : secondary;
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  flex: 1,
                }}
              >
                <span style={{ fontSize: 30, fontWeight: 800, color }}>
                  {Math.round(bar.value * bSpring)}٪
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 110,
                    height: h,
                    borderRadius: '18px 18px 6px 6px',
                    background: bar.highlight
                      ? `linear-gradient(180deg, ${theme.accent}, ${theme.accent}88)`
                      : `${secondary}55`,
                    boxShadow: bar.highlight ? `0 0 32px ${theme.accent}55` : 'none',
                  }}
                />
              </div>
            );
          })}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 44,
            width: '86%',
            padding: '0 32px',
            direction: 'rtl',
          }}
        >
          {bars.map((bar, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                textAlign: 'center',
                fontSize: 28,
                fontWeight: 700,
                color: bar.highlight ? theme.text : theme.muted,
              }}
            >
              {bar.label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. VENN-OVERLAP (Animated translucent overlapping circles for market intersection / synergy)
  if (visual.type === 'venn-overlap') {
    const labels = visual.items && visual.items.length >= 2 ? visual.items.slice(0, 3) : ['فناوری', 'بازار خاص'];
    const slide = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 115 } });
    const offset = interpolate(slide, [0, 1], [150, 72]);

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity,
        }}
      >
        <svg width="700" height="460" viewBox="0 0 700 460" fill="none">
          <circle
            cx={350 - offset}
            cy="230"
            r="155"
            fill={`${secondary}30`}
            stroke={secondary}
            strokeWidth="4"
          />
          <circle
            cx={350 + offset}
            cy="230"
            r="155"
            fill={`${theme.accent}30`}
            stroke={theme.accent}
            strokeWidth="4"
          />
          <text
            x={350 - offset - 42}
            y="238"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="30"
            fontWeight="800"
            fontFamily="'Vazirmatn', Tahoma, sans-serif"
          >
            {labels[0]}
          </text>
          <text
            x={350 + offset + 42}
            y="238"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="30"
            fontWeight="800"
            fontFamily="'Vazirmatn', Tahoma, sans-serif"
          >
            {labels[1]}
          </text>
          {labels[2] ? (
            <text
              x="350"
              y="238"
              textAnchor="middle"
              fill={theme.accent}
              fontSize="28"
              fontWeight="800"
              fontFamily="'Vazirmatn', Tahoma, sans-serif"
            >
              {labels[2]}
            </text>
          ) : null}
        </svg>
        {visual.label ? (
          <div style={{ fontSize: 30, fontWeight: 700, color: theme.accent, textAlign: 'center' }}>
            {visual.label}
          </div>
        ) : null}
      </div>
    );
  }

  // 6. SPOTLIGHT-ICON (Rich animated vector metaphor scenes: gem, split-city, rocket, monolith, book, etc.)
  if (visual.type === 'spotlight-icon') {
    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <AnimatedVectorScene
          icon={visual.icon || 'gem'}
          theme={theme}
          frame={frame}
          fps={fps}
          durationInFrames={durationInFrames}
        />
        {visual.label ? (
          <div style={{ fontSize: 32, fontWeight: 700, color: theme.accent, textAlign: 'center' }}>
            {visual.label}
          </div>
        ) : null}
      </div>
    );
  }

  // 7. DOT-MATRIX (inspired by colorful editorial data-storytelling reels)
  if (visual.type === 'dot-matrix') {
    const total = Math.min(225, Math.max(25, visual.totalDots ?? 100));
    const cols = Math.round(Math.sqrt(total));
    const highlightCount = Math.min(total, Math.max(1, visual.highlightDots ?? Math.round(total * 0.2)));
    const secondaryCount = Math.min(total - highlightCount, Math.max(0, visual.secondaryDots ?? 0));

    const revealProgress = interpolate(frame, [6, Math.min(48, Math.max(20, durationInFrames * 0.55))], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const activeHighlights = Math.round(highlightCount * revealProgress);
    const activeSecondary = Math.round(secondaryCount * revealProgress);

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          opacity,
          transform: `scale(${scale})`,
          width: '100%',
        }}
      >
        {visual.metric ? (
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              color: theme.accent,
              lineHeight: 1.05,
              textShadow: `0 0 32px ${theme.accent}44`,
              direction: 'ltr',
            }}
          >
            {visual.metric}
          </div>
        ) : null}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: cols > 12 ? 9 : 14,
            width: 560,
            padding: 12,
          }}
        >
          {Array.from({ length: total }).map((_, idx) => {
            const isPrimary = idx < activeHighlights;
            const isSec = !isPrimary && idx < activeHighlights + activeSecondary;
            const dotColor = isPrimary
              ? theme.accent
              : isSec
                ? secondary
                : `${theme.text}28`;
            const glow = isPrimary
              ? `0 0 14px ${theme.accent}AA`
              : isSec
                ? `0 0 10px ${secondary}88`
                : 'none';
            const dotSize = cols > 12 ? 14 : 24;

            return (
              <div
                key={idx}
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: '50%',
                  backgroundColor: dotColor,
                  boxShadow: glow,
                  margin: 'auto',
                  transform: isPrimary ? 'scale(1.12)' : 'scale(1)',
                }}
              />
            );
          })}
        </div>

        {visual.label ? (
          <div style={{ fontSize: 30, fontWeight: 600, color: theme.muted, textAlign: 'center' }}>
            {visual.label}
          </div>
        ) : null}
      </div>
    );
  }

  // 8. GRID-MULTIPLY (clean glowing 10x10 square multiplication)
  if (visual.type === 'grid-multiply') {
    const total = Math.min(100, Math.max(16, visual.totalDots ?? 100));
    const cols = Math.round(Math.sqrt(total));
    const highlightCount = Math.min(total, Math.max(1, visual.highlightDots ?? total));
    const litUp = Math.round(
      interpolate(frame, [4, Math.min(54, Math.max(24, durationInFrames * 0.65))], [1, highlightCount], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          opacity,
          transform: `scale(${scale})`,
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 10,
            width: 540,
          }}
        >
          {Array.from({ length: total }).map((_, idx) => {
            const isLit = idx < litUp;
            return (
              <div
                key={idx}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: isLit ? theme.accent : `${theme.text}18`,
                  boxShadow: isLit ? `0 0 16px ${theme.accent}66` : 'none',
                  margin: 'auto',
                }}
              />
            );
          })}
        </div>

        {visual.label ? (
          <div style={{ fontSize: 32, fontWeight: 700, color: theme.text, textAlign: 'center' }}>
            {visual.label}
          </div>
        ) : null}
      </div>
    );
  }

  // 9. KINETIC-STAT (clean minimal ring + bold metric)
  if (visual.type === 'kinetic-stat') {
    const r = 185;
    const circ = 2 * Math.PI * r;
    const drawOffset = interpolate(frame, [4, 34], [circ, circ * 0.16], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const spin = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 36]);

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 520,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
        }}
      >
        <svg width="460" height="460" viewBox="0 0 460 460" style={{ position: 'absolute' }}>
          <circle
            cx="230"
            cy="230"
            r="214"
            fill="none"
            stroke={`${secondary}44`}
            strokeWidth="2"
            strokeDasharray="6 14"
            transform={`rotate(${spin} 230 230)`}
          />
          <circle cx="230" cy="230" r={r} fill="none" stroke={`${theme.text}1A`} strokeWidth="8" />
          <circle
            cx="230"
            cy="230"
            r={r}
            fill="none"
            stroke={theme.accent}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={drawOffset}
            transform="rotate(-90 230 230)"
          />
        </svg>

        <div
          style={{
            transform: `scale(${scale})`,
            textAlign: 'center',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {visual.badge ? (
            <span style={{ fontSize: 24, fontWeight: 700, color: secondary }}>{visual.badge}</span>
          ) : null}
          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: theme.text,
              lineHeight: 1.05,
              textShadow: `0 0 40px ${theme.accent}55`,
              direction: 'ltr',
            }}
          >
            {visual.metric || '0 → 1'}
          </div>
          {visual.label ? (
            <div style={{ fontSize: 28, fontWeight: 600, color: theme.muted, maxWidth: 320 }}>
              {visual.label}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  // 10. VERSUS-SPLIT
  if (visual.type === 'versus-split') {
    const rightIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 150 } });
    const leftIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 150 } });

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 34,
          direction: 'rtl',
          padding: '0 24px',
        }}
      >
        <div
          style={{
            transform: `translateX(${interpolate(rightIn, [0, 1], [50, 0])}px)`,
            opacity: rightIn,
            borderRight: `8px solid ${theme.accent}`,
            paddingRight: 28,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 44, fontWeight: 800, color: theme.accent }}>
            {visual.rightTitle || 'پیشرفت عمودی (۰ به ۱)'}
          </span>
          {visual.rightSubtitle ? (
            <span style={{ fontSize: 30, color: theme.text, opacity: 0.9 }}>
              {visual.rightSubtitle}
            </span>
          ) : null}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: leftIn }}>
          <div style={{ height: 2, flex: 1, background: `linear-gradient(270deg, ${theme.accent}66, transparent)` }} />
          <span style={{ fontSize: 24, fontWeight: 800, color: theme.muted }}>در برابر</span>
          <div style={{ height: 2, flex: 1, background: `linear-gradient(90deg, ${secondary}66, transparent)` }} />
        </div>

        <div
          style={{
            transform: `translateX(${interpolate(leftIn, [0, 1], [-50, 0])}px)`,
            opacity: leftIn,
            borderRight: `8px solid ${theme.muted}66`,
            paddingRight: 28,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 40, fontWeight: 700, color: theme.muted }}>
            {visual.leftTitle || 'تکرار افقی (۱ به N)'}
          </span>
          {visual.leftSubtitle ? (
            <span style={{ fontSize: 28, color: theme.muted, opacity: 0.78 }}>
              {visual.leftSubtitle}
            </span>
          ) : null}
        </div>
      </div>
    );
  }

  // 11. CONCEPT-DIAGRAM
  if (visual.type === 'concept-diagram') {
    const nodes =
      visual.items && visual.items.length > 0
        ? visual.items.slice(0, 4)
        : ['پرسش خلاف جریان', 'کشف راز پنهان', 'ساخت انحصار خلاق'];

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          direction: 'rtl',
        }}
      >
        {nodes.map((node, i) => {
          const nodeSpring = spring({
            frame: Math.max(0, frame - i * 12),
            fps,
            config: { damping: 15, stiffness: 160 },
          });
          const isLast = i === nodes.length - 1;

          return (
            <React.Fragment key={i}>
              <div
                style={{
                  transform: `translateY(${interpolate(nodeSpring, [0, 1], [24, 0])}px)`,
                  opacity: nodeSpring,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '18px 34px',
                  borderRadius: 999,
                  backgroundColor: isLast ? `${theme.accent}24` : `${theme.text}0D`,
                  border: `2px solid ${isLast ? theme.accent : `${secondary}66`}`,
                  boxShadow: isLast ? `0 0 28px ${theme.accent}33` : 'none',
                }}
              >
                <span
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: isLast ? theme.accent : secondary,
                  }}
                >
                  {String(i + 1).padStart(2, '۰')}
                </span>
                <span style={{ fontSize: 34, fontWeight: 700, color: theme.text }}>{node}</span>
              </div>

              {!isLast ? (
                <div
                  style={{
                    width: 3,
                    height: 30,
                    borderRadius: 999,
                    background: `linear-gradient(180deg, ${secondary}, ${theme.accent})`,
                    opacity: nodeSpring,
                  }}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // 12. QUOTE-SPOTLIGHT
  if (visual.type === 'quote-spotlight') {
    const barW = interpolate(frame, [4, 26], [0, 160], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          transform: `scale(${scale})`,
          opacity,
          padding: '0 24px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 140,
            lineHeight: 0.6,
            color: theme.accent,
            fontWeight: 800,
            opacity: 0.9,
          }}
        >
          «»
        </div>
        <div
          style={{
            width: barW,
            height: 5,
            borderRadius: 999,
            backgroundColor: theme.accent,
          }}
        />
        {visual.attribution ? (
          <div style={{ fontSize: 30, fontWeight: 700, color: secondary }}>
            {visual.attribution}
          </div>
        ) : null}
      </div>
    );
  }

  // 13. KEY-POINTS
  if (visual.type === 'key-points') {
    const points =
      visual.items && visual.items.length > 0
        ? visual.items.slice(0, 4)
        : ['تمرکز بر خلق ارزش نو', 'اجتناب از رقابت مخرب', 'شروع از بازار کوچک'];

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          direction: 'rtl',
          padding: '0 24px',
        }}
      >
        {points.map((pt, i) => {
          const itemSpring = spring({
            frame: Math.max(0, frame - i * 11),
            fps,
            config: { damping: 16, stiffness: 160 },
          });
          return (
            <div
              key={i}
              style={{
                transform: `translateX(${interpolate(itemSpring, [0, 1], [36, 0])}px)`,
                opacity: itemSpring,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  backgroundColor: i === points.length - 1 ? theme.accent : secondary,
                  boxShadow: `0 0 16px ${i === points.length - 1 ? theme.accent : secondary}`,
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 36, fontWeight: 700, color: theme.text, lineHeight: 1.45 }}>
                {pt}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // 14. KINETIC-HEADLINE (Default fallback)
  const lineW = interpolate(frame, [6, 26], [0, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 112,
          fontWeight: 800,
          color: theme.accent,
          lineHeight: 1.05,
          textShadow: `0 0 42px ${theme.accent}55`,
          direction: 'ltr',
        }}
      >
        {visual.metric || '✦'}
      </div>
      <div
        style={{
          width: lineW,
          height: 6,
          borderRadius: 999,
          background: `linear-gradient(90deg, ${secondary}, ${theme.accent})`,
        }}
      />
      {visual.label ? (
        <div style={{ fontSize: 32, fontWeight: 700, color: theme.muted, textAlign: 'center' }}>
          {visual.label}
        </div>
      ) : null}
    </div>
  );
};
