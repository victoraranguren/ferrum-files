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
    <radialGradient id="kc-orb" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f0f9ff" stop-opacity="1"/><stop offset="32%" stop-color="#38bdf8" stop-opacity="0.92"/>
      <stop offset="68%" stop-color="#0284c7" stop-opacity="0.35"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
    </radialGradient>
    <filter id="kb"><feGaussianBlur stdDeviation="24"/></filter>
    <filter id="kc-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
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
  <g id="character">
    <path d="M826 488 C786 482, 742 492, 704 476 C730 500, 768 508, 814 500 Z" fill="#0d0705"/>
    <path d="M828 494 C792 508, 750 526, 718 518 C746 534, 788 530, 826 512 Z" fill="#130906"/>
    <path d="M822 522 C780 532, 738 556, 702 568 C734 580, 764 580, 788 572 C768 588, 748 596, 728 604 C774 606, 814 596, 844 576 Z" fill="#0d0705"/>
    <path d="M830 478 L840 456 L852 474 L868 450 L870 472 L890 458 L882 480 L900 478 L886 492 L892 506 L874 514 L874 522 L856 520 L842 512 L832 500 L822 492 L832 486 Z" fill="#0a0504"/>
    <path d="M846 518 C828 526, 818 542, 822 562 C808 574, 796 588, 790 604 L826 604 L848 580 L868 604 L904 604 L898 594 L878 580 L880 554 L912 544 L914 532 L884 528 L866 514 Z" fill="#0a0504"/>
    <path d="M834 478 L840 458 L852 476 L868 452 L870 474 L888 460 L880 482 L896 480 L884 494" fill="none" stroke="#fdba74" stroke-opacity="0.82" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M876 528 L910 536" fill="none" stroke="#fed7aa" stroke-opacity="0.65" stroke-width="2"/>
    <path d="M844 520 C826 528, 816 544, 820 562" fill="none" stroke="#fb923c" stroke-opacity="0.52" stroke-width="2"/>
    <circle cx="928" cy="530" r="46" fill="url(#kc-orb)" filter="url(#kc-glow)"/>
    <circle cx="928" cy="530" r="24" fill="url(#kc-orb)"/>
    <circle cx="928" cy="530" r="9" fill="#f0f9ff" opacity="0.98"/>
    <ellipse cx="928" cy="530" rx="34" ry="12" transform="rotate(-24 928 530)" fill="none" stroke="#bae6fd" stroke-opacity="0.6" stroke-width="1.6"/>
    <ellipse cx="928" cy="530" rx="30" ry="10" transform="rotate(32 928 530)" fill="none" stroke="#7dd3fc" stroke-opacity="0.52" stroke-width="1.4"/>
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
    <linearGradient id="sc-blade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111319"/><stop offset="70%" stop-color="#07080c"/><stop offset="100%" stop-color="#2c0b12"/>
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
  <g id="character">
    <path d="M1200 608 C1106 588, 1022 528, 954 446 C944 432, 952 406, 974 396 C1048 456, 1132 518, 1226 574 Z" fill="url(#sc-blade)"/>
    <path d="M954 446 C944 432, 952 406, 974 396 C1048 456, 1132 518, 1226 574" fill="none" stroke="#fda4af" stroke-opacity="0.88" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M1196 604 L1266 644 L1274 630 L1204 590 Z" fill="#06070a"/>
    <path d="M1268 638 C1308 680, 1318 738, 1296 802 C1292 758, 1280 718, 1258 680 C1244 734, 1218 776, 1184 810 C1214 762, 1236 708, 1252 648 Z" fill="#09070c"/>
    <path d="M1268 638 C1304 680, 1314 736, 1296 794" fill="none" stroke="#ef4444" stroke-opacity="0.58" stroke-width="1.8"/>
    <path d="M1120 492 L1132 478 L1138 458 L1158 470 L1176 446 L1182 470 L1206 462 L1194 484 L1214 488 L1196 502 L1206 518 L1188 524 L1178 544 L1152 548 L1146 534 L1132 528 L1128 512 L1116 506 Z" fill="#050608"/>
    <path d="M1152 546 L1122 558 L1098 594 L1106 628 L1076 664 L1052 702 L1068 708 L1098 672 L1124 646 L1110 738 L1064 872 L1032 998 L1278 998 L1264 868 L1292 768 L1248 648 L1254 598 L1224 562 L1184 544 Z" fill="#050608"/>
    <path d="M1122 558 L1098 594 L1106 628 L1076 664 L1052 702" fill="none" stroke="#ef4444" stroke-opacity="0.82" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M1120 492 L1132 478 L1138 458 L1158 470 L1176 446 L1182 470 L1206 462" fill="none" stroke="#fda4af" stroke-opacity="0.72" stroke-width="2" stroke-linejoin="round"/>
    <path d="M1110 738 L1064 872 L1032 998" fill="none" stroke="#ef4444" stroke-opacity="0.65" stroke-width="2.4"/>
    <path d="M1168 642 L1194 746 L1224 988" fill="none" stroke="#ef4444" stroke-opacity="0.26" stroke-width="2"/>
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
  <g id="character">
    <g fill="none" stroke="#fef3c7" stroke-opacity="0.52" stroke-width="2" stroke-linecap="round">
      <path d="M640 430 Q652 418 662 428 Q672 418 684 430"/>
      <path d="M582 462 Q591 452 598 460 Q606 452 614 462"/>
      <path d="M982 396 Q994 384 1004 394 Q1014 384 1026 396"/>
    </g>
    <path d="M1088 830 C1148 804, 1226 786, 1308 776 C1404 764, 1504 758, 1600 764 L1600 1000 L1182 1000 C1154 934, 1122 878, 1088 830 Z" fill="#041222"/>
    <path d="M1088 830 C1106 812, 1124 794, 1142 786 C1152 800, 1144 820, 1128 826" fill="#041222"/>
    <path d="M1090 830 C1150 804, 1226 786, 1308 776" fill="none" stroke="#fbbf24" stroke-opacity="0.72" stroke-width="2.6"/>
    <path d="M1264 550 C1314 552, 1378 548, 1446 530 C1422 570, 1388 606, 1344 636 C1382 634, 1418 624, 1456 606 C1418 666, 1368 712, 1312 732 C1292 678, 1278 618, 1264 550 Z" fill="#051324"/>
    <path d="M1236 534 C1214 532, 1196 544, 1188 564 L1200 572 C1208 558, 1220 550, 1234 552" fill="#051324"/>
    <path d="M1234 544 C1222 574, 1218 610, 1222 652 L1212 782 L1240 784 L1256 688 L1274 780 L1306 778 L1288 656 L1292 586 L1274 544 Z" fill="#04101f"/>
    <path d="M1228 546 L1194 538 L1182 512 L1196 508 L1208 528 L1234 534 Z" fill="#04101f"/>
    <path d="M1230 502 C1226 516, 1226 534, 1236 546 L1266 546 C1276 534, 1278 514, 1272 500 Z" fill="#04101f"/>
    <path d="M1224 510 L1212 522 L1224 526" fill="#04101f"/>
    <path d="M1202 496 C1204 468, 1228 450, 1254 450 C1280 450, 1300 468, 1302 494 Z" fill="#061221"/>
    <ellipse cx="1252" cy="497" rx="88" ry="12" transform="rotate(-8 1252 497)" fill="#04101f"/>
    <path d="M1204 489 C1228 494, 1272 488, 1299 478" fill="none" stroke="#ef4444" stroke-opacity="0.96" stroke-width="6.5"/>
    <path d="M1168 509 C1210 504, 1280 492, 1336 479" fill="none" stroke="#fde68a" stroke-opacity="0.82" stroke-width="2.2"/>
    <path d="M1203 494 C1206 468, 1230 451, 1258 451" fill="none" stroke="#fef08a" stroke-opacity="0.72" stroke-width="2"/>
    <path d="M1226 558 C1218 596, 1216 638, 1218 684" fill="none" stroke="#f59e0b" stroke-opacity="0.58" stroke-width="2.2"/>
  </g>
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
  <g id="character">
    <path d="M680 790 C698 700, 686 626, 666 568 C706 588, 728 548, 738 470 C754 490, 772 426, 800 318 C828 426, 846 490, 862 470 C872 548, 894 588, 934 568 C914 626, 902 700, 920 790 Z" fill="#fde047" opacity="0.22" filter="url(#dg)"/>
    <g fill="none" stroke="#fef08a" stroke-opacity="0.82" stroke-width="2.4" stroke-linejoin="round">
      <path d="M652 572 L690 524 L672 496 L716 446"/>
      <path d="M948 592 L910 544 L928 518 L884 464"/>
      <path d="M718 756 L682 700 L702 666 L674 624"/>
      <path d="M884 742 L918 690 L898 652 L928 608"/>
    </g>
    <path d="M778 602 C754 626, 732 652, 718 680 C742 668, 764 654, 782 634 Z" fill="#18121f"/>
    <path d="M822 602 C850 622, 878 638, 906 648 C880 658, 850 654, 822 636 Z" fill="#18121f"/>
    <path d="M736 476 L750 434 L766 458 L770 390 L792 436 L804 374 L820 432 L844 388 L836 448 L864 426 L848 470 L868 466 L842 494 L830 506 L822 522 L778 522 L770 506 L756 496 Z" fill="#14101a"/>
    <path d="M778 520 C754 526, 734 540, 728 564 C716 588, 712 612, 716 638 C722 648, 734 646, 738 634 C740 612, 748 590, 760 572 C762 592, 768 608, 774 622 C760 660, 746 704, 738 758 L764 762 C776 720, 788 686, 800 664 C812 688, 822 722, 834 766 L864 760 C856 710, 842 662, 826 622 C832 608, 838 592, 840 572 C852 590, 860 612, 862 634 C866 646, 878 648, 884 638 C888 612, 884 588, 872 564 C866 540, 846 526, 822 520 Z" fill="#110d17"/>
    <path d="M736 476 L750 434 L766 458 L770 390 L792 436 L804 374 L820 432 L844 388 L836 448 L864 426 L848 470 L868 466" fill="none" stroke="#fef08a" stroke-opacity="0.96" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M778 520 C754 526, 734 540, 728 564 C716 588, 712 612, 716 638" fill="none" stroke="#fde047" stroke-opacity="0.8" stroke-width="2.2"/>
    <path d="M822 520 C846 526, 866 540, 872 564 C884 588, 888 612, 884 638" fill="none" stroke="#fde047" stroke-opacity="0.8" stroke-width="2.2"/>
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
    <radialGradient id="wm" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ccfbf1" stop-opacity="0.88"/><stop offset="45%" stop-color="#14b8a6" stop-opacity="0.28"/><stop offset="100%" stop-color="#0f292e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wc-wave" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#14b8a6" stop-opacity="0"/><stop offset="45%" stop-color="#2dd4bf" stop-opacity="0.86"/>
      <stop offset="85%" stop-color="#ccfbf1" stop-opacity="0.96"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.2"/>
    </linearGradient>
    <filter id="wc-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#ws)"/>
  <circle cx="1150" cy="275" r="320" fill="url(#wm)"/>
  <circle cx="1150" cy="270" r="88" fill="#e6fffa" opacity="0.9"/>
  <path d="M-40 790 C280 610, 560 860, 920 680 C1200 540, 1420 720, 1640 620 L1640 1000 L-40 1000 Z" fill="#134e4a" opacity="0.8"/>
  <path d="M-40 855 C320 740, 680 940, 1080 790 C1340 695, 1490 830, 1640 780 L1640 1000 L-40 1000 Z" fill="#0d3433"/>
  <g id="character">
    <path d="M860 726 C1004 734, 1154 662, 1296 558 C1362 508, 1416 456, 1456 402 C1424 504, 1344 612, 1206 688 C1084 756, 958 762, 860 726 Z" fill="url(#wc-wave)" filter="url(#wc-glow)"/>
    <path d="M872 722 C1026 730, 1184 648, 1336 530 C1382 492, 1422 448, 1454 402" fill="none" stroke="#e6fffa" stroke-opacity="0.95" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M936 688 C1074 684, 1218 614, 1346 508" fill="none" stroke="#5eead4" stroke-opacity="0.72" stroke-width="2" stroke-linecap="round"/>
    <path d="M1108 552 L978 608 L972 601 L1102 542 Z" fill="#050b0d"/>
    <path d="M1108 552 L978 608" fill="none" stroke="#99f6e4" stroke-opacity="0.92" stroke-width="2.2"/>
    <path d="M1138 474 L1150 452 L1164 468 L1182 448 L1188 470 L1206 462 L1196 482 L1208 492 L1194 508 L1182 520 L1162 520 L1146 506 L1134 494 L1144 484 Z" fill="#061012"/>
    <path d="M1160 520 C1188 532, 1228 534, 1296 544 C1314 568, 1324 592, 1316 618 C1274 612, 1236 606, 1200 618 L1160 572 Z" fill="#050c0e"/>
    <g fill="#14b8a6" fill-opacity="0.68">
      <rect x="1216" y="564" width="16" height="16" transform="rotate(8 1216 564)"/>
      <rect x="1248" y="568" width="16" height="16" transform="rotate(8 1248 568)"/>
      <rect x="1280" y="572" width="16" height="16" transform="rotate(8 1280 572)"/>
      <rect x="1232" y="584" width="16" height="16" transform="rotate(8 1232 584)"/>
      <rect x="1264" y="588" width="16" height="16" transform="rotate(8 1264 588)"/>
      <rect x="1294" y="592" width="16" height="16" transform="rotate(8 1294 592)"/>
    </g>
    <path d="M1152 518 C1126 530, 1106 546, 1094 566 L1116 574 L1136 558 L1128 608 C1106 638, 1084 666, 1068 696 L1088 702 C1116 676, 1142 648, 1164 624 C1174 654, 1184 684, 1192 714 L1218 710 C1216 674, 1208 636, 1200 600 L1226 556 L1190 520 Z" fill="#061012"/>
    <path d="M1138 474 L1150 452 L1164 468 L1182 448 L1188 470 L1206 462" fill="none" stroke="#ccfbf1" stroke-opacity="0.78" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M1160 520 C1188 532, 1228 534, 1296 544" fill="none" stroke="#5eead4" stroke-opacity="0.62" stroke-width="2"/>
  </g>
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
  <g id="character">
    <path d="M846 614 L1120 406 L1178 394 L1168 446 L882 664 Z" fill="#050102"/>
    <path d="M846 614 L1120 406 L1178 394" fill="none" stroke="#fca5a5" stroke-opacity="0.88" stroke-width="3" stroke-linejoin="round"/>
    <path d="M1178 394 L1168 446 L882 664" fill="none" stroke="#991b1b" stroke-opacity="0.58" stroke-width="2"/>
    <path d="M776 664 L848 614 L860 632 L788 682 Z" fill="#050102"/>
    <path d="M840 600 C936 610, 1044 598, 1146 562 L1106 614 L1212 622 L1108 666 L1186 704 L1068 728 L1144 778 L1012 792 L1052 854 L916 838 L832 786 Z" fill="#060102"/>
    <path d="M812 560 L822 536 L836 550 L850 532 L856 552 L872 544 L866 566 L876 576 L862 590 L858 606 L832 608 L814 594 L806 578 Z" fill="#040101"/>
    <path d="M806 606 C780 618, 766 640, 768 670 L772 722 L764 846 L802 850 L822 746 L844 852 L884 846 L876 720 L892 642 L866 604 Z" fill="#050102"/>
    <path d="M812 560 L822 536 L836 550 L850 532 L856 552 L872 544" fill="none" stroke="#ef4444" stroke-opacity="0.92" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M806 606 C780 618, 766 640, 768 670 L772 722 L764 846" fill="none" stroke="#f87171" stroke-opacity="0.88" stroke-width="2.6"/>
    <path d="M840 600 C936 610, 1044 598, 1146 562" fill="none" stroke="#ef4444" stroke-opacity="0.68" stroke-width="2.2"/>
    <path d="M1214 662 L1234 656 L1222 674 Z" fill="#080203"/>
    <path d="M1170 740 L1188 732 L1180 752 Z" fill="#080203"/>
  </g>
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
    <filter id="nc-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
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
  <g id="character">
    <path d="M1066 760 L1022 486 L1068 358 L1106 376 L1128 604 L1122 1000 L1056 1000 Z" fill="#080510"/>
    <path d="M1356 640 L1404 342 L1456 364 L1476 588 L1496 1000 L1338 1000 Z" fill="#080510"/>
    <path d="M1022 486 L1068 358 L1106 376 L1124 532" fill="none" stroke="#c084fc" stroke-opacity="0.85" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M1044 486 L1076 382" fill="none" stroke="#a3e635" stroke-opacity="0.62" stroke-width="2.2"/>
    <path d="M1404 342 L1456 364 L1476 588" fill="none" stroke="#a3e635" stroke-opacity="0.78" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M1416 372 L1448 564" fill="none" stroke="#c084fc" stroke-opacity="0.58" stroke-width="2"/>
    <path d="M1118 1000 L1144 770 L1182 664 L1194 608 L1158 584 L1144 552 L1164 494 L1148 456 L1182 468 L1164 294 L1190 338 L1206 446 L1258 446 L1320 482 L1348 552 L1330 660 L1368 784 L1392 1000 Z" fill="#06040c"/>
    <path d="M1164 294 L1190 338 L1206 446 L1258 446 L1320 482 L1348 552" fill="none" stroke="#a3e635" stroke-opacity="0.88" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M1164 494 L1144 552 L1158 584 L1194 608" fill="none" stroke="#c084fc" stroke-opacity="0.82" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="1166,522 1212,530 1206,540 1168,532" fill="#bef264" filter="url(#nc-glow)"/>
    <polygon points="1166,522 1212,530 1206,540 1168,532" fill="#fef08a"/>
    <polygon points="1244,532 1292,522 1288,534 1248,542" fill="#bef264" filter="url(#nc-glow)"/>
    <polygon points="1244,532 1292,522 1288,534 1248,542" fill="#fef08a"/>
    <path d="M1176 588 L1228 592 L1264 584" fill="none" stroke="#a3e635" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M1146 774 L1236 748 L1326 782" fill="none" stroke="#a3e635" stroke-opacity="0.55" stroke-width="3.2"/>
    <path d="M1140 834 L1234 808 L1334 842" fill="none" stroke="#c084fc" stroke-opacity="0.62" stroke-width="2.8"/>
  </g>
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
  <g id="character">
    <path d="M1230 756 C1306 734, 1378 712, 1450 698" fill="none" stroke="#fda4af" stroke-opacity="0.78" stroke-width="5" filter="url(#ag)"/>
    <g stroke="#ffe4e6" stroke-opacity="0.88" stroke-width="2" stroke-linecap="round">
      <line x1="1276" y1="760" x2="1324" y2="740"/>
      <line x1="1296" y1="772" x2="1348" y2="758"/>
      <line x1="1264" y1="744" x2="1310" y2="718"/>
    </g>
    <ellipse cx="974" cy="798" rx="56" ry="46" fill="#07050c" stroke="#fb7185" stroke-opacity="0.82" stroke-width="3.6"/>
    <ellipse cx="974" cy="798" rx="28" ry="22" fill="none" stroke="#fecdd3" stroke-opacity="0.62" stroke-width="2.2"/>
    <ellipse cx="1210" cy="752" rx="62" ry="48" fill="#07050c" stroke="#f43f5e" stroke-opacity="0.92" stroke-width="4.2"/>
    <ellipse cx="1210" cy="752" rx="30" ry="23" fill="none" stroke="#ffe4e6" stroke-opacity="0.72" stroke-width="2.2"/>
    <path d="M904 776 C958 696, 1030 668, 1110 666 L1188 644 L1266 688 C1282 712, 1272 746, 1242 758 L1046 788 C986 798, 932 802, 904 776 Z" fill="#08050d"/>
    <path d="M904 776 C958 696, 1030 668, 1110 666 L1188 644 L1266 688" fill="none" stroke="#fb7185" stroke-opacity="0.95" stroke-width="3.4"/>
    <path d="M1024 684 L1056 604 L1096 592 L1164 624 L1182 652 L1094 676 Z" fill="#06040a"/>
    <path d="M1032 606 C1034 584, 1054 568, 1076 572 C1094 576, 1106 594, 1100 612 L1052 622 Z" fill="#06040a"/>
    <path d="M1040 594 C1048 582, 1062 580, 1074 586" fill="none" stroke="#ffe4e6" stroke-opacity="0.9" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M1094 598 C1154 582, 1212 580, 1268 596 C1220 610, 1166 618, 1112 616 Z" fill="#0a0610"/>
    <path d="M974 798 L1022 736 M1210 752 L1256 702" stroke="#f43f5e" stroke-opacity="0.62" stroke-width="2.8"/>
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
  <g id="character">
    <g fill="#121a1f">
      <path d="M578 656 C612 666, 658 666, 694 652 L704 630 L694 638 L674 648 L602 648 L580 634 L570 622 L566 634 Z"/>
      <line x1="636" y1="650" x2="636" y2="594" stroke="#121a1f" stroke-width="3"/>
      <path d="M604 602 C628 594, 654 594, 672 604 C666 620, 660 634, 668 640 C646 636, 622 636, 602 642 C608 628, 608 614, 604 602 Z" fill="#1a2429" stroke="#d9a86c" stroke-opacity="0.48" stroke-width="1.4"/>
    </g>
    <path d="M1022 872 L1116 792 L1248 770 L1412 786 L1600 748 L1600 1000 L998 1000 Z" fill="#090e11"/>
    <path d="M1022 872 L1116 792 L1248 770" fill="none" stroke="#d9a86c" stroke-opacity="0.58" stroke-width="2.4"/>
    <path d="M1238 548 C1268 584, 1286 644, 1308 726 C1288 738, 1262 746, 1236 744 C1228 696, 1226 632, 1238 548 Z" fill="#0b1114"/>
    <path d="M1238 552 C1268 590, 1296 636, 1326 690 C1306 710, 1284 724, 1260 728 C1256 670, 1246 610, 1238 552 Z" fill="#070c0f"/>
    <path d="M1186 520 C1188 492, 1208 474, 1232 478 C1254 482, 1266 502, 1262 526 L1278 538 L1264 544 L1200 546 L1182 536 Z" fill="#070c0f"/>
    <path d="M1184 540 C1210 532, 1244 534, 1268 548 C1262 566, 1252 574, 1238 576 C1216 574, 1196 568, 1180 558 Z" fill="#141e24"/>
    <path d="M1192 560 C1182 602, 1178 638, 1186 676 L1170 784 L1202 786 L1220 694 L1238 780 L1270 778 L1262 666 L1264 564 Z" fill="#070c0f"/>
    <path d="M1146 648 L1226 674 L1222 682 L1142 656 Z" fill="#070c0f"/>
    <path d="M1142 678 L1224 652 L1226 660 L1144 686 Z" fill="#070c0f"/>
    <path d="M1146 648 L1226 674" fill="none" stroke="#fef3c7" stroke-opacity="0.65" stroke-width="1.8"/>
    <path d="M1186 520 C1188 492, 1208 474, 1232 478" fill="none" stroke="#fde68a" stroke-opacity="0.72" stroke-width="2.2"/>
    <path d="M1192 560 C1182 602, 1178 638, 1186 676" fill="none" stroke="#d9a86c" stroke-opacity="0.62" stroke-width="2.2"/>
  </g>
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
    <filter id="cbc-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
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
  <g id="character">
    <line x1="250" y1="318" x2="482" y2="246" stroke="#fde68a" stroke-opacity="0.42" stroke-width="2"/>
    <path d="M478 248 L560 220 L632 198 L566 232 L542 252 L500 258 L484 268 L478 258 Z" fill="#0b090e" stroke="#fde68a" stroke-opacity="0.78" stroke-width="1.6"/>
    <path d="M510 252 L548 264 L526 244 Z" fill="#b91c1c" opacity="0.92"/>
    <path d="M1134 522 C1116 508, 1108 484, 1118 462 C1126 444, 1104 428, 1116 404" fill="none" stroke="#e2e8f0" stroke-opacity="0.42" stroke-width="3" stroke-linecap="round"/>
    <circle cx="1136" cy="524" r="2.8" fill="#fb923c" filter="url(#cbc-glow)"/>
    <circle cx="1136" cy="524" r="1.5" fill="#fef08a"/>
    <path d="M1156 502 L1146 490 L1158 476 L1152 460 L1172 458 L1180 442 L1198 452 L1214 440 L1224 456 L1246 452 L1242 472 L1260 478 L1248 494 L1254 508 L1234 516 L1224 538 L1188 538 L1176 520 L1164 512 Z" fill="#09080c"/>
    <path d="M1170 532 L1156 566 L1140 536 L1132 528 L1140 520 L1156 544 L1180 546 L1196 528 L1226 534 L1252 558 L1284 622 L1266 764 L1260 996 L1144 996 L1154 748 L1124 646 L1138 574 Z" fill="#09080c"/>
    <path d="M1170 532 L1156 566 L1140 536 L1132 528" fill="none" stroke="#fde68a" stroke-opacity="0.72" stroke-width="2" stroke-linejoin="round"/>
    <path d="M1156 502 L1146 490 L1158 476 L1152 460 L1172 458 L1180 442" fill="none" stroke="#eab308" stroke-opacity="0.76" stroke-width="2" stroke-linejoin="round"/>
    <path d="M1124 646 L1154 748 L1144 996" fill="none" stroke="#fde68a" stroke-opacity="0.68" stroke-width="2.2"/>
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
