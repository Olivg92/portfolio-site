// The film « D'un seul trait » (one minute, black and white: the story of the
// neon film told in the picture of « La salle »), played in the opening
// of the home page: where its files are served from, under public/film/.
// The page asks for the video only once the visitor scrolls towards it, so
// its address is a data attribute, never a src the first load would fetch.
// Its words are burned into the picture, in French; the subtitles say the
// same, and the English ones translate them.
import type { Lang } from './i18n';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const film = {
  /** H.264, 1080p, with its sound: every browser plays it. */
  mp4: `${base}film/trait-1080.mp4`,
  /** The same in VP9, smaller, for the browsers that read it. */
  webm: `${base}film/trait-1080.webm`,
  subtitles: (lang: Lang) => `${base}film/trait-${lang}.vtt`,
  /** Where the film opens, in seconds: it has no fade from black. */
  start: 0,
} as const;
