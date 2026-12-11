// The film « D'un seul trait » (one minute, black and white: the story of the
// neon film told in the picture of « La salle »), which the home page opens
// on behind a curtain of light: where its files are served from, under
// public/film/, one folder per language. Its words are burned into the
// picture, so the English pages play the English cut and /fr/ the French
// one; the subtitles say the same words, for whoever needs them as text.
//
// Three sizes of the same render: the 720p for a screen up to 820 CSS
// pixels wide (a phone, a tablet upright), the 1440p for a screen more than
// 1920 real pixels wide (its CSS width times its pixel ratio), the 1080p
// elsewhere.
// The page asks for the video only on the first scroll, or on a press of
// « Watch the film », so its addresses are data attributes, never a src the
// first load would fetch.
import type { Lang } from './i18n';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const film = (lang: Lang) => {
  const dir = `${base}film/${lang}/`;
  return {
    /** H.264 and AAC (Safari on iPhone plays no MP3 sound in an MP4),
     *  2560 x 1440, about 37 MB. */
    large: `${dir}film-1440-web.mp4`,
    /** The same, 1920 x 1080, about 19 MB. */
    medium: `${dir}film-1080.mp4`,
    /** The same, 1280 x 720, about 14 MB, for a phone. */
    small: `${dir}film-720.mp4`,
    subtitles: `${dir}film-${lang}.vtt`,
    /** Its last shot, the diagram with the name: the still of the film at
     *  rest, the small one on a phone. */
    poster: `${dir}poster.webp`,
    posterSmall: `${dir}poster-960.webp`,
    /** The width in real pixels above which the 1440p plays. */
    largeAbove: 1920,
    /** The width in CSS pixels up to which the 720p plays. */
    smallUpTo: 820,
  } as const;
};
