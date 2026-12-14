// The tab's icon: the logo (src/logo.ts) on its dark tile. A file of its
// own, outside the page's styles, so its colours are written out: those of
// tokens.css (the tile a shade above --bg, the line --ink, the lights
// --red-light and --blue-light). The line is thicker than in the header, so
// that it still reads at 16 px.
import type { APIRoute } from 'astro';
import { initials, lights } from '../logo';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#101012"/>
<g transform="translate(32 32) scale(0.9) translate(-32 -32)">
<path d="${initials}" fill="none" stroke="#f2f2f2" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="${lights.red.x}" cy="${lights.red.y}" r="5.6" fill="#ff4636"/>
<circle cx="${lights.blue.x}" cy="${lights.blue.y}" r="5.6" fill="#4d8dff"/>
</g>
</svg>
`;

export const GET: APIRoute = () => new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
