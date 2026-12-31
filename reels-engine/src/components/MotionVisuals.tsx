import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ReelTheme, SlideVisual } from '../types';

/**
 * Animated ambient motion-graphics background layer:
 * drifting editorial dot grid, orbiting radial light orbs, and subtle geometric frame accents.
 */
export const KineticBackdrop: React.FC<{
  theme: ReelTheme;
  durationInFrames: number;
  variant: number;
}> = ({ theme, durationInFrames, variant }) => {
  const frame = useCurrentFrame();
  const safeDur = Math.max(1, durationInFrames);

  const secondary = theme.secondaryAccent || '#38BDF8';
  const gridShiftY = interpolate(frame, [0, safeDur], [0, -48]);
  const gridShiftX = interpolate(frame, [0, safeDur], [0, variant % 2 === 0 ? 24 : -24]);

  const orb1X = interpolate(frame, [0, safeDur], variant % 2 === 0 ? [18, 72] : [76, 24]);
  const orb1Y = interpolate(frame, [0, safeDur], [22, 34]);
  const orb2X = interpolate(frame, [0, safeDur], variant % 2 === 0 ? [82, 28] : [22, 78]);
  const orb2Y = interpolate(frame, [0, safeDur], [68, 54]);
  const pulse = 1 + Math.sin(frame / 18) * 0.08;

  const lineSweep = interpolate(frame, [0, Math.min(28, safeDur)], [0, 100], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background, overflow: 'hidden' }}>
      {/* Ambient radial light orbs */}
      <div
        style={{
          position: 'absolute',
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          width: 780,
          height: 780,
          transform: `translate(-50%, -50%) scale(${pulse})`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}38 0%, ${theme.accent}12 40%, transparent 72%)`,
          filter: 'blur(32px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          width: 680,
          height: 680,
          transform: `translate(-50%, -50%) scale(${2 - pulse})`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondary}2E 0%, ${secondary}0D 42%, transparent 72%)`,
          filter: 'blur(40px)',
        }}
      />

      {/* Subtle drifting dot-matrix grid */}
      <div
        style={{
          position: 'absolute',
          inset: -80,
          opacity: 0.2,
          backgroundImage: `radial-gradient(${theme.muted}66 1.5px, transparent 1.5px)`,
          backgroundSize: '44px 44px',
          transform: `translate(${gridShiftX}px, ${gridShiftY}px)`,
        }}
      />

      {/* Editorial sweeping top accent rule */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          right: 84,
          width: `${lineSweep * 0.28}%`,
          height: 3,
          borderRadius: 999,
          background: `linear-gradient(270deg, ${theme.accent}, transparent)`,
          opacity: 0.75,
        }}
      />

      {/* Subtle vignette for contrast */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 38%, rgba(4, 7, 15, 0.72) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Kinetic audio/rhythm equalizer bars (decorative motion accent)
 */
export const KineticEqualizer: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const bars = [0.6, 1.0, 0.75, 0.9, 0.55, 0.85, 0.65];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 24 }}>
      {bars.map((amp, i) => {
        const h = 6 + Math.abs(Math.sin(frame * 0.22 + i * 1.1)) * 18 * amp;
        return (
          <div
            key={i}
            style={{
              width: 4,
              height: h,
              borderRadius: 999,
              backgroundColor: color,
              opacity: 0.85,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Upper-stage programmatic Motion Graphics renderer.
 * Occupies the visual focal zone (top 220px to ~980px) so the lower card and ViralCaptions never collide.
 */
export const MotionGraphicStage: React.FC<{
  visual: SlideVisual;
  theme: ReelTheme;
  durationInFrames: number;
}> = ({ visual, theme, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const secondary = theme.secondaryAccent || '#38BDF8';

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const scale = interpolate(pop, [0, 1], [0.84, 1]);
  const opacity = interpolate(pop, [0, 1], [0, 1]);

  if (visual.type === 'kinetic-stat') {
    const ringCircumference = 2 * Math.PI * 170;
    const ringDraw = interpolate(frame, [4, 34], [ringCircumference, ringCircumference * 0.14], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const slowRotate = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 32]);

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 500,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        <svg
          width="420"
          height="420"
          viewBox="0 0 420 420"
          style={{ position: 'absolute', overflow: 'visible' }}
        >
          <circle
            cx="210"
            cy="210"
            r="196"
            fill="none"
            stroke={`${theme.text}1A`}
            strokeWidth="2"
            strokeDasharray="8 12"
            transform={`rotate(${slowRotate} 210 210)`}
          />
          <circle
            cx="210"
            cy="210"
            r="170"
            fill={`${theme.surface}AA`}
            stroke={`${theme.accent}33`}
            strokeWidth="10"
          />
          <circle
            cx="210"
            cy="210"
            r="170"
            fill="none"
            stroke={theme.accent}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringDraw}
            transform="rotate(-90 210 210)"
          />
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            padding: '0 28px',
          }}
        >
          {visual.badge ? (
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: theme.accent,
                letterSpacing: 0.5,
              }}
            >
              {visual.badge}
            </span>
          ) : null}
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: theme.text,
              lineHeight: 1.1,
              textShadow: `0 0 36px ${theme.accent}55`,
              direction: 'ltr',
            }}
          >
            {visual.metric || '۰ ← ۱'}
          </div>
          {visual.label ? (
            <div
              style={{
                fontSize: 26,
                fontWeight: 600,
                color: theme.muted,
                maxWidth: 290,
                lineHeight: 1.4,
              }}
            >
              {visual.label}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  if (visual.type === 'versus-split') {
    const rightIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 150 } });
    const leftIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 150 } });
    const rightX = interpolate(rightIn, [0, 1], [60, 0]);
    const leftX = interpolate(leftIn, [0, 1], [-60, 0]);

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          direction: 'rtl',
        }}
      >
        {/* Positive / Accent Card */}
        <div
          style={{
            transform: `translateX(${rightX}px)`,
            opacity: rightIn,
            background: `linear-gradient(135deg, ${theme.accent}2B, ${theme.surface}E6)`,
            border: `2px solid ${theme.accent}`,
            borderRadius: 24,
            padding: '26px 30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18,
            boxShadow: `0 12px 32px ${theme.accent}22`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: theme.text }}>
              {visual.rightTitle || 'خلق ارزش جدید (۰ به ۱)'}
            </span>
            {visual.rightSubtitle ? (
              <span style={{ fontSize: 24, color: theme.muted }}>{visual.rightSubtitle}</span>
            ) : null}
          </div>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: theme.accent,
              color: theme.background,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            ✓
          </div>
        </div>

        {/* VS Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            opacity: leftIn,
          }}
        >
          <div style={{ height: 2, flex: 1, backgroundColor: `${theme.text}22` }} />
          <span
            style={{
              padding: '4px 16px',
              borderRadius: 999,
              backgroundColor: `${theme.text}14`,
              color: theme.muted,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            در برابر
          </span>
          <div style={{ height: 2, flex: 1, backgroundColor: `${theme.text}22` }} />
        </div>

        {/* Conventional / Muted Card */}
        <div
          style={{
            transform: `translateX(${leftX}px)`,
            opacity: leftIn,
            backgroundColor: `${theme.surface}CC`,
            border: `1.5px solid ${theme.text}26`,
            borderRadius: 24,
            padding: '24px 30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 32, fontWeight: 700, color: theme.muted }}>
              {visual.leftTitle || 'تکرار و کپی‌برداری (۱ به N)'}
            </span>
            {visual.leftSubtitle ? (
              <span style={{ fontSize: 23, color: `${theme.muted}AA` }}>{visual.leftSubtitle}</span>
            ) : null}
          </div>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: 'rgba(239, 68, 68, 0.2)',
              border: '1.5px solid rgba(239, 68, 68, 0.6)',
              color: '#FCA5A5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            ✕
          </div>
        </div>
      </div>
    );
  }

  if (visual.type === 'concept-diagram') {
    const nodes = (visual.items && visual.items.length > 0
      ? visual.items
      : ['ایده متمایز', 'فناوری انحصاری', 'ساخت آینده']
    ).slice(0, 4);

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 14,
          direction: 'rtl',
        }}
      >
        {nodes.map((node, i) => {
          const delay = i * 11;
          const nodeSpring = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 15, stiffness: 170 },
          });
          const y = interpolate(nodeSpring, [0, 1], [28, 0]);
          const isLast = i === nodes.length - 1;

          return (
            <React.Fragment key={i}>
              <div
                style={{
                  transform: `translateY(${y}px)`,
                  opacity: nodeSpring,
                  background: isLast
                    ? `linear-gradient(135deg, ${theme.accent}33, ${theme.surface}EE)`
                    : `${theme.surface}D9`,
                  border: `2px solid ${isLast ? theme.accent : `${secondary}55`}`,
                  borderRadius: 20,
                  padding: '20px 26px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: isLast ? theme.accent : `${secondary}33`,
                    color: isLast ? theme.background : theme.text,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <span style={{ fontSize: 30, fontWeight: 700, color: theme.text }}>{node}</span>
              </div>

              {!isLast ? (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    opacity: nodeSpring,
                    color: theme.accent,
                    fontSize: 26,
                    fontWeight: 800,
                    lineHeight: 0.9,
                  }}
                >
                  ↓
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  if (visual.type === 'key-points') {
    const points = (visual.items && visual.items.length > 0
      ? visual.items
      : ['نکته کلیدی اول', 'نکته کلیدی دوم', 'نکته کلیدی سوم']
    ).slice(0, 4);

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          direction: 'rtl',
        }}
      >
        {points.map((pt, i) => {
          const itemSpring = spring({
            frame: Math.max(0, frame - i * 10),
            fps,
            config: { damping: 14, stiffness: 160 },
          });
          const x = interpolate(itemSpring, [0, 1], [40, 0]);
          return (
            <div
              key={i}
              style={{
                transform: `translateX(${x}px)`,
                opacity: itemSpring,
                backgroundColor: `${theme.surface}DD`,
                borderRight: `6px solid ${theme.accent}`,
                borderRadius: 18,
                padding: '20px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: theme.accent,
                  boxShadow: `0 0 14px ${theme.accent}`,
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 30, fontWeight: 700, color: theme.text, lineHeight: 1.4 }}>
                {pt}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  if (visual.type === 'quote-spotlight') {
    const beamH = interpolate(frame, [0, 22], [0, 240], { extrapolateRight: 'clamp' });
    return (
      <div
        style={{
          width: '100%',
          height: 360,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          position: 'relative',
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: `2px solid ${theme.accent}44`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 24,
            top: 40,
            width: 6,
            height: beamH,
            borderRadius: 999,
            background: `linear-gradient(180deg, ${theme.accent}, transparent)`,
          }}
        />
        <div
          style={{
            fontSize: 160,
            lineHeight: 0.7,
            color: theme.accent,
            fontWeight: 800,
            opacity: 0.85,
            textShadow: `0 0 36px ${theme.accent}55`,
          }}
        >
          «»
        </div>
        {visual.attribution ? (
          <div
            style={{
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: `${theme.accent}24`,
              border: `1.5px solid ${theme.accent}`,
              color: theme.text,
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            — {visual.attribution}
          </div>
        ) : null}
      </div>
    );
  }

  // Default: kinetic-headline emblem (great for Hooks, Outros & fallback)
  const underlineW = interpolate(frame, [6, 26], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        width: '100%',
        height: 340,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <div
        style={{
          width: 170,
          height: 170,
          borderRadius: 42,
          background: `linear-gradient(135deg, ${theme.accent}33, ${theme.surface}EE)`,
          border: `2.5px solid ${theme.accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 18px 48px ${theme.accent}33`,
          fontSize: 64,
          fontWeight: 800,
          color: theme.accent,
        }}
      >
        {visual.metric || '✦'}
      </div>
      {visual.label ? (
        <div style={{ fontSize: 30, fontWeight: 700, color: theme.text, textAlign: 'center' }}>
          {visual.label}
        </div>
      ) : null}
      <div
        style={{
          width: 240,
          height: 6,
          borderRadius: 999,
          backgroundColor: `${theme.text}1A`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${underlineW}%`,
            height: '100%',
            backgroundColor: theme.accent,
          }}
        />
      </div>
    </div>
  );
};
