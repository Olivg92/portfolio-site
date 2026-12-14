// The tab's icon: the logo (src/logo.ts) on its dark tile, with its glow. A
// file of its own, outside the page's styles, so its colours are written
// out: those of tokens.css (the tile a shade above --bg, the line --ink).
// The line is thicker than in the header, so that it still reads at 16 px.
import type { APIRoute } from 'astro';
import { initials } from '../logo';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="0.7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect width="64" height="64" rx="14" fill="#101012"/>
<path d="${initials}" fill="none" stroke="#f2f2f2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#g)" transform="translate(32 32) scale(0.86) translate(-32 -32)"/>
</svg>
`;

export const GET: APIRoute = () => new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
