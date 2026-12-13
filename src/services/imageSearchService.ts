import { ArtworkItem } from '../types/gallery';
import { THEME_CATALOG } from '../data/themesCatalog';

export interface SearchResultBundle {
  items: ArtworkItem[];
  sourceLabel: string;
}

/**
 * Automated Hybrid Image Search Engine:
 * 1. Matches local curated catalog themes immediately.
 * 2. Queries open, zero-key CORS APIs in parallel (TVMaze, Kitsu Anime,
 *    iTunes Album Art, Wikimedia Commons, and Art Institute of Chicago)
 *    so any pop-culture, sports, music, or interior photography query
 *    automatically populates the room frames.
 */
export async function searchWallArtworks(rawQuery: string): Promise<SearchResultBundle> {
  const query = rawQuery.trim();
  if (!query) {
    return { items: [], sourceLabel: 'Curated Catalog' };
  }

  const lower = query.toLowerCase();

  // 1. Check local catalog match first
  const localMatches: ArtworkItem[] = [];
  for (const theme of THEME_CATALOG) {
    const themeHits =
      theme.label.toLowerCase().includes(lower) ||
      theme.category.toLowerCase().includes(lower) ||
      theme.description.toLowerCase().includes(lower);
    if (themeHits) {
      localMatches.push(...theme.artworks);
    } else {
      for (const art of theme.artworks) {
        if (
          art.title.toLowerCase().includes(lower) ||
          art.subtitle.toLowerCase().includes(lower)
        ) {
          localMatches.push(art);
        }
      }
    }
  }

  // 2. Query open image APIs in parallel with short timeouts
  const encoded = encodeURIComponent(query);
  const encodedPlus = encodeURIComponent(query).replace(/%20/g, '+');

  const fetchers = [
    fetchTvMaze(encodedPlus, query),
    fetchKitsuAnime(encodedPlus, query),
    fetchWikimediaCommons(encoded, query),
    fetchOpenverse(encoded, query),
    fetchItunesMusic(encodedPlus, query),
    fetchArtInstitute(encoded, query),
  ];

  const settled = await Promise.allSettled(fetchers);
  const apiItems: ArtworkItem[] = [];
  const activeSources: string[] = [];

  settled.forEach((res) => {
    if (res.status === 'fulfilled' && res.value.items.length > 0) {
      activeSources.push(res.value.source);
      apiItems.push(...res.value.items);
    }
  });

  // Deduplicate by imageUrl while preferring local matches first
  const seen = new Set<string>();
  const combined: ArtworkItem[] = [];
  for (const item of [...localMatches, ...apiItems]) {
    if (item.imageUrl && !seen.has(item.imageUrl)) {
      seen.add(item.imageUrl);
      combined.push(item);
    }
  }

  const sourceLabel =
    localMatches.length > 0 && activeSources.length > 0
      ? `Local Catalog + ${activeSources.join(' · ')}`
      : localMatches.length > 0
      ? 'Local Curated Catalog'
      : activeSources.length > 0
      ? `Live API (${activeSources.join(' · ')})`
      : 'Curated Fallback';

  return { items: combined.slice(0, 18), sourceLabel };
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchTvMaze(encodedPlus: string, query: string) {
  const items: ArtworkItem[] = [];
  const searchRes = await fetchWithTimeout(`https://api.tvmaze.com/search/shows?q=${encodedPlus}`);
  if (!searchRes.ok) return { source: 'TVMaze', items };
  const shows = (await searchRes.json()) as Array<{
    show: { id: number; name: string; image?: { original?: string; medium?: string } };
  }>;

  if (shows.length > 0) {
    const topShow = shows[0].show;
    try {
      const imgRes = await fetchWithTimeout(`https://api.tvmaze.com/shows/${topShow.id}/images`);
      if (imgRes.ok) {
        const imgs = (await imgRes.json()) as Array<{
          id: number;
          type: string;
          resolutions?: { original?: { url?: string } };
        }>;
        imgs.slice(0, 6).forEach((img, idx) => {
          const url = img.resolutions?.original?.url;
          if (url) {
            items.push(makeApiArtwork(`tvmaze-${topShow.id}-${idx}`, `${topShow.name} #${idx + 1}`, 'Series Poster', query, url, 'noir'));
          }
        });
      }
    } catch {
      // Fallback to top show posters
    }

    shows.slice(0, 5).forEach((entry, idx) => {
      const url = entry.show.image?.original;
      if (url) {
        items.push(makeApiArtwork(`tvmaze-s-${entry.show.id}-${idx}`, entry.show.name, 'Film & Series', query, url, 'noir'));
      }
    });
  }
  return { source: 'TVMaze', items };
}

async function fetchKitsuAnime(encodedPlus: string, query: string) {
  const items: ArtworkItem[] = [];
  const res = await fetchWithTimeout(
    `https://kitsu.io/api/edge/anime?filter[text]=${encodedPlus}&page[limit]=5`
  );
  if (!res.ok) return { source: 'Kitsu', items };
  const data = (await res.json()) as {
    data?: Array<{
      id: string;
      attributes: {
        canonicalTitle?: string;
        posterImage?: { large?: string; original?: string };
      };
    }>;
  };
  (data.data || []).forEach((item, idx) => {
    const url = item.attributes.posterImage?.large || item.attributes.posterImage?.original;
    if (url) {
      items.push(
        makeApiArtwork(
          `kitsu-${item.id}-${idx}`,
          item.attributes.canonicalTitle || query,
          'Anime Edition',
          query,
          url,
          'anime'
        )
      );
    }
  });
  return { source: 'Kitsu Anime', items };
}

async function fetchItunesMusic(encodedPlus: string, query: string) {
  const items: ArtworkItem[] = [];
  const res = await fetchWithTimeout(
    `https://itunes.apple.com/search?term=${encodedPlus}&entity=album&limit=5`
  );
  if (!res.ok) return { source: 'iTunes', items };
  const data = (await res.json()) as {
    results?: Array<{
      collectionId: number;
      collectionName: string;
      artistName: string;
      artworkUrl100?: string;
    }>;
  };
  (data.results || []).forEach((album, idx) => {
    if (album.artworkUrl100) {
      const url = album.artworkUrl100.replace('100x100bb', '800x800bb');
      items.push(
        makeApiArtwork(
          `itunes-${album.collectionId}-${idx}`,
          album.collectionName,
          album.artistName,
          query,
          url,
          'music'
        )
      );
    }
  });
  return { source: 'Music Art', items };
}

async function fetchWikimediaCommons(encoded: string, query: string) {
  const items: ArtworkItem[] = [];
  const res = await fetchWithTimeout(
    `https://commons.wikimedia.org/w/api.php?origin=*&action=query&generator=search&gsrsearch=${encoded}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json`
  );
  if (!res.ok) return { source: 'Commons', items };
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        { title?: string; imageinfo?: Array<{ thumburl?: string; url?: string }> }
      >;
    };
  };
  const pages = Object.values(data.query?.pages || {});
  pages.forEach((p, idx) => {
    const rawUrl = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url;
    if (rawUrl && /\.(jpe?g|png|webp)(\?|$)/i.test(rawUrl)) {
      const cleanTitle = (p.title || query).replace(/^File:/i, '').replace(/\.[^.]+$/, '');
      items.push(
        makeApiArtwork(`commons-${idx}-${cleanTitle.slice(0, 10)}`, cleanTitle, 'Open Gallery Archive', query, rawUrl, 'classic')
      );
    }
  });
  return { source: 'Wikimedia', items };
}

async function fetchOpenverse(encoded: string, query: string) {
  const items: ArtworkItem[] = [];
  const res = await fetchWithTimeout(
    `https://api.openverse.org/v1/images/?q=${encoded}&page_size=10&license_type=all`
  );
  if (!res.ok) return { source: 'Openverse', items };
  const data = (await res.json()) as {
    results?: Array<{ id?: string; title?: string; url?: string; source?: string }>;
  };
  (data.results || []).forEach((r, idx) => {
    if (r.url && /\.(jpe?g|png|webp)(\?|$)/i.test(r.url)) {
      items.push(
        makeApiArtwork(
          `openverse-${r.id || idx}`,
          r.title || query,
          `Openverse · ${r.source || 'Archive'}`,
          query,
          r.url,
          'classic'
        )
      );
    }
  });
  return { source: 'Openverse', items };
}

async function fetchArtInstitute(encoded: string, query: string) {
  const items: ArtworkItem[] = [];
  const res = await fetchWithTimeout(
    `https://api.artic.edu/api/v1/artworks/search?q=${encoded}&fields=id,title,artist_title,image_id&limit=5`
  );
  if (!res.ok) return { source: 'ArtIC', items };
  const data = (await res.json()) as {
    data?: Array<{ id: number; title: string; artist_title?: string; image_id?: string }>;
  };
  (data.data || []).forEach((art) => {
    if (art.image_id) {
      const url = `https://www.artic.edu/iiif/2/${art.image_id}/full/843,/0/default.jpg`;
      items.push(
        makeApiArtwork(
          `artic-${art.id}`,
          art.title,
          art.artist_title || 'Museum Archive',
          query,
          url,
          'classic'
        )
      );
    }
  });
  return { source: 'Art Institute', items };
}

function makeApiArtwork(
  id: string,
  title: string,
  subtitle: string,
  query: string,
  imageUrl: string,
  motif: ArtworkItem['fallbackSeed']['motif']
): ArtworkItem {
  return {
    id,
    title,
    subtitle,
    themeId: `search:${query}`,
    imageUrl,
    fallbackSeed: {
      palette: ['#181b20', '#272c35', '#0f1114'],
      accent: '#d4af63',
      label: subtitle,
      motif,
    },
  };
}
