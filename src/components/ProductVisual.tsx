import { useState } from 'react';
import { GarmentSilhouette } from '@/src/types/store';

export type ProductVisualMode = 'primary' | 'detail' | 'fabric';

interface ProductVisualProps {
  name: string;
  primaryImage?: string;
  imageFocalPosition?: string;
  silhouette: GarmentSilhouette;
  patternType?: 'floral' | 'geometric' | 'solid' | 'striped' | 'embroidered';
  accentHex?: string;
  fabricLabel?: string;
  colorName?: string;
  mode?: ProductVisualMode;
  className?: string;
}

function darkenHex(hex: string, amount = 0.22): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#321A3D';
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function lightenHex(hex: string, amount = 0.25): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#E9DFD1';
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + (255 - ((num >> 16) & 255)) * amount));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + (255 - ((num >> 8) & 255)) * amount));
  const b = Math.min(255, Math.round((num & 255) + (255 - (num & 255)) * amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function GarmentPlateSVG({
  silhouette,
  patternType = 'solid',
  accentHex = '#D4AF57',
  mode = 'primary',
  name,
  fabricLabel,
  colorName,
}: {
  silhouette: GarmentSilhouette;
  patternType?: 'floral' | 'geometric' | 'solid' | 'striped' | 'embroidered';
  accentHex?: string;
  mode?: ProductVisualMode;
  name: string;
  fabricLabel?: string;
  colorName?: string;
}) {
  const baseColor = accentHex;
  const shadeColor = darkenHex(baseColor, 0.25);
  const highlightColor = lightenHex(baseColor, 0.28);
  const uid = `${silhouette}-${patternType}-${baseColor.replace('#', '')}`;

  if (mode === 'fabric') {
    return (
      <div className="relative w-full h-full bg-brand-stone flex flex-col justify-between p-6 overflow-hidden select-none">
        <svg
          viewBox="0 0 300 400"
          className="absolute inset-0 w-full h-full opacity-90"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern id={`weave-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill={lightenHex(baseColor, 0.72)} />
              <path d="M0 4 H16 M0 12 H16" stroke={baseColor} strokeWidth="0.7" strokeOpacity="0.24" />
              <path d="M4 0 V16 M12 0 V16" stroke={shadeColor} strokeWidth="0.7" strokeOpacity="0.18" />
            </pattern>
          </defs>
          <rect width="300" height="400" fill={`url(#weave-${uid})`} />
          <circle cx="150" cy="175" r="78" fill={baseColor} fillOpacity="0.92" />
          <circle cx="150" cy="175" r="72" fill="none" stroke={highlightColor} strokeWidth="0.8" strokeDasharray="3 4" />
          {patternType === 'floral' && (
            <g stroke="#F4EBDD" strokeWidth="1.2" fill="none" opacity="0.85">
              <circle cx="150" cy="175" r="14" />
              <circle cx="150" cy="153" r="8" />
              <circle cx="150" cy="197" r="8" />
              <circle cx="128" cy="175" r="8" />
              <circle cx="172" cy="175" r="8" />
            </g>
          )}
          {patternType === 'striped' && (
            <g stroke="#F4EBDD" strokeWidth="1.5" opacity="0.55">
              <line x1="95" y1="145" x2="205" y2="145" />
              <line x1="85" y1="165" x2="215" y2="165" />
              <line x1="85" y1="185" x2="215" y2="185" />
              <line x1="95" y1="205" x2="205" y2="205" />
            </g>
          )}
          {patternType === 'embroidered' && (
            <g stroke="#B08A4A" strokeWidth="1.3" fill="none" opacity="0.9">
              <polygon points="150,140 176,175 150,210 124,175" />
              <polygon points="150,152 167,175 150,198 133,175" />
            </g>
          )}
          {patternType === 'geometric' && (
            <g stroke="#F4EBDD" strokeWidth="1.1" fill="none" opacity="0.7">
              <rect x="126" y="151" width="48" height="48" />
              <line x1="126" y1="151" x2="174" y2="199" />
              <line x1="174" y1="151" x2="126" y2="199" />
            </g>
          )}
        </svg>

        <div className="relative z-10 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-brand-purple font-medium">
          <span>Textile Swatch</span>
          <span>Atelier Archive</span>
        </div>

        <div className="relative z-10 bg-brand-ivory/95 backdrop-blur-xs border border-brand-gold/40 rounded-[12px] p-3.5 text-left">
          <p className="text-[11px] uppercase tracking-[0.14em] text-brand-charcoal/70">
            {colorName || 'Natural Dye Finish'}
          </p>
          <p className="text-sm font-medium text-brand-charcoal mt-0.5 truncate">
            {fabricLabel || 'Breathable Natural Fibre'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-brand-stone overflow-hidden select-none">
      <svg
        viewBox="0 0 360 480"
        className="w-full h-full"
        role="img"
        aria-label={`${name} studio garment illustration`}
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F4EBDD" />
            <stop offset="60%" stopColor="#EFE5D7" />
            <stop offset="100%" stopColor="#E9DFD1" />
          </linearGradient>
          <linearGradient id={`garment-${uid}`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={highlightColor} />
            <stop offset="55%" stopColor={baseColor} />
            <stop offset="100%" stopColor={shadeColor} />
          </linearGradient>
          <pattern id={`pat-floral-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="12" r="3" fill="#F4EBDD" fillOpacity="0.48" />
            <circle cx="26" cy="26" r="2.6" fill="#F4EBDD" fillOpacity="0.45" />
            <path d="M10 15 Q14 20 10 24 M26 20 Q22 16 26 12" stroke="#F4EBDD" strokeOpacity="0.45" strokeWidth="1" fill="none" />
          </pattern>
          <pattern id={`pat-geo-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M12 2 L22 12 L12 22 L2 12 Z" fill="none" stroke="#F4EBDD" strokeOpacity="0.34" strokeWidth="1" />
          </pattern>
          <pattern id={`pat-stripe-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse">
            <line x1="4" y1="0" x2="4" y2="12" stroke="#F4EBDD" strokeOpacity="0.42" strokeWidth="1.2" />
            <line x1="10" y1="0" x2="10" y2="12" stroke={shadeColor} strokeOpacity="0.2" strokeWidth="0.6" />
          </pattern>
          <filter id={`shadow-${uid}`} x="-15%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#321A3D" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* Studio backdrop with subtle architectural sunlight beam */}
        <rect width="360" height="480" fill={`url(#bg-${uid})`} />
        <polygon points="0,0 210,0 110,480 0,480" fill="#F4EBDD" fillOpacity="0.35" />
        <line x1="28" y1="444" x2="332" y2="444" stroke="#D4AF57" strokeOpacity="0.45" strokeWidth="1" />

        {/* Subtle editorial frame */}
        <g transform={mode === 'detail' ? 'translate(-45, -20) scale(1.25)' : 'translate(0, 0)'}>
          {/* Wooden Atelier Hanger */}
          {!silhouette.startsWith('accessory') && (
            <g stroke="#D4AF57" strokeWidth="2.2" fill="none" strokeLinecap="round">
              <path d="M180 42 C180 34, 188 32, 188 39 C188 45, 180 47, 180 54" />
              <path d="M180 54 L126 78 C122 80, 123 84, 128 84 L232 84 C237 84, 238 80, 234 78 Z" fill="#D4AF57" fillOpacity="0.18" />
            </g>
          )}

          {/* Garment Silhouettes */}
          <g filter={`url(#shadow-${uid})`}>
            {(silhouette === 'kurti-straight' || silhouette === 'kurti-embroidered') && (
              <g>
                {/* Sleeves */}
                <path d="M134 84 L88 156 L108 168 L138 124 Z" fill={`url(#garment-${uid})`} />
                <path d="M226 84 L272 156 L252 168 L222 124 Z" fill={`url(#garment-${uid})`} />
                {/* Body */}
                <path
                  d="M134 84 L162 78 L180 96 L198 78 L226 84 L232 396 L192 396 L192 315 L188 315 L188 396 L128 396 Z"
                  fill={`url(#garment-${uid})`}
                />
                {patternType === 'floral' && (
                  <path
                    d="M134 84 L162 78 L180 96 L198 78 L226 84 L232 396 L128 396 Z"
                    fill={`url(#pat-floral-${uid})`}
                  />
                )}
                {patternType === 'embroidered' && (
                  <g stroke="#B08A4A" strokeWidth="1.4" fill="none">
                    <rect x="163" y="96" width="34" height="72" rx="2" strokeOpacity="0.85" />
                    <path d="M170 108 L190 108 M170 122 L190 122 M170 136 L190 136 M170 150 L190 150" />
                    <path d="M128 386 Q141 378 154 386 T180 386 T206 386 T232 386" />
                  </g>
                )}
                {/* Placket & Buttons */}
                <line x1="180" y1="96" x2="180" y2="176" stroke={shadeColor} strokeWidth="1.5" />
                <circle cx="180" cy="112" r="2.2" fill="#F4EBDD" />
                <circle cx="180" cy="130" r="2.2" fill="#F4EBDD" />
                <circle cx="180" cy="148" r="2.2" fill="#F4EBDD" />
              </g>
            )}

            {silhouette === 'kurti-anarkali' && (
              <g>
                <path d="M138 84 L92 162 L112 172 L142 126 Z" fill={`url(#garment-${uid})`} />
                <path d="M222 84 L268 162 L248 172 L218 126 Z" fill={`url(#garment-${uid})`} />
                <path
                  d="M138 84 L164 78 L180 94 L196 78 L222 84 L214 166 L282 406 Q180 422 78 406 L146 166 Z"
                  fill={`url(#garment-${uid})`}
                />
                {/* Kalidar Panel Lines */}
                <g stroke={shadeColor} strokeOpacity="0.32" strokeWidth="1">
                  <line x1="158" y1="166" x2="112" y2="410" />
                  <line x1="170" y1="166" x2="148" y2="414" />
                  <line x1="180" y1="166" x2="180" y2="415" />
                  <line x1="190" y1="166" x2="212" y2="414" />
                  <line x1="202" y1="166" x2="248" y2="410" />
                </g>
                {/* Zari Hem Border */}
                <path d="M80 398 Q180 414 280 398" stroke="#B08A4A" strokeWidth="5" fill="none" />
                <path d="M146 166 Q180 172 214 166" stroke="#B08A4A" strokeWidth="2.5" fill="none" />
              </g>
            )}

            {(silhouette === 'dress-summer' || silhouette === 'dress-midi') && (
              <g>
                {silhouette === 'dress-summer' && (
                  <>
                    <path d="M138 84 L106 138 L124 146 L144 114 Z" fill={`url(#garment-${uid})`} />
                    <path d="M222 84 L254 138 L236 146 L216 114 Z" fill={`url(#garment-${uid})`} />
                  </>
                )}
                <path
                  d={
                    silhouette === 'dress-summer'
                      ? 'M138 84 L162 84 L180 116 L198 84 L222 84 L212 174 L268 394 Q180 408 92 394 L148 174 Z'
                      : 'M144 82 L156 82 L158 112 L202 112 L204 82 L216 82 L212 178 L256 404 Q180 414 104 404 L148 178 Z'
                  }
                  fill={`url(#garment-${uid})`}
                />
                {patternType === 'floral' && (
                  <path
                    d="M138 84 L162 84 L180 116 L198 84 L222 84 L212 174 L268 394 Q180 408 92 394 L148 174 Z"
                    fill={`url(#pat-floral-${uid})`}
                  />
                )}
                {/* Waist Tie / Seam */}
                <path d="M148 174 Q180 180 212 174" stroke={shadeColor} strokeWidth="2.5" fill="none" />
                {silhouette === 'dress-summer' && (
                  <path d="M180 176 L194 218 M180 176 L170 212" stroke={shadeColor} strokeWidth="2" strokeLinecap="round" />
                )}
              </g>
            )}

            {(silhouette === 'top-ribbed' || silhouette === 'top-oversized') && (
              <g>
                <path d="M126 84 L74 198 L98 208 L136 128 Z" fill={`url(#garment-${uid})`} />
                <path d="M234 84 L286 198 L262 208 L224 128 Z" fill={`url(#garment-${uid})`} />
                <path
                  d={
                    silhouette === 'top-ribbed'
                      ? 'M126 84 L158 76 L202 76 L234 84 L222 288 Q180 294 138 288 Z'
                      : 'M122 84 L158 78 L180 96 L202 78 L238 84 L244 304 Q180 318 116 304 Z'
                  }
                  fill={`url(#garment-${uid})`}
                />
                {patternType === 'striped' && (
                  <>
                    <path d="M126 84 L74 198 L98 208 L136 128 Z" fill={`url(#pat-stripe-${uid})`} />
                    <path d="M234 84 L286 198 L262 208 L224 128 Z" fill={`url(#pat-stripe-${uid})`} />
                    <path d="M122 84 L158 78 L180 96 L202 78 L238 84 L244 304 Q180 318 116 304 Z" fill={`url(#pat-stripe-${uid})`} />
                  </>
                )}
                {silhouette === 'top-ribbed' ? (
                  <g stroke={highlightColor} strokeOpacity="0.22" strokeWidth="1">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <line key={i} x1={142 + i * 6} y1="88" x2={144 + i * 5.6} y2="286" />
                    ))}
                  </g>
                ) : (
                  <g>
                    <line x1="180" y1="96" x2="180" y2="308" stroke={shadeColor} strokeWidth="1.2" />
                    <rect x="194" y="138" width="28" height="32" fill="none" stroke={shadeColor} strokeWidth="1" />
                  </g>
                )}
              </g>
            )}

            {(silhouette === 'bottom-trousers' ||
              silhouette === 'bottom-straight' ||
              silhouette === 'bottom-palazzo') && (
              <g>
                {/* Trousers Waistband */}
                <path
                  d={
                    silhouette === 'bottom-palazzo'
                      ? 'M128 84 L232 84 L276 410 L190 410 L180 205 L170 410 L84 410 Z'
                      : silhouette === 'bottom-trousers'
                        ? 'M130 84 L230 84 L256 410 L188 410 L180 200 L172 410 L104 410 Z'
                        : 'M134 84 L226 84 L228 400 L186 400 L180 198 L174 400 L132 400 Z'
                  }
                  fill={`url(#garment-${uid})`}
                />
                <line x1="130" y1="104" x2="230" y2="104" stroke={shadeColor} strokeWidth="1.5" />
                {silhouette === 'bottom-trousers' && (
                  <g stroke={shadeColor} strokeOpacity="0.45" strokeWidth="1.2">
                    <line x1="154" y1="104" x2="142" y2="396" />
                    <line x1="206" y1="104" x2="218" y2="396" />
                  </g>
                )}
                {silhouette === 'bottom-palazzo' && (
                  <g stroke={shadeColor} strokeOpacity="0.4" strokeWidth="1">
                    <path d="M180 104 L172 132 M180 104 L188 132" stroke="#B08A4A" strokeWidth="1.6" />
                    <line x1="90" y1="390" x2="168" y2="390" />
                    <line x1="192" y1="390" x2="270" y2="390" />
                  </g>
                )}
              </g>
            )}

            {silhouette === 'coord-printed' && (
              <g>
                {/* Shirt */}
                <path d="M128 82 L88 158 L108 166 L136 118 Z" fill={`url(#garment-${uid})`} />
                <path d="M232 82 L272 158 L252 166 L224 118 Z" fill={`url(#garment-${uid})`} />
                <path d="M128 82 L162 76 L180 94 L198 76 L232 82 L232 232 L128 232 Z" fill={`url(#garment-${uid})`} />
                {/* Trousers */}
                <path d="M134 238 L226 238 L244 414 L188 414 L180 296 L172 414 L116 414 Z" fill={`url(#garment-${uid})`} />
                {patternType === 'geometric' && (
                  <>
                    <path d="M128 82 L162 76 L180 94 L198 76 L232 82 L232 232 L128 232 Z" fill={`url(#pat-geo-${uid})`} />
                    <path d="M134 238 L226 238 L244 414 L188 414 L180 296 L172 414 L116 414 Z" fill={`url(#pat-geo-${uid})`} />
                  </>
                )}
                <line x1="180" y1="94" x2="180" y2="232" stroke={shadeColor} strokeWidth="1.4" />
              </g>
            )}

            {(silhouette === 'accessory-scarf' || silhouette === 'accessory-belt') && (
              <g>
                <path
                  d="M118 96 Q180 78 242 96 L252 368 Q180 384 108 368 Z"
                  fill={`url(#garment-${uid})`}
                />
                {patternType === 'floral' && (
                  <path
                    d="M118 96 Q180 78 242 96 L252 368 Q180 384 108 368 Z"
                    fill={`url(#pat-floral-${uid})`}
                  />
                )}
                <rect x="122" y="108" width="116" height="248" fill="none" stroke="#F4EBDD" strokeOpacity="0.45" strokeWidth="1.5" />
                {/* Hand-knotted fringe */}
                <g stroke={shadeColor} strokeWidth="1.4">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <line key={i} x1={114 + i * 7.8} y1="368" x2={114 + i * 7.8} y2="394" />
                  ))}
                </g>
              </g>
            )}
          </g>
        </g>

        {/* Quiet atelier plate corner stamp */}
        <text
          x="24"
          y="466"
          fill="#292321"
          fillOpacity="0.65"
          fontSize="9.5"
          letterSpacing="2.2"
          fontFamily="Manrope, sans-serif"
        >
          HOUSE OF RUTU ATELIER PLATE
        </text>
      </svg>
    </div>
  );
}

export function ProductVisual({
  name,
  primaryImage,
  imageFocalPosition = 'object-center',
  silhouette,
  patternType,
  accentHex,
  fabricLabel,
  colorName,
  mode = 'primary',
  className = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const canShowRaster = Boolean(primaryImage) && !imgFailed && mode !== 'fabric';

  return (
    <div className={`relative w-full h-full overflow-hidden bg-brand-stone ${className}`}>
      {canShowRaster ? (
        <img
          src={primaryImage}
          alt={mode === 'detail' ? `${name} — tailored detail view` : name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover ${imageFocalPosition} transition-transform duration-500 ${
            mode === 'detail' ? 'scale-[1.35] origin-[50%_28%]' : ''
          }`}
        />
      ) : (
        <GarmentPlateSVG
          silhouette={silhouette}
          patternType={patternType}
          accentHex={accentHex}
          mode={mode}
          name={name}
          fabricLabel={fabricLabel}
          colorName={colorName}
        />
      )}
    </div>
  );
}
