import React, { useEffect, useState } from 'react';
import {
  ArrangementPreset,
  ArtworkItem,
  ClockStyle,
  FrameFinish,
  WallMoodId,
} from '../types/gallery';
import { WALL_MOODS } from '../data/wallMoods';
import { DecorativeClock } from './DecorativeClock';
import { buildPosterFallbackUrl } from '../utils/posterFallback';

interface RoomVisualizerStageProps {
  arrangement: ArrangementPreset;
  moodId: WallMoodId;
  frameFinish: FrameFinish;
  artworks: ArtworkItem[];
  artworkOffset: number;
  clockStyle: ClockStyle;
  isPlaying: boolean;
}

const FRAME_BORDER_STYLES: Record<
  FrameFinish,
  { border: string; shadow: string }
> = {
  'matte-black': {
    border: '2.5px solid #16181c',
    shadow: '0 8px 18px rgba(0,0,0,0.48), 0 2px 3px rgba(0,0,0,0.35)',
  },
  'brushed-gold': {
    border: '2.5px solid #b89246',
    shadow: '0 8px 18px rgba(0,0,0,0.42), inset 0 0 0 1px rgba(236,181,94,0.4)',
  },
  'natural-oak': {
    border: '3px solid #9c744c',
    shadow: '0 8px 18px rgba(0,0,0,0.40), inset 0 0 0 1px rgba(226,192,150,0.35)',
  },
  'frameless-canvas': {
    border: '1px solid rgba(15,15,18,0.45)',
    shadow: '0 8px 18px rgba(0,0,0,0.50), 2px 2px 0px rgba(20,20,24,0.65)',
  },
};

export const RoomVisualizerStage: React.FC<RoomVisualizerStageProps> = ({
  arrangement,
  moodId,
  frameFinish,
  artworks,
  artworkOffset,
  clockStyle,
}) => {
  const mood = WALL_MOODS[moodId];
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  // Clear latched image failures whenever the artwork list changes
  // (theme switch / new search / new uploads) so images can retry.
  useEffect(() => {
    setFailedUrls({});
  }, [artworks]);

  const resolveArtworkSrc = (art: ArtworkItem): string => {
    if (!art.imageUrl || failedUrls[art.id]) {
      return buildPosterFallbackUrl(art.fallbackSeed, art.title);
    }
    return art.imageUrl;
  };

  const handleImageError = (id: string) => {
    setFailedUrls((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const safeArtworks = artworks.length > 0 ? artworks : [];
  const muralMaster =
    safeArtworks.length > 0
      ? safeArtworks[artworkOffset % safeArtworks.length]
      : null;

  const isSplitMural =
    arrangement.splitMode === 'split-mural' && Boolean(arrangement.muralBounds);

  // Clean wall-mask color matched to selected mood when showing clock-centerpiece swaps
  const solidWallMaskColor = (() => {
    switch (moodId) {
      case 'dark-charcoal':
        return 'linear-gradient(180deg, #1b1f26 0%, #242932 65%, #1d2128 100%)';
      case 'warm-beige':
        return 'linear-gradient(180deg, #dfd3c4 0%, #d3c4b2 65%, #c7b6a2 100%)';
      case 'crisp-white':
        return 'linear-gradient(180deg, #f3f4f6 0%, #e9ebee 65%, #dfe2e6 100%)';
      case 'industrial-concrete':
        return 'linear-gradient(180deg, #63676e 0%, #52565c 65%, #46494f 100%)';
    }
  })();

  return (
    <div
      className="relative flex items-center justify-center w-full h-full select-none"
      style={{
        aspectRatio: `${arrangement.imageWidth} / ${arrangement.imageHeight}`,
      }}
    >
      {/* Room Photo Base */}
      <div className="relative w-full h-full overflow-hidden rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
        <img
          src={arrangement.roomImage}
          alt={arrangement.name}
          className="w-full h-full object-fill transition-all duration-700 ease-out"
          style={{ filter: mood.roomImageFilter }}
          draggable={false}
        />

        {/* Upper Wall Mood Tint / Clean Wall Mask for Clock Swaps */}
        {arrangement.useWallMask ? (
          <div
            className="absolute inset-x-0 top-0 pointer-events-none transition-all duration-700"
            style={{
              height: `${arrangement.wallMask.horizonPct}%`,
              background: solidWallMaskColor,
              clipPath: arrangement.wallMask.clipPath,
              maskImage: arrangement.wallMask.clipPath
                ? 'linear-gradient(155deg, black 72%, transparent 94%)'
                : 'linear-gradient(to bottom, black 95%, transparent 100%)',
              WebkitMaskImage: arrangement.wallMask.clipPath
                ? 'linear-gradient(155deg, black 72%, transparent 94%)'
                : 'linear-gradient(to bottom, black 95%, transparent 100%)',
            }}
          />
        ) : (
          <div
            className="absolute inset-x-0 top-0 pointer-events-none transition-all duration-700"
            style={{
              height: `${arrangement.wallMask.horizonPct}%`,
              background: mood.wallTintGradient,
              mixBlendMode: mood.wallBlendMode,
              opacity: mood.wallTintOpacity,
              maskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)',
            }}
          />
        )}

        {/* Industrial Concrete / Subtle Wall Texture Overlay */}
        {mood.textureType === 'concrete-brick' && (
          <div
            className="absolute inset-x-0 top-0 pointer-events-none opacity-25 mix-blend-overlay transition-opacity duration-700"
            style={{
              height: `${arrangement.wallMask.horizonPct}%`,
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.22) 1px, transparent 0)',
              backgroundSize: '18px 18px',
              backgroundPosition: '0 0, 9px 9px',
            }}
          />
        )}

        {/* Dramatic Gallery Lighting & Spotlight Wash */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{ background: mood.lightingOverlay }}
        />

        {/* Exact Frame & Clock Slots */}
        <div className="absolute inset-0">
          {arrangement.slots.map((slot, idx) => {
            if (slot.isClockSlot) {
              return (
                <div
                  key={slot.id}
                  className="absolute transition-all duration-500 flex items-center justify-center"
                  style={{
                    left: `${slot.left}%`,
                    top: `${slot.top}%`,
                    width: `${slot.width}%`,
                    height: `${slot.height}%`,
                    transform: slot.transform,
                    transformOrigin: slot.transformOrigin,
                  }}
                >
                  <DecorativeClock
                    styleVariant={clockStyle}
                    isDarkWall={mood.isDark}
                    className="w-full h-full"
                  />
                </div>
              );
            }

            const activeFinish =
              frameFinish === 'frameless-canvas' || slot.finishOverride === 'frameless-canvas'
                ? 'frameless-canvas'
                : frameFinish;
            const styleSpec = FRAME_BORDER_STYLES[activeFinish];

            const artItem = isSplitMural
              ? muralMaster
              : safeArtworks.length > 0
              ? safeArtworks[(artworkOffset + idx) % safeArtworks.length]
              : null;

            const artSrc = artItem ? resolveArtworkSrc(artItem) : '';

            return (
              <div
                key={slot.id}
                className="absolute overflow-hidden transition-all duration-500 ease-out group"
                style={{
                  left: `${slot.left}%`,
                  top: `${slot.top}%`,
                  width: `${slot.width}%`,
                  height: `${slot.height}%`,
                  transform: slot.transform,
                  transformOrigin: slot.transformOrigin,
                  clipPath: slot.clipPath,
                  boxShadow: styleSpec.shadow,
                  border: styleSpec.border,
                }}
              >
                <div className="relative w-full h-full overflow-hidden bg-neutral-900">
                  {artItem && isSplitMural && arrangement.muralBounds ? (
                    <img
                      key={`${artItem.id}-${slot.id}`}
                      src={artSrc}
                      alt={artItem.title}
                      onError={() => handleImageError(artItem.id)}
                      referrerPolicy="no-referrer"
                      className="absolute max-w-none object-cover transition-opacity duration-700"
                      style={{
                        left: `${-((slot.left - arrangement.muralBounds.left) / slot.width) * 100}%`,
                        top: `${-((slot.top - arrangement.muralBounds.top) / slot.height) * 100}%`,
                        width: `${(arrangement.muralBounds.width / slot.width) * 100}%`,
                        height: `${(arrangement.muralBounds.height / slot.height) * 100}%`,
                      }}
                      draggable={false}
                    />
                  ) : artItem ? (
                    <img
                      key={`${artItem.id}-${slot.id}`}
                      src={artSrc}
                      alt={artItem.title}
                      onError={() => handleImageError(artItem.id)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-all duration-700 group-hover:scale-[1.03]"
                      draggable={false}
                    />
                  ) : null}

                  {/* Subtle Museum Glass Reflection & Inner Depth Vignette */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 36%, rgba(0,0,0,0.08) 100%)',
                      boxShadow: 'inset 0 0 8px rgba(0,0,0,0.28)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
