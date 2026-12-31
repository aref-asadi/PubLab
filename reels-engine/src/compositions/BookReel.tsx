import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import {
  KineticBackdrop,
  KineticEqualizer,
  MotionGraphicStage,
} from '../components/MotionVisuals';
import { ViralCaptions } from '../components/ViralCaptions';
import { CaptionStyle, ContentScene, ReelData, SlideVisual } from '../types';

const FONT_FAMILY = "'Vazirmatn', Tahoma, sans-serif";

function inferIsVideo(src?: string, explicitType?: 'image' | 'video'): boolean {
  if (explicitType) return explicitType === 'video';
  if (!src) return false;
  return /\.(mp4|webm|mov|m4v)$/i.test(src);
}

/**
 * Optional local media layer (used only if the user explicitly places a Veo/Sora .mp4 or custom .svg/.png).
 * When absent, KineticBackdrop + MotionGraphicStage deliver 100% programmatic motion graphics.
 */
const OptionalMediaLayer: React.FC<{
  mediaSrc?: string;
  mediaType?: 'image' | 'video';
  durationInFrames: number;
  variant: number;
}> = ({ mediaSrc, mediaType, durationInFrames, variant }) => {
  const frame = useCurrentFrame();
  if (!mediaSrc) return null;

  const isVideo = inferIsVideo(mediaSrc, mediaType);
  const safeDuration = Math.max(1, durationInFrames);
  const zoomIn = variant % 2 === 0;
  const scale = interpolate(
    frame,
    [0, safeDuration],
    zoomIn ? [1.02, 1.12] : [1.12, 1.02],
    { extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {isVideo ? (
        <OffthreadVideo
          src={staticFile(mediaSrc)}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <Img
          src={staticFile(mediaSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${scale})`,
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(7,11,20,0.72) 0%, rgba(7,11,20,0.22) 35%, rgba(7,11,20,0.68) 65%, rgba(7,11,20,0.95) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const SceneTransitionShell: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return <AbsoluteFill style={{ opacity: fadeOut }}>{children}</AbsoluteFill>;
};

const SceneSlide: React.FC<{
  scene: ContentScene;
  bookAuthor: string;
  theme: ReelData['theme'];
  captionStyle?: CaptionStyle;
  index: number;
  total: number;
  durationInFrames: number;
}> = ({ scene, bookAuthor, theme, captionStyle, index, total, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isQuote = scene.type === 'quote';
  const hasCaptions = Boolean(scene.captions?.length || scene.narration);

  const cardSpring = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 18, stiffness: 130 },
  });
  const cardY = interpolate(cardSpring, [0, 1], [34, 0]);

  const effectiveVisual: SlideVisual | undefined =
    scene.visual ||
    (!scene.resolvedMedia
      ? isQuote
        ? { type: 'quote-spotlight', attribution: bookAuthor }
        : {
            type: 'kinetic-headline',
            metric: String(index + 1).padStart(2, '0'),
            label: scene.tag || 'نکته کلیدی',
          }
      : undefined);

  return (
    <SceneTransitionShell durationInFrames={durationInFrames}>
      {scene.resolvedAudio ? <Audio src={staticFile(scene.resolvedAudio)} /> : null}
      <KineticBackdrop theme={theme} durationInFrames={durationInFrames} variant={index + 1} />
      <OptionalMediaLayer
        mediaSrc={scene.resolvedMedia}
        mediaType={scene.mediaType}
        durationInFrames={durationInFrames}
        variant={index + 1}
      />

      <AbsoluteFill
        style={{
          color: theme.text,
          fontFamily: FONT_FAMILY,
          direction: 'rtl',
          paddingTop: 220,
          paddingBottom: hasCaptions ? 520 : 340,
          paddingRight: 88,
          paddingLeft: 132,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        {/* Top Motion Graphic Focal Area */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {effectiveVisual ? (
            <MotionGraphicStage
              visual={effectiveVisual}
              theme={theme}
              durationInFrames={durationInFrames}
            />
          ) : null}
        </div>

        {/* Lower Editorial Title Card */}
        <div
          style={{
            transform: `translateY(${cardY}px)`,
            opacity: cardSpring,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 25,
              fontWeight: 700,
            }}
          >
            <span
              style={{
                backgroundColor: `${theme.accent}24`,
                border: `1.5px solid ${theme.accent}`,
                color: theme.accent,
                padding: '6px 18px',
                borderRadius: 999,
              }}
            >
              {scene.tag || (isQuote ? 'نقل‌قول کلیدی' : 'نکته کلیدی')}
            </span>
            <span style={{ color: theme.muted }}>
              {index + 1} / {total}
            </span>
          </div>

          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.78)',
              borderRight: `8px solid ${theme.accent}`,
              borderRadius: 24,
              padding: '26px 30px',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: isQuote ? 36 : 42,
                lineHeight: 1.45,
                fontWeight: 800,
                color: theme.text,
              }}
            >
              {isQuote ? `«${scene.title}»` : scene.title}
            </h2>

            {!hasCaptions ? (
              <p
                style={{
                  margin: 0,
                  fontSize: 31,
                  lineHeight: 1.65,
                  color: theme.muted,
                }}
              >
                {scene.body}
              </p>
            ) : null}

            {scene.highlight ? (
              <div
                style={{
                  padding: '11px 18px',
                  borderRadius: 14,
                  backgroundColor: `${theme.accent}24`,
                  color: theme.accent,
                  fontSize: 27,
                  fontWeight: 700,
                  lineHeight: 1.5,
                }}
              >
                {scene.highlight}
              </div>
            ) : null}
          </div>
        </div>
      </AbsoluteFill>

      {hasCaptions ? (
        <ViralCaptions
          captions={scene.captions}
          fallbackText={scene.narration}
          durationInFrames={durationInFrames}
          theme={theme}
          captionStyle={captionStyle}
        />
      ) : null}
    </SceneTransitionShell>
  );
};

export const BookReel: React.FC<ReelData> = (data) => {
  const [fontHandle] = useState(() => delayRender('Loading local Vazirmatn fonts'));

  useEffect(() => {
    Promise.all([
      document.fonts.load('400 32px Vazirmatn'),
      document.fonts.load('600 32px Vazirmatn'),
      document.fonts.load('700 32px Vazirmatn'),
      document.fonts.load('800 32px Vazirmatn'),
    ])
      .catch(() => undefined)
      .finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const hookFrames = Math.round(data.hook.durationSec * fps);
  const outroFrames = Math.round(data.outro.durationSec * fps);

  let cursor = hookFrames;
  const sceneRanges = data.scenes.map((scene) => {
    const duration = Math.round(scene.durationSec * fps);
    const from = cursor;
    cursor += duration;
    return { scene, from, duration };
  });

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);
  const hasPerSlideAudio =
    Boolean(data.hook.resolvedAudio) ||
    data.scenes.some((s) => Boolean(s.resolvedAudio)) ||
    Boolean(data.outro.resolvedAudio);

  const hookHasCaptions = Boolean(data.hook.captions?.length || data.hook.narration);
  const outroHasCaptions = Boolean(data.outro.captions?.length || data.outro.narration);

  const hookVisual: SlideVisual | undefined =
    data.hook.visual ||
    (!data.hook.resolvedMedia
      ? {
          type: 'kinetic-headline',
          metric: '✦',
          label: `${data.book.title} — ${data.book.author}`,
        }
      : undefined);

  const outroVisual: SlideVisual | undefined =
    data.outro.visual ||
    (!data.outro.resolvedMedia
      ? {
          type: 'kinetic-headline',
          metric: 'PubLab',
          label: data.book.title,
        }
      : undefined);

  return (
    <AbsoluteFill style={{ backgroundColor: data.theme.background, fontFamily: FONT_FAMILY }}>
      {!hasPerSlideAudio && data.resolvedAudio ? (
        <Audio src={staticFile(data.resolvedAudio)} />
      ) : null}

      {data.resolvedMusic ? (
        <Audio
          src={staticFile(data.resolvedMusic)}
          volume={typeof data.musicVolume === 'number' ? data.musicVolume : 0.14}
        />
      ) : null}

      {/* Top Progress Bar, Book Header & Kinetic Equalizer */}
      <div
        style={{
          position: 'absolute',
          top: 92,
          right: 80,
          left: 80,
          zIndex: 25,
          direction: 'rtl',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            height: 6,
            width: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              backgroundColor: data.theme.accent,
              boxShadow: `0 0 12px ${data.theme.accent}`,
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 25,
            color: data.theme.text,
            fontWeight: 600,
            textShadow: '0 2px 10px rgba(0,0,0,0.65)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <KineticEqualizer color={data.theme.accent} />
            <span>
              {data.book.title} — {data.book.author}
            </span>
          </div>
          <span style={{ color: data.theme.accent, fontWeight: 700 }}>
            {data.book.chapterLabel}
          </span>
        </div>
      </div>

      {/* Hook Sequence */}
      <Sequence from={0} durationInFrames={hookFrames}>
        <SceneTransitionShell durationInFrames={hookFrames}>
          {data.hook.resolvedAudio ? <Audio src={staticFile(data.hook.resolvedAudio)} /> : null}
          <KineticBackdrop theme={data.theme} durationInFrames={hookFrames} variant={0} />
          <OptionalMediaLayer
            mediaSrc={data.hook.resolvedMedia}
            mediaType={data.hook.mediaType}
            durationInFrames={hookFrames}
            variant={0}
          />
          <AbsoluteFill
            style={{
              color: data.theme.text,
              fontFamily: FONT_FAMILY,
              direction: 'rtl',
              paddingTop: 220,
              paddingBottom: hookHasCaptions ? 520 : 340,
              paddingRight: 88,
              paddingLeft: 132,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {hookVisual ? (
                <MotionGraphicStage
                  visual={hookVisual}
                  theme={data.theme}
                  durationInFrames={hookFrames}
                />
              ) : null}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  color: data.theme.accent,
                  fontSize: 28,
                  fontWeight: 700,
                }}
              >
                {data.book.chapterLabel} • {data.book.chapterTitle}
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 56,
                  lineHeight: 1.38,
                  fontWeight: 800,
                  color: data.theme.text,
                  textShadow: '0 6px 24px rgba(0,0,0,0.75)',
                }}
              >
                {data.hook.headline}
              </h1>
              {data.hook.subheadline && !hookHasCaptions ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: 32,
                    lineHeight: 1.6,
                    color: data.theme.muted,
                  }}
                >
                  {data.hook.subheadline}
                </p>
              ) : null}
            </div>
          </AbsoluteFill>
          {hookHasCaptions ? (
            <ViralCaptions
              captions={data.hook.captions}
              fallbackText={data.hook.narration}
              durationInFrames={hookFrames}
              theme={data.theme}
              captionStyle={data.captionStyle}
            />
          ) : null}
        </SceneTransitionShell>
      </Sequence>

      {/* Content Scenes */}
      {sceneRanges.map(({ scene, from, duration }, idx) => (
        <Sequence key={idx} from={from} durationInFrames={duration}>
          <SceneSlide
            scene={scene}
            bookAuthor={data.book.author}
            theme={data.theme}
            captionStyle={data.captionStyle}
            index={idx}
            total={data.scenes.length}
            durationInFrames={duration}
          />
        </Sequence>
      ))}

      {/* Outro Sequence */}
      <Sequence from={cursor} durationInFrames={outroFrames}>
        <SceneTransitionShell durationInFrames={outroFrames}>
          {data.outro.resolvedAudio ? <Audio src={staticFile(data.outro.resolvedAudio)} /> : null}
          <KineticBackdrop
            theme={data.theme}
            durationInFrames={outroFrames}
            variant={sceneRanges.length + 1}
          />
          <OptionalMediaLayer
            mediaSrc={data.outro.resolvedMedia}
            mediaType={data.outro.mediaType}
            durationInFrames={outroFrames}
            variant={sceneRanges.length + 1}
          />
          <AbsoluteFill
            style={{
              color: data.theme.text,
              fontFamily: FONT_FAMILY,
              direction: 'rtl',
              paddingTop: 220,
              paddingBottom: outroHasCaptions ? 520 : 340,
              paddingRight: 88,
              paddingLeft: 132,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {outroVisual ? (
                <MotionGraphicStage
                  visual={outroVisual}
                  theme={data.theme}
                  durationInFrames={outroFrames}
                />
              ) : null}
            </div>

            <div
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.82)',
                borderRadius: 30,
                padding: '40px 34px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                border: `1.5px solid ${data.theme.accent}66`,
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: 44,
                  lineHeight: 1.45,
                  fontWeight: 800,
                  color: data.theme.text,
                }}
              >
                {data.outro.headline}
              </h2>
              <div
                style={{
                  padding: '18px 28px',
                  borderRadius: 18,
                  backgroundColor: data.theme.accent,
                  color: data.theme.background,
                  fontSize: 30,
                  fontWeight: 800,
                }}
              >
                {data.outro.cta}
              </div>
            </div>
          </AbsoluteFill>
          {outroHasCaptions ? (
            <ViralCaptions
              captions={data.outro.captions}
              fallbackText={data.outro.narration}
              durationInFrames={outroFrames}
              theme={data.theme}
              captionStyle={data.captionStyle}
            />
          ) : null}
        </SceneTransitionShell>
      </Sequence>
    </AbsoluteFill>
  );
};
