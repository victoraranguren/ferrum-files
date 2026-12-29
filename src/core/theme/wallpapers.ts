export type WallpaperId =
  | 'none'
  | 'aurora-peaks'
  | 'tokyo-dusk'
  | 'desert-dunes'
  | 'ocean-mist'
  | 'synth-horizon'
  | 'minimal-silk'
  | 'custom';

export interface StockWallpaper {
  id: Exclude<WallpaperId, 'none' | 'custom'>;
  name: string;
  tone: 'dark' | 'light';
  dataUrl: string;
}

function svgToDataUrl(svg: string): string {
  const compact = svg.replace(/\s+/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

const AURORA_PEAKS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050816"/>
      <stop offset="52%" stop-color="#0b1f3a"/>
      <stop offset="100%" stop-color="#123452"/>
    </linearGradient>
    <radialGradient id="aur1" cx="35%" cy="30%" r="48%">
      <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.58"/>
      <stop offset="55%" stop-color="#10b981" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#0b1f3a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="aur2" cx="72%" cy="24%" r="44%">
      <stop offset="0%" stop-color="#34d399" stop-opacity="0.48"/>
      <stop offset="50%" stop-color="#3b82f6" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0b1f3a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0"/>
      <stop offset="30%" stop-color="#2dd4bf" stop-opacity="0.5"/>
      <stop offset="65%" stop-color="#38bdf8" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#818cf8" stop-opacity="0"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="28"/>
    </filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#sky)"/>
  <g fill="#e2f2ff" opacity="0.72">
    <circle cx="140" cy="110" r="1.4"/><circle cx="290" cy="70" r="1.1"/><circle cx="430" cy="160" r="1.6"/>
    <circle cx="580" cy="95" r="1"/><circle cx="710" cy="52" r="1.5"/><circle cx="880" cy="128" r="1.2"/>
    <circle cx="1040" cy="80" r="1.6"/><circle cx="1180" cy="145" r="1"/><circle cx="1340" cy="64" r="1.5"/>
    <circle cx="1480" cy="130" r="1.2"/><circle cx="210" cy="240" r="1"/><circle cx="960" cy="210" r="1.3"/>
    <circle cx="1260" cy="220" r="1.1"/><circle cx="1510" cy="260" r="1.3"/><circle cx="78" cy="310" r="1"/>
  </g>
  <ellipse cx="520" cy="300" rx="680" ry="260" fill="url(#aur1)"/>
  <ellipse cx="1120" cy="260" rx="600" ry="230" fill="url(#aur2)"/>
  <path d="M-80 420 C240 240, 480 460, 820 270 C1120 110, 1360 320, 1680 180 L1680 390 C1340 480, 1080 280, 820 430 C520 590, 260 400, -80 540 Z" fill="url(#ribbon)" filter="url(#glow)"/>
  <path d="M0 730 L180 610 L350 700 L560 540 L780 690 L960 570 L1180 680 L1410 520 L1600 660 L1600 1000 L0 1000 Z" fill="#102741"/>
  <path d="M0 790 L240 650 L460 760 L710 610 L980 760 L1250 620 L1600 760 L1600 1000 L0 1000 Z" fill="#0b1c30"/>
  <path d="M0 845 L190 730 L420 820 L650 690 L890 830 L1160 715 L1430 825 L1600 750 L1600 1000 L0 1000 Z" fill="#081322"/>
  <path d="M0 905 L310 815 L620 890 L980 800 L1320 885 L1600 830 L1600 1000 L0 1000 Z" fill="#050b14"/>
</svg>`;

const TOKYO_DUSK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#141833"/>
      <stop offset="44%" stop-color="#312e5f"/>
      <stop offset="76%" stop-color="#7e4a73"/>
      <stop offset="100%" stop-color="#e07a5f"/>
    </linearGradient>
    <radialGradient id="sun" cx="50%" cy="68%" r="28%">
      <stop offset="0%" stop-color="#fde68a" stop-opacity="0.9"/>
      <stop offset="45%" stop-color="#fb923c" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#e07a5f" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ts)"/>
  <circle cx="800" cy="650" r="340" fill="url(#sun)"/>
  <circle cx="800" cy="630" r="108" fill="#ffd9a0" opacity="0.88"/>
  <path d="M220 530 C320 500, 470 510, 560 535 L200 545 Z" fill="#f3a683" opacity="0.24"/>
  <path d="M1040 490 C1160 462, 1320 470, 1440 495 L1010 505 Z" fill="#f8c291" opacity="0.22"/>
  <path d="M360 800 L680 560 L770 492 Q800 474 830 492 L920 560 L1240 800 Z" fill="#232042"/>
  <path d="M742 513 Q800 470 858 513 L836 536 L812 522 L796 544 L772 522 Z" fill="#f5e6e8" opacity="0.86"/>
  <path d="M0 780 Q280 735 560 770 T1120 755 T1600 785 L1600 1000 L0 1000 Z" fill="#1b1833"/>
  <g fill="#121024">
    <rect x="0" y="835" width="1600" height="165"/>
    <rect x="70" y="795" width="52" height="50"/><rect x="135" y="760" width="44" height="85"/>
    <rect x="200" y="805" width="66" height="40"/><rect x="310" y="775" width="38" height="70"/>
    <rect x="1180" y="785" width="56" height="60"/><rect x="1250" y="742" width="48" height="103"/>
    <rect x="1315" y="770" width="62" height="75"/><rect x="1405" y="792" width="70" height="53"/>
    <rect x="1495" y="758" width="46" height="87"/>
  </g>
  <g fill="#ffd6a5" opacity="0.55">
    <rect x="146" y="775" width="5" height="5"/><rect x="160" y="790" width="5" height="5"/>
    <rect x="1262" y="758" width="5" height="5"/><rect x="1276" y="782" width="5" height="5"/>
    <rect x="1330" y="786" width="6" height="5"/><rect x="1508" y="772" width="5" height="5"/>
  </g>
</svg>`;

const DESERT_DUNES_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ds" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b1429"/>
      <stop offset="48%" stop-color="#4e2a4f"/>
      <stop offset="78%" stop-color="#b4535a"/>
      <stop offset="100%" stop-color="#f09c6d"/>
    </linearGradient>
    <linearGradient id="d1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9a4257"/><stop offset="100%" stop-color="#cf6f5e"/>
    </linearGradient>
    <linearGradient id="d2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6b2d4c"/><stop offset="100%" stop-color="#9f4a53"/>
    </linearGradient>
    <linearGradient id="d3" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3f1e3b"/><stop offset="100%" stop-color="#6c3148"/>
    </linearGradient>
    <linearGradient id="d4" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#221125"/><stop offset="100%" stop-color="#3d1c34"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ds)"/>
  <circle cx="1220" cy="215" r="56" fill="#fdecc8" opacity="0.9"/>
  <circle cx="1244" cy="202" r="50" fill="#2c1d38"/>
  <path d="M0 615 Q340 490 740 600 T1600 540 L1600 1000 L0 1000 Z" fill="url(#d1)"/>
  <path d="M0 695 Q420 560 880 685 T1600 620 L1600 1000 L0 1000 Z" fill="url(#d2)"/>
  <path d="M0 780 Q320 650 760 765 T1600 725 L1600 1000 L0 1000 Z" fill="url(#d3)"/>
  <path d="M0 865 Q480 740 990 855 T1600 810 L1600 1000 L0 1000 Z" fill="url(#d4)"/>
</svg>`;

const OCEAN_MIST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="os" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#07131a"/>
      <stop offset="50%" stop-color="#113240"/>
      <stop offset="100%" stop-color="#1e5363"/>
    </linearGradient>
    <radialGradient id="mg" cx="62%" cy="28%" r="36%">
      <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#113240" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#os)"/>
  <circle cx="990" cy="280" r="320" fill="url(#mg)"/>
  <circle cx="990" cy="270" r="64" fill="#e0f2fe" opacity="0.86"/>
  <path d="M0 570 C280 510, 560 630, 860 565 C1160 500, 1380 610, 1600 545 L1600 1000 L0 1000 Z" fill="#184a5a" opacity="0.9"/>
  <path d="M0 645 C300 710, 620 580, 940 655 C1240 725, 1420 605, 1600 650 L1600 1000 L0 1000 Z" fill="#123a48"/>
  <path d="M0 730 C260 660, 580 780, 900 725 C1200 675, 1410 770, 1600 720 L1600 1000 L0 1000 Z" fill="#0d2c38"/>
  <path d="M0 815 C320 865, 680 755, 1020 825 C1290 880, 1460 795, 1600 830 L1600 1000 L0 1000 Z" fill="#091f28"/>
  <path d="M0 900 C360 855, 760 945, 1140 895 C1360 865, 1490 915, 1600 895 L1600 1000 L0 1000 Z" fill="#051319"/>
</svg>`;

const SYNTH_HORIZON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050814"/>
      <stop offset="56%" stop-color="#0d1b38"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="orb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="60%" stop-color="#818cf8"/>
      <stop offset="100%" stop-color="#c084fc"/>
    </linearGradient>
    <radialGradient id="hg" cx="50%" cy="62%" r="45%">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#050814" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ss)"/>
  <ellipse cx="800" cy="610" rx="700" ry="210" fill="url(#hg)"/>
  <circle cx="800" cy="540" r="150" fill="url(#orb)" opacity="0.88"/>
  <path d="M0 620 L220 510 L400 585 L590 485 L760 595 L910 515 L1100 580 L1320 475 L1600 605 L1600 640 L0 640 Z" fill="#060c1a"/>
  <rect x="0" y="620" width="1600" height="380" fill="#050b16"/>
  <g stroke="#22d3ee" stroke-opacity="0.34" stroke-width="1.5">
    <line x1="0" y1="620" x2="1600" y2="620"/>
    <line x1="0" y1="650" x2="1600" y2="650"/>
    <line x1="0" y1="690" x2="1600" y2="690"/>
    <line x1="0" y1="745" x2="1600" y2="745"/>
    <line x1="0" y1="818" x2="1600" y2="818"/>
    <line x1="0" y1="910" x2="1600" y2="910"/>
    <line x1="800" y1="620" x2="800" y2="1000"/>
    <line x1="720" y1="620" x2="480" y2="1000"/>
    <line x1="640" y1="620" x2="160" y2="1000"/>
    <line x1="560" y1="620" x2="-160" y2="1000"/>
    <line x1="880" y1="620" x2="1120" y2="1000"/>
    <line x1="960" y1="620" x2="1440" y2="1000"/>
    <line x1="1040" y1="620" x2="1760" y2="1000"/>
  </g>
</svg>`;

const MINIMAL_SILK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ms" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="50%" stop-color="#e2edf8"/>
      <stop offset="100%" stop-color="#f1ebe3"/>
    </linearGradient>
    <linearGradient id="sr1" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#c7d2fe" stop-opacity="0.16"/>
    </linearGradient>
    <linearGradient id="sr2" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#fed7aa" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.22"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ms)"/>
  <path d="M-120 260 C280 80, 620 420, 1080 180 C1340 45, 1520 210, 1740 120 L1740 620 C1420 500, 1180 740, 820 540 C480 350, 220 620, -120 480 Z" fill="url(#sr1)"/>
  <path d="M-100 680 C260 520, 580 860, 1020 640 C1320 490, 1510 720, 1740 590 L1740 1080 L-100 1080 Z" fill="url(#sr2)"/>
</svg>`;

export const STOCK_WALLPAPERS: ReadonlyArray<StockWallpaper> = [
  {
    id: 'aurora-peaks',
    name: 'Aurora Boreal',
    tone: 'dark',
    dataUrl: svgToDataUrl(AURORA_PEAKS_SVG),
  },
  {
    id: 'tokyo-dusk',
    name: 'Horizonte Tokio',
    tone: 'dark',
    dataUrl: svgToDataUrl(TOKYO_DUSK_SVG),
  },
  {
    id: 'desert-dunes',
    name: 'Dunas al Ocaso',
    tone: 'dark',
    dataUrl: svgToDataUrl(DESERT_DUNES_SVG),
  },
  {
    id: 'ocean-mist',
    name: 'Niebla Oceánica',
    tone: 'dark',
    dataUrl: svgToDataUrl(OCEAN_MIST_SVG),
  },
  {
    id: 'synth-horizon',
    name: 'Horizonte Warp',
    tone: 'dark',
    dataUrl: svgToDataUrl(SYNTH_HORIZON_SVG),
  },
  {
    id: 'minimal-silk',
    name: 'Seda Clara',
    tone: 'light',
    dataUrl: svgToDataUrl(MINIMAL_SILK_SVG),
  },
];

export const WALLPAPER_IDS: ReadonlyArray<WallpaperId> = [
  'none',
  ...STOCK_WALLPAPERS.map((w) => w.id),
  'custom',
];

export function localPathToMediaUrl(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('ferrum-media://')
  ) {
    return trimmed;
  }
  const encoded = trimmed
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const normalized = encoded.startsWith('/') ? encoded : `/${encoded}`;
  return `ferrum-media://localhost${normalized}`;
}

export function resolveWallpaperCssUrl(
  wallpaperId: WallpaperId,
  customWallpaper: string,
): string | null {
  if (wallpaperId === 'none') return null;
  if (wallpaperId === 'custom') {
    const resolved = localPathToMediaUrl(customWallpaper);
    return resolved ? `url("${resolved.replace(/"/g, '\\"')}")` : null;
  }
  const stock = STOCK_WALLPAPERS.find((w) => w.id === wallpaperId);
  return stock ? `url("${stock.dataUrl}")` : null;
}
