import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import { KineticBackdrop, MotionGraphicStage } from '../components/MotionVisuals';
import { PubLabBrandOutro } from '../components/PubLabBrandOutro';
import { ViralCaptions } from '../components/ViralCaptions';
import {
  CaptionStyle,
  ContentScene,
  getBrandOutroDurationSec,
  ReelData,
  SlideVisual,
} from '../types';

const FONT_FAMILY = "'Vazirmatn', Tahoma, sans-serif";

function inferIsVideo(src?: string, explicitType?: 'image' | 'video'): boolean {
  if (explicitType === 'video') return true;
  if (explicitType === 'image') return false;
  if (!src) return false;
  return /\.(mp4|webm|mov|m4v)$/i.test(src);
}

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
  const scale = interpolate(
    frame,
    [0, safeDuration],
    variant % 2 === 0 ? [1.02, 1.1] : [1.1, 1.02],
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
            'linear-gradient(180deg, rgba(7,11,20,0.72) 0%, rgba(7,11,20,0.28) 38%, rgba(7,11,20,0.68) 70%, rgba(7,11,20,0.94) 100%)',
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
  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>{children}</AbsoluteFill>;
};

const SceneSlide: React.FC<{
  scene: ContentScene;
  bookAuthor: string;
  theme: ReelData['theme'];
  captionStyle?: CaptionStyle;
  index: number;
  durationInFrames: number;
  useGlobalCaptions: boolean;
}> = ({ scene, theme, captionStyle, index, durationInFrames, useGlobalCaptions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isQuote = scene.type === 'quote';
  const showPerSlideCaptions =
    !useGlobalCaptions && Boolean(scene.captions?.length || scene.narration);
  const captionsActive = useGlobalCaptions || showPerSlideCaptions;

  const titleSpring = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const titleY = interpolate(titleSpring, [0, 1], [18, 0]);

  const effectiveVisual: SlideVisual | undefined =
    scene.visual ||
    (!scene.resolvedMedia
      ? isQuote
        ? { type: 'spotlight-icon', icon: 'gem', label: scene.tag || '' }
        : {
            type: 'kinetic-headline',
            metric: String(index + 1).padStart(2, '0'),
            label: scene.tag || '',
          }
      : undefined);

  return (
    <SceneTransitionShell durationInFrames={durationInFrames}>
      <KineticBackdrop theme={theme} variant={index + 1} durationInFrames={durationInFrames} />
      <OptionalMediaLayer
        mediaSrc={scene.resolvedMedia}
        mediaType={scene.mediaType}
        durationInFrames={durationInFrames}
        variant={index + 1}
      />

      {/* Visual-First Editorial Stage: Compact top label + Large Hero Motion Graphic */}
      <AbsoluteFill
        style={{
          color: theme.text,
          fontFamily: FONT_FAMILY,
          direction: 'rtl',
          paddingTop: 200,
          paddingBottom: captionsActive ? 485 : 340,
          paddingRight: 64,
          paddingLeft: 84,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        {(scene.tag || scene.title) ? (
          <div
            style={{
              transform: `translateY(${titleY}px)`,
              opacity: titleSpring,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              maxWidth: 860,
            }}
          >
            {scene.tag ? (
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: theme.accent,
                  letterSpacing: 0.3,
                }}
              >
                {scene.tag}
              </span>
            ) : null}
            {scene.title ? (
              <h2
                style={{
                  margin: 0,
                  fontSize: captionsActive ? (isQuote ? 36 : 42) : (isQuote ? 44 : 52),
                  lineHeight: 1.36,
                  fontWeight: 800,
                  color: theme.text,
                  textShadow: '0 4px 20px rgba(0, 0, 0, 0.55)',
                }}
              >
                {isQuote ? `«${scene.title}»` : scene.title}
              </h2>
            ) : null}
          </div>
        ) : null}

        <div
          style={{
            flex: 1,
            width: '100%',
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

        {/* Only show extra highlight footer when captions are OFF to avoid competing text */}
        {scene.highlight && !captionsActive ? (
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: theme.accent,
              textAlign: 'center',
            }}
          >
            {scene.highlight}
          </div>
        ) : null}
      </AbsoluteFill>

      {showPerSlideCaptions ? (
        <ViralCaptions
          captions={scene.captions}
          fallbackText={scene.narration}
          durationInFrames={durationInFrames}
          theme={theme}
          captionStyle={captionStyle}
        />
      ) : null}

      {scene.resolvedAudio ? <Audio src={staticFile(scene.resolvedAudio)} /> : null}
    </SceneTransitionShell>
  );
};

export const BookReel: React.FC<ReelData> = (data) => {
  const [fontHandle] = useState(() => delayRender('Loading local Vazirmatn font'));

  useEffect(() => {
    let active = true;
    const finish = () => {
      if (active) continueRender(fontHandle);
    };
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(finish).catch(finish);
    } else {
      finish();
    }
    return () => {
      active = false;
    };
  }, [fontHandle]);

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hookFrames = Math.round(data.hook.durationSec * fps);
  const outroFrames = Math.round(data.outro.durationSec * fps);
  const brandOutroSec = getBrandOutroDurationSec(data);
  const brandOutroFrames = Math.round(brandOutroSec * fps);

  let cursor = hookFrames;
  const sceneRanges = data.scenes.map((scene) => {
    const duration = Math.round(scene.durationSec * fps);
    const from = cursor;
    cursor += duration;
    return { scene, from, duration };
  });

  const contentEndFrame = cursor + outroFrames;
  const inBrandOutro = brandOutroFrames > 0 && frame >= contentEndFrame;

  const allSegments = [
    { from: 0, duration: hookFrames },
    ...sceneRanges.map((s) => ({ from: s.from, duration: s.duration })),
    { from: cursor, duration: outroFrames },
  ];

  const hasPerSlideAudio =
    Boolean(data.hook.resolvedAudio) ||
    data.scenes.some((s) => Boolean(s.resolvedAudio)) ||
    Boolean(data.outro.resolvedAudio);

  const useGlobalCaptions = Boolean(data.globalCaptions && data.globalCaptions.length > 0);
  const hookShowLocalCaptions =
    !useGlobalCaptions && Boolean(data.hook.captions?.length || data.hook.narration);
  const outroShowLocalCaptions =
    !useGlobalCaptions && Boolean(data.outro.captions?.length || data.outro.narration);

  const hookVisual: SlideVisual | undefined =
    data.hook.visual ||
    (!data.hook.resolvedMedia
      ? { type: 'spotlight-icon', icon: 'rocket', label: data.book.chapterTitle }
      : undefined);

  const outroVisual: SlideVisual | undefined =
    data.outro.visual ||
    (!data.outro.resolvedMedia
      ? { type: 'spotlight-icon', icon: 'book', label: data.book.title }
      : undefined);

  return (
    <AbsoluteFill style={{ backgroundColor: data.theme.background }}>
      {!hasPerSlideAudio && data.resolvedAudio ? (
        <Audio src={staticFile(data.resolvedAudio)} />
      ) : null}

      {data.resolvedMusic ? (
        <Audio
          src={staticFile(data.resolvedMusic)}
          volume={typeof data.musicVolume === 'number' ? data.musicVolume : 0.14}
        />
      ) : null}

      {/* Minimal Top Book Header (hidden during final PubLab Brand Outro) */}
      {!inBrandOutro ? (
        <div
          style={{
            position: 'absolute',
            top: 112,
            right: 84,
            left: 84,
            zIndex: 25,
            direction: 'rtl',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          <span style={{ color: data.theme.text, opacity: 0.85 }}>{data.book.title}</span>
          <span style={{ color: data.theme.accent }}>{data.book.chapterLabel}</span>
        </div>
      ) : null}

      {/* Hook Sequence */}
      <Sequence from={0} durationInFrames={hookFrames}>
        <SceneTransitionShell durationInFrames={hookFrames}>
          <KineticBackdrop theme={data.theme} variant={0} durationInFrames={hookFrames} />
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
              paddingTop: 200,
              paddingBottom: 485,
              paddingRight: 64,
              paddingLeft: 84,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              textAlign: 'center',
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: 48,
                lineHeight: 1.35,
                fontWeight: 800,
                color: data.theme.text,
                maxWidth: 860,
                textShadow: '0 6px 26px rgba(0, 0, 0, 0.65)',
              }}
            >
              {data.hook.headline}
            </h1>

            <div
              style={{
                flex: 1,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {hookVisual ? (
                <MotionGraphicStage
                  visual={hookVisual}
                  theme={data.theme}
                  durationInFrames={hookFrames}
                />
              ) : null}
            </div>
          </AbsoluteFill>
          {hookShowLocalCaptions ? (
            <ViralCaptions
              captions={data.hook.captions}
              fallbackText={data.hook.narration}
              durationInFrames={hookFrames}
              theme={data.theme}
              captionStyle={data.captionStyle}
            />
          ) : null}
          {data.hook.resolvedAudio ? <Audio src={staticFile(data.hook.resolvedAudio)} /> : null}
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
            durationInFrames={duration}
            useGlobalCaptions={useGlobalCaptions}
          />
        </Sequence>
      ))}

      {/* Outro Sequence */}
      <Sequence from={cursor} durationInFrames={outroFrames}>
        <SceneTransitionShell durationInFrames={outroFrames}>
          <KineticBackdrop
            theme={data.theme}
            variant={data.scenes.length + 2}
            durationInFrames={outroFrames}
          />
          <OptionalMediaLayer
            mediaSrc={data.outro.resolvedMedia}
            mediaType={data.outro.mediaType}
            durationInFrames={outroFrames}
            variant={data.scenes.length + 2}
          />
          <AbsoluteFill
            style={{
              color: data.theme.text,
              fontFamily: FONT_FAMILY,
              direction: 'rtl',
              paddingTop: 200,
              paddingBottom: 485,
              paddingRight: 64,
              paddingLeft: 84,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 44,
                lineHeight: 1.4,
                fontWeight: 800,
                color: data.theme.text,
                maxWidth: 840,
              }}
            >
              {data.outro.headline}
            </h2>

            <div
              style={{
                flex: 1,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {outroVisual ? (
                <MotionGraphicStage
                  visual={outroVisual}
                  theme={data.theme}
                  durationInFrames={outroFrames}
                />
              ) : null}
            </div>
          </AbsoluteFill>
          {outroShowLocalCaptions ? (
            <ViralCaptions
              captions={data.outro.captions}
              fallbackText={data.outro.narration}
              durationInFrames={outroFrames}
              theme={data.theme}
              captionStyle={data.captionStyle}
            />
          ) : null}
          {data.outro.resolvedAudio ? <Audio src={staticFile(data.outro.resolvedAudio)} /> : null}
        </SceneTransitionShell>
      </Sequence>

      {/* Global synced ViralCaptions (hidden once Brand Outro begins) */}
      {useGlobalCaptions && !inBrandOutro ? (
        <ViralCaptions
          captions={data.globalCaptions}
          durationInFrames={contentEndFrame}
          theme={data.theme}
          captionStyle={data.captionStyle}
        />
      ) : null}

      {/* Sleek Bottom Segmented Progress Bar (hidden during Brand Outro) */}
      {!inBrandOutro ? (
        <div
          style={{
            position: 'absolute',
            bottom: 292,
            right: 120,
            left: 120,
            zIndex: 30,
            display: 'flex',
            gap: 10,
            direction: 'rtl',
          }}
        >
          {allSegments.map((seg, i) => {
            const localProgress = Math.max(
              0,
              Math.min(1, (frame - seg.from) / Math.max(1, seg.duration))
            );
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${localProgress * 100}%`,
                    height: '100%',
                    backgroundColor: data.theme.accent,
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Automatic PubLab Branded End-Card Motion Graphic (Logo + Website + Telegram/Instagram) */}
      {brandOutroFrames > 0 ? (
        <Sequence from={contentEndFrame} durationInFrames={brandOutroFrames}>
          <PubLabBrandOutro
            durationInFrames={brandOutroFrames}
            config={data.brandOutro}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
