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
 * Rich, colorful editorial ambient canvas (inspired by data-storytelling motion graphics,
 * with warm book-friendly color depth rather than stark monochrome B&W).
 */
export const KineticBackdrop: React.FC<{
  theme: ReelTheme;
  durationInFrames: number;
  variant: number;
}> = ({ theme, durationInFrames, variant }) => {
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
 * Center hero motion-graphics stage (minimalist, colorful, zero boxy clutter).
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

  // 1. DOT-MATRIX (inspired by colorful editorial data-storytelling reels)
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

  // 2. GRID-MULTIPLY (inspired by clean glowing 10x10 square multiplication)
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

  // 3. KINETIC-STAT (clean minimal ring + bold metric, no heavy box)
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
          transform: `scale(${scale})`,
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
          <circle
            cx="230"
            cy="230"
            r={r}
            fill="none"
            stroke={`${theme.text}1A`}
            strokeWidth="8"
          />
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
            position: 'relative',
            zIndex: 2,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {visual.badge ? (
            <span style={{ fontSize: 24, fontWeight: 700, color: secondary }}>
              {visual.badge}
            </span>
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

  // 4. VERSUS-SPLIT (clean floating luminous comparison — no chunky dashboard cards)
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

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            opacity: leftIn,
          }}
        >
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

  // 5. CONCEPT-DIAGRAM (clean glowing connected nodes, zero heavy borders)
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

  // 6. QUOTE-SPOTLIGHT (cinematic oversized quote typography directly on canvas)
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

  // 7. KEY-POINTS (clean floating kinetic list with glowing dots)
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

  // 8. KINETIC-HEADLINE (clean luminous emblem + sweeping underline)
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
