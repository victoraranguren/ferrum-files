import type { ThemeCategory } from '@/core/theme/themes';

export type WallpaperId =
  | 'none'
  | 'aurora-peaks'
  | 'tokyo-dusk'
  | 'desert-dunes'
  | 'ocean-mist'
  | 'synth-horizon'
  | 'minimal-silk'
  | 'konoha-moon'
  | 'soul-eclipse'
  | 'grand-sea'
  | 'saiyan-aura'
  | 'wisteria-night'
  | 'blood-eclipse'
  | 'nerv-geofront'
  | 'neo-tokyo-rain'
  | 'vinland-coast'
  | 'bebop-stars'
  | 'custom';

export interface StockWallpaper {
  id: Exclude<WallpaperId, 'none' | 'custom'>;
  name: string;
  category: ThemeCategory;
  series?: string;
  tone: 'dark' | 'light';
  dataUrl: string;
}

function svgToDataUrl(svg: string): string {
  const compact = svg.replace(/\s+/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

// --- Classic illustrated landscapes ---

const AURORA_PEAKS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050816"/><stop offset="52%" stop-color="#0b1f3a"/><stop offset="100%" stop-color="#123452"/>
    </linearGradient>
    <radialGradient id="a1" cx="35%" cy="30%" r="48%">
      <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.58"/><stop offset="55%" stop-color="#10b981" stop-opacity="0.24"/><stop offset="100%" stop-color="#0b1f3a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="a2" cx="72%" cy="24%" r="44%">
      <stop offset="0%" stop-color="#34d399" stop-opacity="0.48"/><stop offset="50%" stop-color="#3b82f6" stop-opacity="0.22"/><stop offset="100%" stop-color="#0b1f3a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="rb" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0"/><stop offset="30%" stop-color="#2dd4bf" stop-opacity="0.5"/>
      <stop offset="65%" stop-color="#38bdf8" stop-opacity="0.4"/><stop offset="100%" stop-color="#818cf8" stop-opacity="0"/>
    </linearGradient>
    <filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#sky)"/>
  <g fill="#e2f2ff" opacity="0.7">
    <circle cx="140" cy="110" r="1.4"/><circle cx="290" cy="70" r="1.1"/><circle cx="430" cy="160" r="1.6"/>
    <circle cx="710" cy="52" r="1.5"/><circle cx="1040" cy="80" r="1.6"/><circle cx="1340" cy="64" r="1.5"/><circle cx="1480" cy="130" r="1.2"/>
  </g>
  <ellipse cx="520" cy="300" rx="680" ry="260" fill="url(#a1)"/>
  <ellipse cx="1120" cy="260" rx="600" ry="230" fill="url(#a2)"/>
  <path d="M-80 420 C240 240, 480 460, 820 270 C1120 110, 1360 320, 1680 180 L1680 390 C1340 480, 1080 280, 820 430 C520 590, 260 400, -80 540 Z" fill="url(#rb)" filter="url(#g)"/>
  <path d="M0 730 L180 610 L350 700 L560 540 L780 690 L960 570 L1180 680 L1410 520 L1600 660 L1600 1000 L0 1000 Z" fill="#102741"/>
  <path d="M0 790 L240 650 L460 760 L710 610 L980 760 L1250 620 L1600 760 L1600 1000 L0 1000 Z" fill="#0b1c30"/>
  <path d="M0 845 L190 730 L420 820 L650 690 L890 830 L1160 715 L1430 825 L1600 750 L1600 1000 L0 1000 Z" fill="#081322"/>
  <path d="M0 905 L310 815 L620 890 L980 800 L1320 885 L1600 830 L1600 1000 L0 1000 Z" fill="#050b14"/>
</svg>`;

const TOKYO_DUSK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#141833"/><stop offset="44%" stop-color="#312e5f"/>
      <stop offset="76%" stop-color="#7e4a73"/><stop offset="100%" stop-color="#e07a5f"/>
    </linearGradient>
    <radialGradient id="sun" cx="50%" cy="68%" r="28%">
      <stop offset="0%" stop-color="#fde68a" stop-opacity="0.9"/><stop offset="45%" stop-color="#fb923c" stop-opacity="0.45"/><stop offset="100%" stop-color="#e07a5f" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ts)"/>
  <circle cx="800" cy="650" r="340" fill="url(#sun)"/>
  <circle cx="800" cy="630" r="108" fill="#ffd9a0" opacity="0.88"/>
  <path d="M360 800 L680 560 L770 492 Q800 474 830 492 L920 560 L1240 800 Z" fill="#232042"/>
  <path d="M742 513 Q800 470 858 513 L836 536 L812 522 L796 544 L772 522 Z" fill="#f5e6e8" opacity="0.86"/>
  <path d="M0 780 Q280 735 560 770 T1120 755 T1600 785 L1600 1000 L0 1000 Z" fill="#1b1833"/>
  <g fill="#121024">
    <rect x="0" y="835" width="1600" height="165"/>
    <rect x="70" y="795" width="52" height="50"/><rect x="135" y="760" width="44" height="85"/>
    <rect x="1180" y="785" width="56" height="60"/><rect x="1250" y="742" width="48" height="103"/>
    <rect x="1315" y="770" width="62" height="75"/><rect x="1495" y="758" width="46" height="87"/>
  </g>
</svg>`;

const DESERT_DUNES_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ds" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b1429"/><stop offset="48%" stop-color="#4e2a4f"/><stop offset="78%" stop-color="#b4535a"/><stop offset="100%" stop-color="#f09c6d"/>
    </linearGradient>
    <linearGradient id="d1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9a4257"/><stop offset="100%" stop-color="#cf6f5e"/></linearGradient>
    <linearGradient id="d2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#6b2d4c"/><stop offset="100%" stop-color="#9f4a53"/></linearGradient>
    <linearGradient id="d3" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3f1e3b"/><stop offset="100%" stop-color="#6c3148"/></linearGradient>
    <linearGradient id="d4" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#221125"/><stop offset="100%" stop-color="#3d1c34"/></linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ds)"/>
  <circle cx="1220" cy="215" r="56" fill="#fdecc8" opacity="0.9"/><circle cx="1244" cy="202" r="50" fill="#2c1d38"/>
  <path d="M0 615 Q340 490 740 600 T1600 540 L1600 1000 L0 1000 Z" fill="url(#d1)"/>
  <path d="M0 695 Q420 560 880 685 T1600 620 L1600 1000 L0 1000 Z" fill="url(#d2)"/>
  <path d="M0 780 Q320 650 760 765 T1600 725 L1600 1000 L0 1000 Z" fill="url(#d3)"/>
  <path d="M0 865 Q480 740 990 855 T1600 810 L1600 1000 L0 1000 Z" fill="url(#d4)"/>
</svg>`;

const OCEAN_MIST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="os" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#07131a"/><stop offset="50%" stop-color="#113240"/><stop offset="100%" stop-color="#1e5363"/>
    </linearGradient>
    <radialGradient id="mg" cx="62%" cy="28%" r="36%">
      <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.48"/><stop offset="100%" stop-color="#113240" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#os)"/>
  <circle cx="990" cy="280" r="320" fill="url(#mg)"/>
  <circle cx="990" cy="270" r="64" fill="#e0f2fe" opacity="0.86"/>
  <path d="M0 570 C280 510, 560 630, 860 565 C1160 500, 1380 610, 1600 545 L1600 1000 L0 1000 Z" fill="#184a5a"/>
  <path d="M0 645 C300 710, 620 580, 940 655 C1240 725, 1420 605, 1600 650 L1600 1000 L0 1000 Z" fill="#123a48"/>
  <path d="M0 730 C260 660, 580 780, 900 725 C1200 675, 1410 770, 1600 720 L1600 1000 L0 1000 Z" fill="#0d2c38"/>
  <path d="M0 815 C320 865, 680 755, 1020 825 C1290 880, 1460 795, 1600 830 L1600 1000 L0 1000 Z" fill="#091f28"/>
  <path d="M0 900 C360 855, 760 945, 1140 895 C1360 865, 1490 915, 1600 895 L1600 1000 L0 1000 Z" fill="#051319"/>
</svg>`;

const SYNTH_HORIZON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050814"/><stop offset="56%" stop-color="#0d1b38"/><stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="orb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/><stop offset="60%" stop-color="#818cf8"/><stop offset="100%" stop-color="#c084fc"/>
    </linearGradient>
    <radialGradient id="hg" cx="50%" cy="62%" r="45%">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.4"/><stop offset="100%" stop-color="#050814" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ss)"/>
  <ellipse cx="800" cy="610" rx="700" ry="210" fill="url(#hg)"/>
  <circle cx="800" cy="540" r="150" fill="url(#orb)" opacity="0.88"/>
  <path d="M0 620 L220 510 L400 585 L590 485 L760 595 L910 515 L1100 580 L1320 475 L1600 605 L1600 640 L0 640 Z" fill="#060c1a"/>
  <rect x="0" y="620" width="1600" height="380" fill="#050b16"/>
  <g stroke="#22d3ee" stroke-opacity="0.34" stroke-width="1.5">
    <line x1="0" y1="620" x2="1600" y2="620"/><line x1="0" y1="660" x2="1600" y2="660"/>
    <line x1="0" y1="715" x2="1600" y2="715"/><line x1="0" y1="795" x2="1600" y2="795"/><line x1="0" y1="900" x2="1600" y2="900"/>
    <line x1="800" y1="620" x2="800" y2="1000"/><line x1="710" y1="620" x2="460" y2="1000"/>
    <line x1="620" y1="620" x2="100" y2="1000"/><line x1="890" y1="620" x2="1140" y2="1000"/><line x1="980" y1="620" x2="1500" y2="1000"/>
  </g>
</svg>`;

const MINIMAL_SILK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ms" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/><stop offset="50%" stop-color="#e2edf8"/><stop offset="100%" stop-color="#f1ebe3"/>
    </linearGradient>
    <linearGradient id="sr1" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0%" stop-color="#93c5fd" stop-opacity="0.45"/><stop offset="100%" stop-color="#c7d2fe" stop-opacity="0.16"/></linearGradient>
    <linearGradient id="sr2" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#fed7aa" stop-opacity="0.4"/><stop offset="100%" stop-color="#bae6fd" stop-opacity="0.22"/></linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ms)"/>
  <path d="M-120 260 C280 80, 620 420, 1080 180 C1340 45, 1520 210, 1740 120 L1740 620 C1420 500, 1180 740, 820 540 C480 350, 220 620, -120 480 Z" fill="url(#sr1)"/>
  <path d="M-100 680 C260 520, 580 860, 1020 640 C1320 490, 1510 720, 1740 590 L1740 1080 L-100 1080 Z" fill="url(#sr2)"/>
</svg>`;

// --- Shonen illustrated wallpapers ---

const KONOHA_MOON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ks" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#140c0a"/><stop offset="55%" stop-color="#3b1d12"/><stop offset="100%" stop-color="#7c2d12"/>
    </linearGradient>
    <radialGradient id="km" cx="56%" cy="38%" r="36%">
      <stop offset="0%" stop-color="#fed7aa" stop-opacity="0.95"/><stop offset="40%" stop-color="#fb923c" stop-opacity="0.48"/><stop offset="100%" stop-color="#7c2d12" stop-opacity="0"/>
    </radialGradient>
    <filter id="kb"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#ks)"/>
  <circle cx="900" cy="390" r="390" fill="url(#km)"/>
  <circle cx="900" cy="380" r="142" fill="#ffedd5" opacity="0.92"/>
  <path d="M180 510 C420 420, 720 560, 1080 430 C1300 350, 1460 460, 1650 380 L1650 470 C1400 540, 1220 430, 960 540 C660 650, 380 520, 180 580 Z" fill="#f97316" opacity="0.22" filter="url(#kb)"/>
  <path d="M0 720 L210 590 L460 680 L760 550 L1080 675 L1380 540 L1600 660 L1600 1000 L0 1000 Z" fill="#23120c"/>
  <path d="M0 820 Q400 720 820 810 T1600 770 L1600 1000 L0 1000 Z" fill="#130a07"/>
  <g fill="#0c0605">
    <rect x="650" y="610" width="22" height="220"/><rect x="858" y="610" width="22" height="220"/>
    <path d="M590 605 Q765 578 940 605 L930 628 Q765 604 600 628 Z"/>
    <rect x="622" y="660" width="286" height="18" rx="4"/>
  </g>
  <g fill="#fdba74" opacity="0.72">
    <circle cx="420" cy="480" r="3"/><circle cx="1180" cy="540" r="2.5"/><circle cx="620" cy="310" r="2"/>
    <circle cx="1290" cy="360" r="3.2"/><circle cx="310" cy="610" r="2.2"/><circle cx="1060" cy="620" r="2.6"/>
  </g>
</svg>`;

const SOUL_ECLIPSE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bs" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050608"/><stop offset="55%" stop-color="#140c14"/><stop offset="100%" stop-color="#2a0a10"/>
    </linearGradient>
    <linearGradient id="sl" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ef4444" stop-opacity="0"/><stop offset="42%" stop-color="#ef4444" stop-opacity="0.92"/>
      <stop offset="58%" stop-color="#fda4af" stop-opacity="0.95"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
    <filter id="bg"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#bs)"/>
  <path d="M120 820 Q720 420 1480 140 Q880 540 160 880 Z" fill="url(#sl)" filter="url(#bg)"/>
  <path d="M140 820 Q740 430 1490 130 Q840 480 165 842 Z" fill="#fef2f2" opacity="0.86"/>
  <path d="M130 826 Q730 435 1485 135 Q830 505 150 860 Z" fill="#ef4444" opacity="0.6"/>
  <circle cx="1180" cy="240" r="92" fill="#e2e8f0" opacity="0.16"/>
  <path d="M0 780 L190 730 L260 660 L330 730 L520 770 L1080 790 L1240 650 L1320 620 L1400 650 L1600 760 L1600 1000 L0 1000 Z" fill="#0b0c12"/>
  <g fill="#06070a">
    <path d="M1190 720 L1320 660 L1450 720 L1420 725 L1420 830 L1220 830 L1220 725 Z"/>
    <path d="M1215 660 L1320 605 L1425 660 Z"/>
    <path d="M1245 605 L1320 555 L1395 605 Z"/>
  </g>
</svg>`;

const GRAND_SEA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#04101f"/><stop offset="48%" stop-color="#0c3559"/><stop offset="76%" stop-color="#0284c7"/><stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <radialGradient id="gn" cx="50%" cy="62%" r="34%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.92"/><stop offset="50%" stop-color="#f59e0b" stop-opacity="0.38"/><stop offset="100%" stop-color="#0c3559" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#gs)"/>
  <circle cx="800" cy="600" r="360" fill="url(#gn)"/>
  <circle cx="800" cy="590" r="105" fill="#fef3c7" opacity="0.9"/>
  <g stroke="#fde68a" stroke-opacity="0.22" fill="none" stroke-width="2">
    <circle cx="1280" cy="220" r="95"/><circle cx="1280" cy="220" r="68"/>
    <path d="M1280 95 L1295 220 L1280 345 L1265 220 Z"/><path d="M1155 220 L1280 205 L1405 220 L1280 235 Z"/>
  </g>
  <path d="M0 640 C260 600, 520 680, 820 635 C1120 590, 1380 675, 1600 630 L1600 1000 L0 1000 Z" fill="#0b3b60"/>
  <path d="M0 730 C320 790, 660 680, 1000 745 C1280 795, 1460 715, 1600 740 L1600 1000 L0 1000 Z" fill="#082a47"/>
  <path d="M0 830 C300 780, 620 880, 980 825 C1280 785, 1460 855, 1600 830 L1600 1000 L0 1000 Z" fill="#051a2e"/>
  <path d="M180 645 L280 570 L370 610 L460 595 L530 645 Z" fill="#07223a"/>
</svg>`;

const SAIYAN_AURA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="dbs" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#070914"/><stop offset="58%" stop-color="#171f3b"/><stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <radialGradient id="dba" cx="50%" cy="62%" r="40%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/><stop offset="35%" stop-color="#f59e0b" stop-opacity="0.34"/><stop offset="100%" stop-color="#171f3b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb" cx="35%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#c2410c"/>
    </radialGradient>
    <filter id="dg"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#dbs)"/>
  <ellipse cx="800" cy="640" rx="460" ry="380" fill="url(#dba)" filter="url(#dg)"/>
  <path d="M620 960 C560 720, 690 520, 800 260 C910 520, 1040 720, 980 960 Z" fill="#fbbf24" opacity="0.2" filter="url(#dg)"/>
  <g opacity="0.9">
    <circle cx="540" cy="360" r="24" fill="url(#orb)"/><circle cx="670" cy="250" r="18" fill="url(#orb)"/>
    <circle cx="800" cy="195" r="28" fill="url(#orb)"/><circle cx="940" cy="255" r="19" fill="url(#orb)"/>
    <circle cx="1065" cy="370" r="23" fill="url(#orb)"/><circle cx="430" cy="490" r="16" fill="url(#orb)"/>
    <circle cx="1175" cy="500" r="17" fill="url(#orb)"/>
  </g>
  <path d="M0 640 L180 610 L260 720 L480 680 L590 790 L1010 790 L1140 675 L1340 710 L1420 595 L1600 630 L1600 1000 L0 1000 Z" fill="#18121f"/>
  <path d="M0 780 L280 730 L560 855 L1040 855 L1340 740 L1600 810 L1600 1000 L0 1000 Z" fill="#0d0a12"/>
</svg>`;

const WISTERIA_NIGHT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ws" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#071316"/><stop offset="52%" stop-color="#0f292e"/><stop offset="100%" stop-color="#2e1d3d"/>
    </linearGradient>
    <radialGradient id="wm" cx="72%" cy="28%" r="28%">
      <stop offset="0%" stop-color="#ccfbf1" stop-opacity="0.88"/><stop offset="45%" stop-color="#14b8a6" stop-opacity="0.28"/><stop offset="100%" stop-color="#0f292e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ws)"/>
  <circle cx="1150" cy="275" r="320" fill="url(#wm)"/>
  <circle cx="1150" cy="270" r="88" fill="#e6fffa" opacity="0.9"/>
  <path d="M-40 790 C280 610, 560 860, 920 680 C1200 540, 1420 720, 1640 620 L1640 1000 L-40 1000 Z" fill="#134e4a" opacity="0.8"/>
  <path d="M-40 855 C320 740, 680 940, 1080 790 C1340 695, 1490 830, 1640 780 L1640 1000 L-40 1000 Z" fill="#0d3433"/>
  <g fill="#c4b5fd" opacity="0.52">
    <ellipse cx="140" cy="95" rx="18" ry="60"/><ellipse cx="195" cy="140" rx="16" ry="82"/>
    <ellipse cx="255" cy="115" rx="20" ry="96"/><ellipse cx="320" cy="80" rx="15" ry="64"/>
    <ellipse cx="380" cy="135" rx="18" ry="78"/><ellipse cx="1390" cy="110" rx="18" ry="80"/>
    <ellipse cx="1460" cy="135" rx="22" ry="105"/><ellipse cx="1530" cy="90" rx="16" ry="72"/>
  </g>
</svg>`;

// --- Seinen illustrated wallpapers ---

const BLOOD_ECLIPSE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="es" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090304"/><stop offset="48%" stop-color="#2b080c"/><stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
    <radialGradient id="ec" cx="50%" cy="38%" r="36%">
      <stop offset="0%" stop-color="#fecaca" stop-opacity="0.9"/><stop offset="28%" stop-color="#ef4444" stop-opacity="0.72"/>
      <stop offset="60%" stop-color="#991b1b" stop-opacity="0.32"/><stop offset="100%" stop-color="#2b080c" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#es)"/>
  <circle cx="800" cy="380" r="420" fill="url(#ec)"/>
  <circle cx="800" cy="380" r="134" fill="#fca5a5" opacity="0.92"/>
  <circle cx="800" cy="380" r="122" fill="#070203"/>
  <path d="M0 780 Q400 720 800 760 T1600 730 L1600 1000 L0 1000 Z" fill="#180507"/>
  <path d="M0 845 L240 760 L480 825 L790 660 L820 660 L1120 825 L1380 755 L1600 845 L1600 1000 L0 1000 Z" fill="#0b0304"/>
  <rect x="794" y="640" width="12" height="140" fill="#050102"/>
</svg>`;

const NERV_GEOFRONT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ns" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090514"/><stop offset="52%" stop-color="#1e1038"/><stop offset="100%" stop-color="#111a10"/>
    </linearGradient>
    <radialGradient id="ng" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="#a855f7" stop-opacity="0.45"/><stop offset="55%" stop-color="#84cc16" stop-opacity="0.16"/><stop offset="100%" stop-color="#090514" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#ns)"/>
  <circle cx="800" cy="460" r="460" fill="url(#ng)"/>
  <g fill="none" stroke="#c084fc" stroke-opacity="0.28" stroke-width="2">
    <polygon points="800,180 1042,320 1042,600 800,740 558,600 558,320"/>
    <polygon points="800,250 982,355 982,565 800,670 618,565 618,355"/>
    <polygon points="800,320 921,390 921,530 800,600 679,530 679,390"/>
    <polygon points="800,388 862,424 862,496 800,532 738,496 738,424" stroke="#a3e635" stroke-opacity="0.5"/>
  </g>
  <path d="M0 780 L280 710 L540 760 L800 650 L1060 760 L1320 710 L1600 780 L1600 1000 L0 1000 Z" fill="#0a0612"/>
</svg>`;

const NEO_TOKYO_RAIN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#07060d"/><stop offset="56%" stop-color="#1d1226"/><stop offset="100%" stop-color="#4c0519"/>
    </linearGradient>
    <filter id="ag"><feGaussianBlur stdDeviation="12"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#ak)"/>
  <g fill="#120c1c">
    <rect x="40" y="340" width="90" height="660"/><rect x="160" y="250" width="110" height="750"/>
    <rect x="300" y="390" width="76" height="610"/><rect x="430" y="290" width="102" height="710"/>
    <rect x="1080" y="310" width="96" height="690"/><rect x="1210" y="220" width="124" height="780"/>
    <rect x="1370" y="360" width="90" height="640"/><rect x="1485" y="290" width="95" height="710"/>
  </g>
  <g stroke="#fb7185" stroke-opacity="0.72" fill="none" stroke-linecap="round">
    <path d="M-40 940 C420 790, 820 760, 1640 700" stroke-width="14" filter="url(#ag)"/>
    <path d="M-40 940 C420 790, 820 760, 1640 700" stroke="#ffe4e6" stroke-width="3"/>
    <path d="M-40 990 C460 850, 920 820, 1640 770" stroke="#e11d48" stroke-width="8" filter="url(#ag)"/>
  </g>
  <g stroke="#cbd5e1" stroke-opacity="0.16" stroke-width="1.5">
    <line x1="240" y1="0" x2="180" y2="300"/><line x1="560" y1="120" x2="500" y2="450"/>
    <line x1="880" y1="40" x2="820" y2="380"/><line x1="1120" y1="160" x2="1060" y2="490"/><line x1="1420" y1="60" x2="1360" y2="360"/>
  </g>
</svg>`;

const VINLAND_COAST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="vs" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f171c"/><stop offset="48%" stop-color="#2c3e45"/><stop offset="78%" stop-color="#7c6f5b"/><stop offset="100%" stop-color="#d9a86c"/>
    </linearGradient>
    <radialGradient id="vd" cx="46%" cy="56%" r="34%">
      <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.72"/><stop offset="100%" stop-color="#7c6f5b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#vs)"/>
  <circle cx="740" cy="560" r="340" fill="url(#vd)"/>
  <path d="M0 490 L220 390 L460 540 L690 620 L0 640 Z" fill="#233036"/>
  <path d="M1600 470 L1340 370 L1100 520 L860 620 L1600 640 Z" fill="#1e2a30"/>
  <rect x="0" y="620" width="1600" height="380" fill="#141d22"/>
  <path d="M0 680 Q400 650 800 685 T1600 665 L1600 1000 L0 1000 Z" fill="#10181c" opacity="0.88"/>
  <path d="M0 780 Q480 740 960 795 T1600 760 L1600 1000 L0 1000 Z" fill="#0b1114"/>
</svg>`;

const BEBOP_STARS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="cb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07070c"/><stop offset="55%" stop-color="#141320"/><stop offset="100%" stop-color="#292014"/>
    </linearGradient>
    <linearGradient id="pl" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fde68a"/><stop offset="45%" stop-color="#a16207"/><stop offset="100%" stop-color="#1c1917"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#cb)"/>
  <g fill="#fef3c7" opacity="0.72">
    <circle cx="160" cy="140" r="1.5"/><circle cx="340" cy="260" r="1.1"/><circle cx="510" cy="95" r="1.8"/>
    <circle cx="720" cy="180" r="1.2"/><circle cx="1380" cy="140" r="1.6"/><circle cx="260" cy="760" r="1.4"/>
    <circle cx="620" cy="840" r="1.1"/><circle cx="1290" cy="810" r="1.5"/><circle cx="1470" cy="690" r="1.2"/>
  </g>
  <ellipse cx="1060" cy="450" rx="460" ry="72" transform="rotate(-14 1060 450)" fill="none" stroke="#eab308" stroke-opacity="0.32" stroke-width="26"/>
  <circle cx="1060" cy="450" r="175" fill="url(#pl)"/>
  <path d="M620 555 Q1060 495 1500 345" fill="none" stroke="#fde68a" stroke-opacity="0.45" stroke-width="10"/>
  <g stroke="#eab308" stroke-opacity="0.16" stroke-width="1.5">
    <line x1="0" y1="780" x2="1600" y2="420"/><line x1="0" y1="860" x2="1600" y2="500"/>
  </g>
</svg>`;

export const STOCK_WALLPAPERS: ReadonlyArray<StockWallpaper> = [
  // Classic
  {
    id: 'aurora-peaks',
    name: 'Aurora Boreal',
    category: 'classic',
    tone: 'dark',
    dataUrl: svgToDataUrl(AURORA_PEAKS_SVG),
  },
  {
    id: 'tokyo-dusk',
    name: 'Horizonte Tokio',
    category: 'classic',
    tone: 'dark',
    dataUrl: svgToDataUrl(TOKYO_DUSK_SVG),
  },
  {
    id: 'desert-dunes',
    name: 'Dunas al Ocaso',
    category: 'classic',
    tone: 'dark',
    dataUrl: svgToDataUrl(DESERT_DUNES_SVG),
  },
  {
    id: 'ocean-mist',
    name: 'Niebla Oceánica',
    category: 'classic',
    tone: 'dark',
    dataUrl: svgToDataUrl(OCEAN_MIST_SVG),
  },
  {
    id: 'synth-horizon',
    name: 'Horizonte Warp',
    category: 'classic',
    tone: 'dark',
    dataUrl: svgToDataUrl(SYNTH_HORIZON_SVG),
  },
  {
    id: 'minimal-silk',
    name: 'Seda Clara',
    category: 'classic',
    tone: 'light',
    dataUrl: svgToDataUrl(MINIMAL_SILK_SVG),
  },

  // Shonen
  {
    id: 'konoha-moon',
    name: 'Luna de Konoha',
    category: 'shonen',
    series: 'Naruto',
    tone: 'dark',
    dataUrl: svgToDataUrl(KONOHA_MOON_SVG),
  },
  {
    id: 'soul-eclipse',
    name: 'Presión Espiritual',
    category: 'shonen',
    series: 'Bleach',
    tone: 'dark',
    dataUrl: svgToDataUrl(SOUL_ECLIPSE_SVG),
  },
  {
    id: 'grand-sea',
    name: 'Mar Grand Line',
    category: 'shonen',
    series: 'One Piece',
    tone: 'dark',
    dataUrl: svgToDataUrl(GRAND_SEA_SVG),
  },
  {
    id: 'saiyan-aura',
    name: 'Cielo Saiyan',
    category: 'shonen',
    series: 'Dragon Ball',
    tone: 'dark',
    dataUrl: svgToDataUrl(SAIYAN_AURA_SVG),
  },
  {
    id: 'wisteria-night',
    name: 'Noche de Glicinias',
    category: 'shonen',
    series: 'Demon Slayer',
    tone: 'dark',
    dataUrl: svgToDataUrl(WISTERIA_NIGHT_SVG),
  },

  // Seinen
  {
    id: 'blood-eclipse',
    name: 'Eclipse Carmesí',
    category: 'seinen',
    series: 'Berserk',
    tone: 'dark',
    dataUrl: svgToDataUrl(BLOOD_ECLIPSE_SVG),
  },
  {
    id: 'nerv-geofront',
    name: 'GeoFront NERV',
    category: 'seinen',
    series: 'Evangelion',
    tone: 'dark',
    dataUrl: svgToDataUrl(NERV_GEOFRONT_SVG),
  },
  {
    id: 'neo-tokyo-rain',
    name: 'Lluvia Neo-Tokyo',
    category: 'seinen',
    series: 'Akira',
    tone: 'dark',
    dataUrl: svgToDataUrl(NEO_TOKYO_RAIN_SVG),
  },
  {
    id: 'vinland-coast',
    name: 'Fiordos de Vinland',
    category: 'seinen',
    series: 'Vinland Saga',
    tone: 'dark',
    dataUrl: svgToDataUrl(VINLAND_COAST_SVG),
  },
  {
    id: 'bebop-stars',
    name: 'Órbita Bebop',
    category: 'seinen',
    series: 'Cowboy Bebop',
    tone: 'dark',
    dataUrl: svgToDataUrl(BEBOP_STARS_SVG),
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
