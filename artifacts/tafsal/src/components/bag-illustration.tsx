import type { BagDesign } from '@workspace/api-client-react';
import { colorHex } from '@/lib/catalog';
import { cn } from '@/lib/utils';

function BagShape({ design }: { design: BagDesign }) {
  const stroke = design.hardware === 'Gold' ? '#B48A48' : '#AEB5BA';
  const light = ['Sand', 'Blush', 'Ivory'].includes(design.color);
  const detail = light ? 'rgba(44,35,37,.26)' : 'rgba(255,255,255,.32)';
  const strap = design.strap;
  const isChain = strap === 'Chain';

  if (design.style === 'Clutch') {
    return (
      <>
        <path d="M48 109 Q48 96 63 96 H137 Q152 96 152 109 V170 Q152 182 140 182 H60 Q48 182 48 170 Z" />
        <path d="M49 121 H151" fill="none" stroke={detail} strokeWidth="2" />
        <path d="M90 122 Q100 113 110 122 L106 131 H94 Z" fill={stroke} stroke="none" />
        <circle cx="100" cy="126" r="2.1" fill="#F6E3E0" stroke="none" />
        <path d="M64 107 H136" fill="none" stroke="white" strokeOpacity=".23" strokeWidth="2" />
        {isChain && <path d="M61 101 C55 60 145 60 139 101" fill="none" stroke={stroke} strokeWidth="3" strokeDasharray="2 4" />}
      </>
    );
  }

  if (design.style === 'Crossbody') {
    return (
      <>
        <path d={strap === 'Short' ? 'M67 102 C68 52 132 52 133 102' : 'M58 115 C45 23 155 23 142 115'} fill="none" stroke={isChain ? stroke : detail} strokeWidth={isChain ? 4 : 5} strokeDasharray={isChain ? '2 5' : undefined} strokeLinecap="round" />
        <path d="M62 105 Q62 98 70 98 H130 Q138 98 138 106 L145 171 Q146 181 135 181 H65 Q54 181 55 171 Z" />
        <path d="M63 112 H137 L139 131 H61 Z" fill={detail} stroke="none" />
        <path d="M94 120 H106 V130 H94 Z" fill={stroke} stroke="none" />
        <circle cx="100" cy="125" r="2" fill="#F6E3E0" stroke="none" />
      </>
    );
  }

  return (
    <>
      <path d={strap === 'Short' ? 'M70 93 C69 43 131 43 130 93' : 'M60 98 C59 23 141 23 140 98'} fill="none" stroke={isChain ? stroke : detail} strokeWidth={isChain ? 4 : 6} strokeDasharray={isChain ? '2 5' : undefined} strokeLinecap="round" />
      <path d="M42 101 Q42 94 51 94 H149 Q158 94 158 102 L151 178 Q150 188 140 188 H60 Q50 188 49 178 Z" />
      <path d="M46 111 H154" fill="none" stroke={detail} strokeWidth="2" />
      <path d="M61 108 V177 M139 108 V177" fill="none" stroke={detail} strokeOpacity=".65" strokeWidth="1.5" />
      <path d="M93 111 H107 V122 H93 Z" fill={stroke} stroke="none" />
      <circle cx="100" cy="116.5" r="2" fill="#F6E3E0" stroke="none" />
      <path d="M71 102 H129" fill="none" stroke="white" strokeOpacity=".25" strokeWidth="2" />
    </>
  );
}

export function BagIllustration({ design, className, altText }: { design: BagDesign; className?: string; altText?: string }) {
  const hex = colorHex(design.color);
  const light = ['Sand', 'Blush', 'Ivory'].includes(design.color);
  const satin = design.material === 'Satin';
  const canvas = design.material === 'Canvas';
  const suede = design.material === 'Suede';
  const texture = canvas
    ? 'url(#bag-canvas)'
    : suede
      ? 'url(#bag-suede)'
      : satin
        ? 'url(#bag-satin)'
        : 'url(#bag-leather)';

  return (
    <svg
      viewBox="0 0 200 230"
      className={cn('h-full w-full overflow-visible', className)}
      role="img"
      aria-label={altText ?? `${design.color} ${design.material} ${design.style}`}
      data-testid="visual-bag-illustration"
    >
      <defs>
        <pattern id="bag-canvas" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1H5 M1 0V5" stroke={design.color === 'Ivory' ? '#54464A' : '#fff'} strokeOpacity=".13" strokeWidth=".55" />
        </pattern>
        <pattern id="bag-suede" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r=".65" fill="#fff" fillOpacity=".15" />
          <circle cx="6" cy="6" r=".45" fill="#261D1F" fillOpacity=".12" />
        </pattern>
        <linearGradient id="bag-satin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".4" />
          <stop offset=".34" stopColor="#fff" stopOpacity=".02" />
          <stop offset=".65" stopColor="#fff" stopOpacity=".2" />
          <stop offset="1" stopColor="#21191b" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id="bag-leather" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".17" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#21191b" stopOpacity=".14" />
        </linearGradient>
        <filter id="bag-shadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#4a2334" floodOpacity=".2" />
        </filter>
      </defs>
      <ellipse cx="100" cy="201" rx="63" ry="10" fill="#6B2147" opacity=".09" />
      <g filter="url(#bag-shadow)" stroke="rgba(44,35,37,.34)" strokeWidth="1.2">
        <g fill={hex}>
          <BagShape design={design} />
        </g>
        <g fill={texture} stroke="none" opacity=".85">
          <BagShape design={design} />
        </g>
        {design.monogram && (
          <text x="100" y={design.style === 'Clutch' ? '158' : '157'} textAnchor="middle" fontSize="17" fontFamily="'Cormorant Garamond', 'Reem Kufi', serif" fontWeight="700" fill={light ? '#6B2147' : '#F3E0BB'} stroke="none">
            {design.monogram}
          </text>
        )}
      </g>
      {design.hardware === 'Gold' && <circle cx="100" cy="197" r="2" fill="#B48A48" opacity=".8" />}
    </svg>
  );
}
