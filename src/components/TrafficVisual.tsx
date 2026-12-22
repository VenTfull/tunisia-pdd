import React from 'react';
import { VisualSpec } from '../types';

interface TrafficVisualProps {
  visual: VisualSpec;
  revealed?: boolean;
  className?: string;
}

const CarTopDown: React.FC<{
  x: number;
  y: number;
  rotate?: number;
  color: string;
  label?: string;
  blinkLeft?: boolean;
  blinkHazard?: boolean;
}> = ({ x, y, rotate = 0, color, label, blinkLeft, blinkHazard }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <rect x="-13" y="-22" width="26" height="44" rx="7" fill={color} stroke="#0f172a" strokeWidth="1.5" />
    <rect x="-10" y="-12" width="20" height="10" rx="2" fill="#e2e8f0" opacity="0.85" />
    <rect x="-9" y="9" width="18" height="7" rx="2" fill="#cbd5e1" opacity="0.7" />
    <rect x="-10" y="-23" width="6" height="3" rx="1" fill="#fef08a" />
    <rect x="4" y="-23" width="6" height="3" rx="1" fill="#fef08a" />
    {(blinkLeft || blinkHazard) && (
      <circle cx="-13" cy="-16" r="4" fill="#fb923c" opacity="0.95">
        <animate attributeName="opacity" values="1;0.15;1" dur="0.9s" repeatCount="indefinite" />
      </circle>
    )}
    {blinkHazard && (
      <>
        <circle cx="13" cy="-16" r="4" fill="#fb923c" opacity="0.95">
          <animate attributeName="opacity" values="1;0.15;1" dur="0.9s" repeatCount="indefinite" />
        </circle>
        <circle cx="-13" cy="18" r="4" fill="#fb923c" opacity="0.95">
          <animate attributeName="opacity" values="1;0.15;1" dur="0.9s" repeatCount="indefinite" />
        </circle>
        <circle cx="13" cy="18" r="4" fill="#fb923c" opacity="0.95">
          <animate attributeName="opacity" values="1;0.15;1" dur="0.9s" repeatCount="indefinite" />
        </circle>
      </>
    )}
    {label && (
      <text
        x="0"
        y="4"
        textAnchor="middle"
        fontSize="8"
        fontWeight="700"
        fill="#ffffff"
        transform={`rotate(${-rotate})`}
      >
        {label}
      </text>
    )}
  </g>
);

function Supplement({ text }: { text: string }) {
  return (
    <g transform="translate(160 149)">
      <rect x="-50" y="-13" width="100" height="26" rx="4" fill="#fff" stroke="#334155" strokeWidth="2" />
      <text y="5" textAnchor="middle" fontWeight="bold" fontSize="15">{text}</text>
    </g>
  );
}

const SignBackdrop: React.FC<{ children: React.ReactNode; captionAr: string; revealed: boolean }> = ({
  children,
  captionAr,
  revealed,
}) => (
  <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label={revealed ? captionAr : 'علامة طريق'}>
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
    </defs>
    <rect width="320" height="176" fill="url(#skyGrad)" />
    <rect x="0" y="138" width="320" height="38" fill="#1e293b" opacity="0.55" />
    <line x1="0" y1="138" x2="320" y2="138" stroke="#334155" strokeWidth="2" />
    {/* Pole */}
    <rect x="155" y="102" width="10" height="58" rx="2" fill="#64748b" />
    <rect x="157" y="102" width="3" height="58" fill="#94a3b8" opacity="0.5" />
    {children}
  </svg>
);

export const TrafficVisual: React.FC<TrafficVisualProps> = ({ visual, revealed = false, className = '' }) => {
  const { label } = visual;
  const renderVisual = () => {
    switch (visual.kind) {
      case 'scene_urban_road':
      case 'scene_urban_rain':
      case 'scene_rural_road':
      case 'scene_wet_braking': {
        const city = visual.kind === 'scene_urban_road' || visual.kind === 'scene_urban_rain';
        const braking = visual.kind === 'scene_wet_braking';
        const rain = braking || visual.kind === 'scene_urban_rain';
        return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img"
            aria-label={city ? (rain ? 'شارع ممطر' : 'شارع في المدينة') : (rain ? 'فرملة على طريق مبللة' : 'طريق ريفية')}>
            <rect width="320" height="176" fill={rain ? '#17263b' : '#193554'} />
            {!rain && <circle cx="186" cy="42" r="15" fill="#fde68a" />}
            <path d="M0 61Q70 30 160 91Q232 43 320 48V176H0Z" fill={city ? '#334155' : '#286158'} />
            <path d="M0 83Q100 78 160 96Q226 72 320 90V176H0Z" fill={city ? '#64748b' : '#19483c'} />
            {[false, true].map(right => (
              <g key={String(right)} transform={right ? 'translate(320 0) scale(-1 1)' : undefined}>
                {city ? (
                  <>
                    {[18, 42, 58, 70].map((y, i) => (
                      <g key={y} transform={`translate(${[0, 46, 80, 106][i]} ${y}) scale(${1 - i * 0.2})`}>
                        <rect width="46" height="96" fill={i % 2 ? '#27364d' : '#0f1e32'} />
                        {[0, 1, 2].map(row => (
                          <path key={row} d={`M7 ${14 + row * 20}h32`} stroke={row === i ? '#fde68a' : '#53708d'}
                            strokeWidth="9" strokeDasharray="7 5" />
                        ))}
                      </g>
                    ))}
                    <path d="M62 132V50Q62 42 70 42H89" fill="none" stroke="#94a3b8" strokeWidth="4" />
                    <path d="M77 44H91" stroke="#fef3c7" strokeWidth="5" strokeLinecap="round" />
                    <path d="M77 46L48 130H110L91 46Z" fill="#fde68a" opacity=".09" />
                  </>
                ) : [30, 78, 110].map((x, i) => (
                  <g key={x} transform={`translate(${x} ${122 - i * 13}) scale(${1 - i * 0.28})`}>
                    <path d="M0 0V-38" stroke="#693e28" strokeWidth="7" />
                    <path d="M0 -83L-21 -33H-12L-27 -16H27L12 -33H21Z" fill="#0b302d" />
                  </g>
                ))}
              </g>
            ))}
            <path d="M136 92H184L308 176H12Z" fill={rain ? '#375670' : '#334155'} />
            <path d="M139 93L28 176M181 93L292 176" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M159 97h2v6h-2zm0 12h2l1 12h-4zm-1 23h4l2 21h-8z" fill="#f8fafc" />
            {label === 'fog' && <path d="M0 47H320M0 70H320M0 93H320" stroke="#cbd5e1" strokeWidth="25" opacity=".32" />}
            {(label === 'parking' || label === 'accessible') && (
              <g transform="translate(228 73)">
                <path d="M0 36V86" stroke="#cbd5e1" strokeWidth="7" />
                <rect x="-36" y="-36" width="72" height="72" rx="6" fill="#1d4ed8" stroke="#fff" strokeWidth="4" />
                <text y="19" textAnchor="middle" fontSize="54" fontWeight="800" fill="white">P</text>
                {label === 'accessible' && (
                  <g transform="translate(0 59)">
                    <rect x="-22" y="-19" width="44" height="38" rx="3" fill="#fff" />
                    <circle cx="-4" cy="-12" r="4" />
                    <path d="M-4 -6V4H6L11 14M-10 1A8 8 0 1 0 3 10" stroke="#0f172a" fill="none" strokeWidth="3" />
                  </g>
                )}
              </g>
            )}
            {label === 'bus' && (
              <g transform="translate(221 105)">
                <path d="M-24 31V41M24 31V41" stroke="#020617" strokeWidth="12" />
                <rect x="-34" y="-38" width="68" height="72" rx="7" fill="#fcd34d" stroke="#92400e" strokeWidth="2" />
                <rect x="-28" y="-30" width="56" height="33" rx="4" fill="#1e293b" />
                <path d="M-16 11H16M-16 17H16" stroke="#92400e" strokeWidth="3" />
                <circle cx="-26" cy="22" r="5" fill="#f97316" stroke="#fff" />
                <circle cx="26" cy="22" r="5" fill="#dc2626" />
              </g>
            )}
            {rain && (
              <g stroke="#bae6fd" strokeLinecap="round" opacity=".55">
                {Array.from({ length: 49 }, (_, i) => (
                  <path key={i} d={`M${(i * 73) % 330} ${(i * 31) % 150}l-6 14`} />
                ))}
                <path d="M91 140h35m-46 9h26m61 10h29m40 5h30M120 118h20" strokeWidth="2" />
              </g>
            )}
            {braking && (
              <g transform="translate(214 116)">
                <path d="M-34 21L-55 60H-27L-20 21M34 21L51 60H29L20 21" fill="#fb7185" opacity=".4" />
                <path d="M-35 25l-25 -8 12 10 -26 3 43 6M35 25l25 -8 -12 10 26 3 -43 6" fill="#bae6fd" opacity=".7" />
                <path d="M-27 16v12M27 16v12" stroke="#020617" strokeWidth="13" strokeLinecap="round" />
                <path d="M-38 19V-4L-26 -26H26L38 -4V19Q0 27 -38 19Z" fill="#2563eb" stroke="#93c5fd" strokeWidth="2" />
                <path d="M-29 -6L-21 -21H21L29 -6Z" fill="#0f172a" />
                <path d="M-34 3H-17M17 3H34" stroke="#ff394e" strokeWidth="9" />
                <path d="M-32 3H-19M19 3H32M-8 -9H8" stroke="#ffe4e6" strokeWidth="3" />
                <rect x="-11" y="9" width="22" height="8" rx="2" fill="#e2e8f0" />
              </g>
            )}
          </svg>
        );
      }

      case 'scene_reaction_braking':
        // The components of stopping distance are themselves the answer in this variant.
        if (label === 'parts' && !revealed) return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img" aria-label="مسافة الوقوف">
            <rect width="320" height="176" fill="#1e293b" />
            <path d="M0 88H320" stroke="#334155" strokeWidth="72" />
            <CarTopDown x={50} y={88} color="#2563eb" rotate={90} />
            <path d="M81 88H265" stroke="#7dd3fc" strokeWidth="3" strokeDasharray="6 6" />
            <path d="M271 56V120" stroke="#f8fafc" strokeWidth="6" />
            <text x="172" y="41" fontSize="20" textAnchor="middle" fill="#7dd3fc">?</text>
            <text x="172" y="150" fontSize="15" textAnchor="middle" fill="#f8fafc">مسافة الوقوف</text>
          </svg>
        );
        return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img" aria-label="مسافة الوقوف">
            <rect width="320" height="176" fill="#0f172a" />
            <g fill="none" stroke="#7dd3fc" strokeWidth="4">
              <path d="M57 46Q84 10 111 46Q84 82 57 46Z" />
              <circle cx="84" cy="46" r="9" fill="#0369a1" />
            </g>
            <g transform="translate(236 48) rotate(-16)">
              <path d="M0 -28V-4" stroke="#94a3b8" strokeWidth="8" />
              <rect x="-20" y="-10" width="40" height="28" rx="6" fill="#78350f" stroke="#fbbf24" strokeWidth="3" />
              <path d="M-11 -4V12M-4 -4V12M4 -4V12M11 -4V12" stroke="#fde68a" strokeWidth="3" />
            </g>
            <path d="M151 50H169M160 41V59" stroke="#94a3b8" strokeWidth="3" />
            <g textAnchor="middle" fontWeight="700" fontSize="14">
              <text x="84" y="91" fill="#7dd3fc">رد الفعل</text>
              <text x="236" y="91" fill="#fcd34d">الفرملة</text>
              <text x="160" y="154" fill="#f1f5f9">مسافة الوقوف</text>
            </g>
            <rect x="25" y="104" width="133" height="10" rx="4" fill="#38bdf8" />
            <rect x="162" y="104" width="133" height="10" rx="4" fill="#fbbf24" />
            <path d="M25 121v7h270v-7M160 128v7" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          </svg>
        );

      case 'scene_lateral_clearance':
        return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img" aria-label="مسافة جانبية">
            <rect width="320" height="176" fill="#334155" />
            <path d="M23 0V176M297 0V176" stroke="#f8fafc" strokeWidth="4" />
            <path d="M149 0V176" stroke="#94a3b8" strokeWidth="3" strokeDasharray="17 14" />
            <g transform="translate(87 87) scale(2.3)"><CarTopDown x={0} y={0} color="#2563eb" /></g>
            <g transform="translate(257 89)">
              <path d="M0 -43V42" stroke="#020617" strokeWidth="8" strokeLinecap="round" />
              <path d="M-18 -22H18M-15 -22L-10 9H10L15 -22" stroke="#fcd34d" strokeWidth="6" fill="none" strokeLinejoin="round" />
              <rect x="-11" y="-8" width="22" height="32" rx="7" fill="#f97316" />
              <circle cy="-9" r="11" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
            </g>
            <path d="M125 89H232M135 81L125 89L135 97M222 81L232 89L222 97" stroke="#6ee7b7" strokeWidth="3" fill="none" />
            <rect x="139" y="42" width="78" height="32" rx="9" fill="#064e3b" stroke="#34d399" />
            <text x="178" y="63" fill="#d1fae5" textAnchor="middle" fontSize="16" fontWeight="700">{revealed ? '≥ 1 م' : '?'}</text>
          </svg>
        );

      case 'scene_driver_docs':
        return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img" aria-label="وثائق السائق">
            <rect width="320" height="176" fill="#0f172a" />
            <g transform="rotate(9 185 85)">
              <rect x="102" y="19" width="166" height="116" rx="10" fill="#cbd5e1" />
              <path d="M125 35H243M125 49H240M125 63H222" stroke="#64748b" strokeWidth="5" />
            </g>
            <rect x="47" y="44" width="184" height="110" rx="13" fill="#164e63" stroke="#67e8f9" strokeWidth="2" />
            <text x="139" y="70" textAnchor="middle" fill="#ecfeff" fontSize="14" fontWeight="700">رخصة السياقة</text>
            <rect x="62" y="83" width="47" height="55" rx="6" fill="#0e7490" />
            <circle cx="85" cy="102" r="11" fill="#bae6fd" />
            <path d="M68 132Q85 103 102 132Z" fill="#bae6fd" />
            <path d="M125 91H211M125 107H189M125 123H167" stroke="#a5f3fc" strokeWidth="5" strokeLinecap="round" />
          </svg>
        );

      case 'scene_city_limit_sign':
        return (
          <SignBackdrop revealed={revealed} captionAr={visual.label === 'exit' ? 'خروج من المدينة' : 'دخول المدينة'}>
            <rect x="47" y="35" width="226" height="84" rx="5" fill="#fff" />
            <rect x="52" y="40" width="216" height="74" rx="3" fill="none" stroke="#0f172a" strokeWidth="3" />
            <text x="160" y="87" textAnchor="middle" fontWeight="800" fontSize="35" fill="#0f172a">تونس</text>
            {visual.label === 'exit' && <path d="M51 115L269 39" stroke="#dc2626" strokeWidth="8" />}
          </SignBackdrop>
        );

      case 'scene_temp_roadworks_sign':
        if (label === 'markings') return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img" aria-label="خطوط أرضية">
            <rect width="320" height="176" fill="#334155" />
            <path d="M0 22H320M0 154H320" stroke="#fff" strokeWidth="3" />
            <path d="M0 88H320" stroke="#fff" strokeWidth="4" strokeDasharray="20 14" />
            <path d="M0 88C150 88 140 46 320 46" stroke="#facc15" strokeWidth="5" strokeDasharray="20 14" fill="none" />
            <CarTopDown x={62} y={123} color="#2563eb" rotate={90} />
          </svg>
        );
        return (
          <svg viewBox="0 0 320 176" className="block h-full w-full" role="img" aria-label="علامتان">
            <rect width="320" height="176" fill="#0f172a" />
            {['#facc15', '#f8fafc'].map((fill, i) => (
              <g key={fill} transform={`translate(${86 + i * 148} 76)`}>
                <path d="M0 34V81" stroke="#64748b" strokeWidth="9" />
                <path d="M0 -52L59 50H-59Z" fill={fill} stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
                {label === 'compare' && !revealed ? (
                  <text y="29" textAnchor="middle" fontSize="38" fontWeight="800">?</text>
                ) : i === 0 ? (
                  <g fill="#0f172a">
                    <circle cx="6" cy="-7" r="6" />
                    <path d="M-13 36L-11 11L-1 3L13 16M-12 12L-2 22L2 36" stroke="#0f172a" strokeWidth="7" fill="none" />
                    <path d="M-19 4L23 32" stroke="#0f172a" strokeWidth="3" />
                    <path d="M8 38L22 25L36 38Z" />
                  </g>
                ) : <path d="M-4 -15H4L3 20H-3ZM-4 27H4V36H-4Z" fill="#0f172a" />}
              </g>
            ))}
          </svg>
        );


      // ================== PRIORITY SIGNS ==================
      case 'sign_stop':
        return (
          <SignBackdrop revealed={revealed} captionAr="علامة قف">
            {label === 'advance' && <Supplement text="150 م" />}
            <g transform="translate(160 76)">
              <polygon
                points="-22,-52 22,-52 52,-22 52,22 22,52 -22,52 -52,22 -52,-22"
                fill="#dc2626"
                stroke="#f8fafc"
                strokeWidth="5"
              />
              <text x="0" y="-2" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800">
                STOP
              </text>
              <text x="0" y="25" textAnchor="middle" fill="#fef2f2" fontSize="22" fontWeight="800">
                قف
              </text>
            </g>
          </SignBackdrop>
        );

      case 'sign_yield':
        return (
          <SignBackdrop revealed={revealed} captionAr="أفسح المجال">
            <g transform="translate(160 78)">
              <polygon
                points="-56,-42 56,-42 0,52"
                fill="#ffffff"
                stroke="#dc2626"
                strokeWidth="12"
                strokeLinejoin="round"
              />
              <text x="0" y="-12" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
                أفسح المجال
              </text>
            </g>
          </SignBackdrop>
        );

      case 'sign_priority_road':
        return (
          <SignBackdrop revealed={revealed} captionAr="طريق ذات أولوية">
            <g transform="translate(160 78)">
              <polygon points="0,-52 52,0 0,52 -52,0" fill="#f8fafc" stroke="#1e293b" strokeWidth="3" />
              <polygon points="0,-34 34,0 0,34 -34,0" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
            </g>
          </SignBackdrop>
        );

      case 'sign_priority_end':
        return (
          <SignBackdrop revealed={revealed} captionAr="نهاية طريق ذات أولوية">
            <g transform="translate(160 78)">
              <polygon points="0,-52 52,0 0,52 -52,0" fill="#f8fafc" stroke="#1e293b" strokeWidth="3" />
              <polygon points="0,-34 34,0 0,34 -34,0" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
              <line x1="-28" y1="28" x2="28" y2="-28" stroke="#0f172a" strokeWidth="9" />
              <line x1="-36" y1="20" x2="20" y2="-36" stroke="#0f172a" strokeWidth="4" />
              <line x1="-20" y1="36" x2="36" y2="-20" stroke="#0f172a" strokeWidth="4" />
            </g>
          </SignBackdrop>
        );

      // ================== DANGER SIGNS ==================
      case 'sign_danger_intersection_x':
        return (
          <SignBackdrop revealed={revealed} captionAr="مفترق أولوية اليمين">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <path d="M-16,4 L16,32 M16,4 L-16,32" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_roundabout':
        return (
          <SignBackdrop revealed={revealed} captionAr="مفترق ذو اتجاه دوراني">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <circle cx="0" cy="18" r="16" fill="none" stroke="#0f172a" strokeWidth="6" strokeDasharray="20 12" />
              <polygon points="15,12 22,22 10,22" fill="#0f172a" />
              <polygon points="-15,24 -22,14 -10,14" fill="#0f172a" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_curve_right':
        return (
          <SignBackdrop revealed={revealed} captionAr="منعرج خطير إلى اليمين">
            {label === 'extent' && <Supplement text="↑ 200 م ↑" />}
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <path d="M-10,36 L-10,14 Q-10,0 14,0" fill="none" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" />
              <polygon points="24,0 10,-9 10,9" fill="#0f172a" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_slippery':
        return (
          <SignBackdrop revealed={revealed} captionAr="طريق منزلق">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <rect x="-15" y="-4" width="30" height="14" rx="4" fill="#0f172a" transform="rotate(-10 0 3)" />
              <path d="M-16,18 Q-8,24 -16,32" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <path d="M8,18 Q16,24 8,32" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_two_way':
        return (
          <SignBackdrop revealed={revealed} captionAr="جولان في الاتجاهين">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <path d="M-12,30 L-12,0" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
              <polygon points="-12,-10 -20,4 -4,4" fill="#0f172a" />
              <path d="M12,-4 L12,26" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
              <polygon points="12,35 4,21 20,21" fill="#0f172a" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_pedestrian':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممر مترجلين">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <circle cx="0" cy="-6" r="6" fill="#0f172a" />
              <path d="M0,1 L-6,18 L-10,30 M0,1 L7,16 L11,30 M-10,10 L11,8" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_narrow':
        return (
          <SignBackdrop revealed={revealed} captionAr="طريق ضيقة">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <path d="M-22,34 L-22,12 L-10,-6 L-10,-14" fill="none" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
              <path d="M22,34 L22,12 L10,-6 L10,-14" fill="none" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_danger_children':
        return (
          <SignBackdrop revealed={revealed} captionAr="مدرسة / أطفال">
            <g transform="translate(160 80)">
              <polygon points="0,-50 56,44 -56,44" fill="#fff" stroke="#dc2626" strokeWidth="11" strokeLinejoin="round" />
              <circle cx="-11" cy="2" r="5" fill="#0f172a" />
              <path d="M-11,8 L-11,22 L-17,32 M-11,22 L-5,32 M-18,14 L-3,13" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <circle cx="11" cy="8" r="4" fill="#0f172a" />
              <path d="M11,13 L11,24 L6,32 M11,24 L16,32 M5,17 L17,16" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      // ================== PROHIBITION SIGNS ==================
      case 'sign_prohibit_entry':
        return (
          <SignBackdrop revealed={revealed} captionAr="اتجاه ممنوع">
            <g transform="translate(160 76)">
              <circle r="50" fill="#dc2626" stroke="#f8fafc" strokeWidth="4" />
              <rect x="-34" y="-10" width="68" height="20" rx="3" fill="#ffffff" />
            </g>
          </SignBackdrop>
        );

      case 'sign_prohibit_overtaking':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممنوع المجاوزة">
            <g transform="translate(160 76)">
              <circle r="50" fill="#ffffff" stroke="#dc2626" strokeWidth="12" />
              {/* Red car left */}
              <rect x="-30" y="-10" width="22" height="16" rx="4" fill="#dc2626" />
              <rect x="-26" y="-20" width="14" height="11" rx="3" fill="#dc2626" />
              <circle cx="-25" cy="8" r="4" fill="#0f172a" />
              <circle cx="-13" cy="8" r="4" fill="#0f172a" />
              {/* Black car right */}
              <rect x="8" y="-10" width="22" height="16" rx="4" fill="#0f172a" />
              <rect x="12" y="-20" width="14" height="11" rx="3" fill="#0f172a" />
              <circle cx="13" cy="8" r="4" fill="#0f172a" />
              <circle cx="25" cy="8" r="4" fill="#0f172a" />
            </g>
          </SignBackdrop>
        );

      case 'sign_prohibit_speed': {
        const val = visual.value ?? 50;
        return (
          <SignBackdrop revealed={revealed} captionAr={`السرعة القصوى ${val}`}>
            <g transform="translate(160 76)">
              <circle r="50" fill="#ffffff" stroke="#dc2626" strokeWidth="12" />
              <text x="0" y="14" textAnchor="middle" fill="#0f172a" fontSize="40" fontWeight="800">
                {val}
              </text>
            </g>
          </SignBackdrop>
        );
      }

      case 'sign_prohibit_parking':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممنوع الوقوف">
            {label === 'left' && <Supplement text="⟵" />}
            <g transform="translate(160 76)">
              <circle r="50" fill="#2563eb" stroke="#dc2626" strokeWidth="12" />
              <line x1="-32" y1="-32" x2="32" y2="32" stroke="#dc2626" strokeWidth="11" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_prohibit_stopping':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممنوع الوقوف والتوقف">
            <g transform="translate(160 76)">
              <circle r="50" fill="#2563eb" stroke="#dc2626" strokeWidth="12" />
              <line x1="-32" y1="-32" x2="32" y2="32" stroke="#dc2626" strokeWidth="11" strokeLinecap="round" />
              <line x1="32" y1="-32" x2="-32" y2="32" stroke="#dc2626" strokeWidth="11" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_prohibit_left':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممنوع الدوران لليسار">
            <g transform="translate(160 76)">
              <circle r="50" fill="#ffffff" stroke="#dc2626" strokeWidth="12" />
              <path d="M12,26 L12,0 Q12,-14 -14,-14" fill="none" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" />
              <polygon points="-26,-14 -10,-24 -10,-4" fill="#0f172a" />
              <line x1="-32" y1="-32" x2="32" y2="32" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_prohibit_horn':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممنوع المنبه الصوتي">
            <g transform="translate(160 76)">
              <circle r="50" fill="#ffffff" stroke="#dc2626" strokeWidth="12" />
              <path d="M-24,4 L-4,4 L18,-14 L18,22 L-4,4" fill="#0f172a" />
              <path d="M24,-4 Q30,4 24,12" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <line x1="-32" y1="-32" x2="32" y2="32" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />
            </g>
          </SignBackdrop>
        );

      case 'sign_end_prohibitions':
        return (
          <SignBackdrop revealed={revealed} captionAr="نهاية جميع المنوعات">
            <g transform="translate(160 76)">
              <circle r="50" fill="#ffffff" stroke="#0f172a" strokeWidth="6" />
              <line x1="-30" y1="30" x2="30" y2="-30" stroke="#0f172a" strokeWidth="7" />
              <line x1="-38" y1="18" x2="18" y2="-38" stroke="#0f172a" strokeWidth="4" />
              <line x1="-18" y1="38" x2="38" y2="-18" stroke="#0f172a" strokeWidth="4" />
            </g>
          </SignBackdrop>
        );

      // ================== MANDATORY & INFO SIGNS ==================
      case 'sign_mandatory_right':
        return (
          <SignBackdrop revealed={revealed} captionAr="جبر الاتجاه إلى اليمين">
            <g transform="translate(160 76)">
              <circle r="50" fill="#2563eb" stroke="#f8fafc" strokeWidth="4" />
              <path d="M-26,0 L16,0" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
              <polygon points="32,0 6,-19 6,19" fill="#ffffff" />
            </g>
          </SignBackdrop>
        );

      case 'sign_mandatory_straight':
        return (
          <SignBackdrop revealed={revealed} captionAr="جبر السير إلى الأمام">
            <g transform="translate(160 76)">
              <circle r="50" fill="#2563eb" stroke="#f8fafc" strokeWidth="4" />
              <path d="M0,26 L0,-16" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
              <polygon points="0,-32 -19,-6 19,-6" fill="#ffffff" />
            </g>
          </SignBackdrop>
        );

      case 'sign_mandatory_min_speed_30':
        return (
          <SignBackdrop revealed={revealed} captionAr="السرعة الدنيا الإجبارية 30">
            <g transform="translate(160 76)">
              <circle r="50" fill="#2563eb" stroke="#f8fafc" strokeWidth="4" />
              <text x="0" y="14" textAnchor="middle" fill="#ffffff" fontSize="42" fontWeight="800">
                30
              </text>
            </g>
          </SignBackdrop>
        );

      case 'sign_info_autoroute':
        return (
          <SignBackdrop revealed={revealed} captionAr={label === 'exit' ? 'نهاية طريق سيارة' : 'طريق سيارة'}>
            <g transform="translate(160 76)">
              <rect x="-48" y="-48" width="96" height="96" rx="12" fill="#0369a1" stroke="#f8fafc" strokeWidth="4" />
              {/* Dual carriageway */}
              <polygon points="-28,36 -8,-32 -2,-32 -10,36" fill="#ffffff" />
              <polygon points="28,36 8,-32 2,-32 10,36" fill="#ffffff" />
              {/* Overpass bridge */}
              <rect x="-36" y="-8" width="72" height="10" fill="#0369a1" />
              <rect x="-36" y="-6" width="72" height="6" fill="#ffffff" />
                {label === 'exit' && <path d="M-44 44L44 -44" stroke="#dc2626" strokeWidth="8" />}
            </g>
          </SignBackdrop>
        );

      case 'sign_info_one_way':
        return (
          <SignBackdrop revealed={revealed} captionAr="اتجاه واحد">
            <g transform="translate(160 76)">
              <rect x="-46" y="-46" width="92" height="92" rx="10" fill="#2563eb" stroke="#f8fafc" strokeWidth="4" />
              <path d="M0,28 L0,-14" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
              <polygon points="0,-34 -22,-6 22,-6" fill="#ffffff" />
            </g>
          </SignBackdrop>
        );

      case 'sign_info_crosswalk':
        return (
          <SignBackdrop revealed={revealed} captionAr="ممر مترجلين">
            <g transform="translate(160 76)">
              <rect x="-46" y="-46" width="92" height="92" rx="10" fill="#2563eb" stroke="#f8fafc" strokeWidth="4" />
              <polygon points="0,-32 34,26 -34,26" fill="#ffffff" />
              <circle cx="0" cy="-4" r="4.5" fill="#0f172a" />
              <path d="M0,2 L-5,15 M0,2 L5,14 M-8,8 L8,7" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="-24" y="18" width="48" height="4" fill="#0f172a" strokeDasharray="6 4" />
            </g>
          </SignBackdrop>
        );

      // ================== TOP-DOWN ROAD SCENES ==================
      case 'scene_unmarked_crossroad':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="مفترق طرقات بدون علامات">
            <rect width="320" height="176" fill="#1e3a2f" />
            {/* Crossroad */}
            <rect x="116" y="0" width="88" height="176" fill="#334155" />
            <rect x="0" y="48" width="320" height="80" fill="#334155" />
            <line x1="160" y1="0" x2="160" y2="176" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="10 10" />
            <line x1="0" y1="88" x2="320" y2="88" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="10 10" />
            {/* Sidewalk corners */}
            <rect x="0" y="0" width="116" height="48" fill="#14532d" opacity="0.55" />
            <rect x="204" y="0" width="116" height="48" fill="#14532d" opacity="0.55" />
            <rect x="0" y="128" width="116" height="48" fill="#14532d" opacity="0.55" />
            <rect x="204" y="128" width="116" height="48" fill="#14532d" opacity="0.55" />
            {label === 'lanes' ? (
              <path d="M139 163V129H118M127 120L118 129L127 138M181 163V121M171 131L181 121L191 131"
                stroke="#fff" strokeWidth="5" fill="none" />
            ) : (
              <>
                {label === 'three' && <CarTopDown x={56} y={109} rotate={90} color="#facc15" />}
                {/* Direction arrows */}
                <path d="M182,115 L182,70" stroke="#38bdf8" strokeWidth="3" strokeDasharray="5 4" />
                <path d="M232,68 L185,68" stroke="#f87171" strokeWidth="3" strokeDasharray="5 4" />
                {/* Cars */}
                <CarTopDown x={182} y={144} color="#2563eb" label="أنت" />
                <CarTopDown x={262} y={68} rotate={-90} color="#dc2626" label="يمين" />
                <rect x="10" y="10" width="98" height="24" rx="6" fill="#0f172a" opacity="0.85" />
                <text x="59" y="26" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="700">
                  بدون علامات
                </text>
              </>
            )}
          </svg>
        );

      case 'scene_left_turn_opposite':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="الدوران إلى اليسار">
            <rect width="320" height="176" fill="#1e3a2f" />
            <rect x="116" y="0" width="88" height="176" fill="#334155" />
            <rect x="0" y="48" width="320" height="80" fill="#334155" />
            <line x1="160" y1="0" x2="160" y2="176" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="10 10" />
            {label !== 'both' && (
              <>
                <path d="M182,120 Q182,72 92,72" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="6 4" />
                <polygon points="82,72 96,65 96,79" fill="#38bdf8" />
                <path d="M138,54 L138,118" fill="none" stroke="#facc15" strokeWidth="3.5" strokeDasharray="6 4" />
                <polygon points="138,128 131,114 145,114" fill="#facc15" />
                <circle cx="218" cy="142" r="7" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
                <circle cx="102" cy="34" r="7" fill="#22c55e" stroke="#0f172a" strokeWidth="2" />
              </>
            )}
            <CarTopDown x={182} y={144} color="#2563eb" label="أنت" blinkLeft />
            <CarTopDown x={138} y={32} rotate={180} color="#eab308" blinkLeft={label === 'both'} />
          </svg>
        );

      case 'scene_roundabout_yield':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="مفترق دوراني">
            <rect width="320" height="176" fill="#1e3a2f" />
            <rect x="132" y="0" width="56" height="176" fill="#334155" />
            <rect x="0" y="60" width="320" height="56" fill="#334155" />
            {/* Ring road */}
            <circle cx="160" cy="88" r="64" fill="#334155" />
            <circle cx="160" cy="88" r="28" fill="#15803d" stroke="#f8fafc" strokeWidth="2" />
            {/* Yield dashed line */}
            <line x1="160" y1="150" x2="188" y2="150" stroke="#f8fafc" strokeWidth="4" strokeDasharray="5 4" />
            {/* Small yield sign */}
            <polygon points="196,138 214,138 205,154" fill="#fff" stroke="#dc2626" strokeWidth="3" />
            {/* Red car inside ring from left */}
            <CarTopDown x={115} y={102} rotate={150} color="#dc2626" />
            {/* User car entering */}
            <CarTopDown x={175} y={156} color="#2563eb" />
          </svg>
        );

      case 'scene_overtaking_solid_line':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="خط فاصل">
            <rect width="320" height="176" fill="#1e293b" />
            <rect x="0" y="34" width="320" height="108" fill="#334155" />
            {label === 'transition' ? (
              <g stroke="#f8fafc" strokeWidth="5">
                <path d="M0 88H140" />
                <path d="M152 88H320" strokeDasharray="18 12" />
              </g>
            ) : (
              <path d="M0 88H320" stroke="#f8fafc" strokeWidth="5"
                strokeDasharray={label === 'warning' ? '16 24 16 20 16 16 16 12 16 8 16 6 16 5 16 4 16 4 16 4 16 4 16 4 16 4' : undefined} />
            )}
            {/* Truck ahead */}
            <g transform="translate(210 116)">
              <rect x="-44" y="-17" width="88" height="34" rx="5" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
              <rect x="26" y="-15" width="18" height="30" rx="3" fill="#e2e8f0" />
            </g>
            {/* Blue car behind */}
            <CarTopDown x={98} y={116} rotate={90} color="#2563eb" />
            {!label && <text x="160" y="24" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">خط متواصل</text>}
          </svg>
        );

      case 'scene_overtaking_dashed_right':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="المجاوزة">
            <rect width="320" height="176" fill="#1e293b" />
            <rect x="0" y="32" width="320" height="112" fill="#334155" />
            <path d={label === 'three' ? 'M0 69H320M0 106H320' : 'M0 88H320'}
              stroke="#f8fafc" strokeWidth="3" strokeDasharray="14 12" />
            <CarTopDown x={89} y={123} rotate={90} color="#2563eb" />
            {!label && revealed ? (
              <>
                <CarTopDown x={190} y={68} rotate={70} color="#eab308" blinkLeft />
                <path d="M210 56L245 36" stroke="#facc15" strokeWidth="3" strokeDasharray="4 4" />
                <path d="M132 123H248" stroke="#34d399" strokeWidth="3.5" strokeDasharray="6 4" />
                <polygon points="258,123 244,116 244,130" fill="#34d399" />
              </>
            ) : <CarTopDown x={216} y={123} rotate={90} color="#eab308" />}
          </svg>
        );

      case 'scene_flashing_yellow_stop':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="إشارة ضوئية">
            <rect width="320" height="176" fill="#0f172a" />
            <rect x="118" y="18" width="84" height="140" rx="18" fill="#1e293b" stroke="#475569" strokeWidth="4" />
            {/* Traffic light box */}
            <rect x="128" y="28" width="64" height="120" rx="10" fill="#020617" />
            <circle cx="160" cy="52" r="14" fill={label === 'arrow' ? '#ef4444' : '#3f1d1d'} />
            <circle cx="160" cy="88" r="16" fill={label === 'arrow' ? '#46351b' : '#facc15'}>
              {(!label || label === 'flashing') &&
                <animate attributeName="opacity" values="1;0.2;1" dur="0.85s" repeatCount="indefinite" />}
            </circle>
            <circle cx="160" cy="124" r="14" fill="#143222" />
            {label === 'arrow' && (
              <g transform="translate(230 124)">
                <circle r="22" fill="#020617" stroke="#475569" strokeWidth="3" />
                <path d="M-13 0H12M2 -10L12 0L2 10" stroke="#4ade80" strokeWidth="5" fill="none" />
              </g>
            )}
            {!label && (
              <g transform="translate(242 92)">
                <polygon points="-14,-34 14,-34 34,-14 34,14 14,34 -14,34 -34,14 -34,-14"
                  fill="#dc2626" stroke="#fff" strokeWidth="3.5" />
                <text y="-1" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">STOP</text>
                <text y="16" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">قف</text>
              </g>
            )}
            {label !== 'arrow' && (
              <text x="64" y="92" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="700">
                {label === 'steady' ? 'ضوء ثابت' : 'ضوء رفاف'}
              </text>
            )}
          </svg>
        );

      case 'scene_emergency_samu':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="سيارة إسعاف">
            <rect width="320" height="176" fill="#1e293b" />
            <rect x="0" y="128" width="320" height="48" fill="#334155" />
            {/* Flashing beacon glow */}
            <circle cx="160" cy="48" r="34" fill="#3b82f6" opacity="0.22">
              <animate attributeName="r" values="24;42;24" dur="0.9s" repeatCount="indefinite" />
            </circle>
            {/* Ambulance body */}
            <g transform="translate(160 88)">
              <rect x="-78" y="-32" width="118" height="62" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              <path d="M40,-20 L66,-20 L78,0 L78,30 L40,30 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
              <rect x="-78" y="8" width="156" height="9" fill="#ef4444" />
              {/* Cross */}
              <rect x="-28" y="-22" width="10" height="26" rx="2" fill="#dc2626" />
              <rect x="-36" y="-14" width="26" height="10" rx="2" fill="#dc2626" />
              {/* Blue beacon */}
              <rect x="16" y="-42" width="18" height="10" rx="4" fill="#2563eb">
                <animate attributeName="fill" values="#2563eb;#ef4444;#2563eb" dur="0.6s" repeatCount="indefinite" />
              </rect>
              {revealed && <text x="6" y="-2" textAnchor="start" fill="#0f172a" fontSize="14" fontWeight="800">190</text>}
              <circle cx="-44" cy="34" r="13" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
              <circle cx="52" cy="34" r="13" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
            </g>
            {/* Green light badge */}
            <circle cx="282" cy="34" r="14" fill="#16a34a" stroke="#f8fafc" strokeWidth="2.5" />
            <text x="282" y="38" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">أخضر</text>
          </svg>
        );

      case 'scene_autoroute_rain':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="الطريق السيارة وقت المطر">
            <rect width="320" height="176" fill="#0c192c" />
            <rect x="0" y="96" width="320" height="80" fill="#1e293b" />
            <line x1="160" y1="96" x2="160" y2="176" stroke="#64748b" strokeWidth="3" strokeDasharray="10 8" />
            {/* Rain streaks */}
            {[30, 70, 110, 150, 195, 240, 285].map((rx, idx) => (
              <line
                key={rx}
                x1={rx}
                y1={(idx * 17) % 60}
                x2={rx - 14}
                y2={((idx * 17) % 60) + 42}
                stroke="#38bdf8"
                strokeWidth="2"
                opacity="0.55"
                strokeLinecap="round"
              />
            ))}
            {/* Speed pills */}
            <g transform="translate(88 54)">
              <circle r="30" fill="#fff" stroke="#64748b" strokeWidth="6" />
              <text y="7" textAnchor="middle" fill="#475569" fontSize="20" fontWeight="800">110</text>
              <line x1="-22" y1="22" x2="22" y2="-22" stroke="#dc2626" strokeWidth="4" />
            </g>
            <path d="M132,54 L182,54" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
            <polygon points="190,54 176,46 176,62" fill="#38bdf8" />
            <g transform="translate(232 54)">
              <circle r="30" fill="#fff" stroke="#dc2626" strokeWidth="7" />
              <text y="7" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="800">{revealed ? '90' : '?'}</text>
            </g>
            <text x="160" y="142" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="700">
              الطريق السيارة — وقت المطر
            </text>
          </svg>
        );

      case 'scene_probation_80':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="علامة المتربص">
            <rect width="320" height="176" fill="#0f172a" />
            {/* Car rear silhouette */}
            <rect x="78" y="34" width="164" height="114" rx="22" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            <rect x="96" y="48" width="128" height="44" rx="10" fill="#334155" />
            {/* Taillights */}
            <rect x="84" y="102" width="24" height="16" rx="4" fill="#dc2626" />
            <rect x="212" y="102" width="24" height="16" rx="4" fill="#dc2626" />
            {/* White round 80 sticker */}
            <g transform="translate(160 112)">
              <circle r="28" fill="#ffffff" stroke="#dc2626" strokeWidth="4" />
              <text y="10" textAnchor="middle" fill="#0f172a" fontSize="28" fontWeight="800">{revealed ? '80' : '?'}</text>
            </g>
            <text x="160" y="24" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">{revealed ? 'فترة التربّص — سنتان' : 'فترة التربّص'}</text>
          </svg>
        );

      case 'scene_lights_dashboard':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="أضواء السيارة">
            <rect width="320" height="176" fill="#090d16" />
            {/* Position green */}
            <g transform="translate(64 88)">
              <circle r="36" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
              <circle cx="0" cy="-2" r="9" fill="none" stroke="#22c55e" strokeWidth="3" />
              <path d="M-12,-2 L-22,-8 M-12,2 L-22,8 M12,-2 L22,-8 M12,2 L22,8" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
              {revealed && <text y="56" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="700">الوضع 150م</text>}
            </g>
            {/* Dipped beam green */}
            <g transform="translate(160 88)">
              <circle r="36" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
              <path d="M4,-14 A14,14 0 0 1 4,14 Z" fill="#22c55e" />
              <path d="M-2,-8 L-20,-2 M-2,0 L-20,6 M-2,8 L-20,14" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
              {revealed && <text y="56" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="700">المقاطعة 30م</text>}
            </g>
            {/* High beam blue */}
            <g transform="translate(256 88)">
              <circle r="36" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
              <path d="M4,-14 A14,14 0 0 1 4,14 Z" fill="#3b82f6" />
              <path d="M-2,-8 L-22,-8 M-2,0 L-22,0 M-2,8 L-22,8" stroke="#3b82f6" strokeWidth="3.5" strokeLinecap="round" />
              {revealed && <text y="56" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="700">الطريق 100م</text>}
            </g>
          </svg>
        );

      case 'scene_breakdown_triangle':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="مثلث العطب">
            <rect width="320" height="176" fill="#0f172a" />
            <rect x="0" y="96" width="320" height="80" fill="#334155" />
            <line x1="0" y1="104" x2="320" y2="104" stroke="#f8fafc" strokeWidth="3" strokeDasharray="12 10" />
            {/* Broken car on right */}
            <CarTopDown x={242} y={136} rotate={90} color="#475569" blinkHazard />
            {/* Warning triangle */}
            <g transform="translate(72 132)">
              <polygon points="0,-24 22,14 -22,14" fill="none" stroke="#ef4444" strokeWidth="6" strokeLinejoin="round" />
            </g>
            {/* Distance indicator */}
            <line x1="94" y1="158" x2="210" y2="158" stroke="#fde047" strokeWidth="2.5" strokeDasharray="4 3" />
            <text x="152" y="54" textAnchor="middle" fill="#fde68a" fontSize="14" fontWeight="700">
              مثلث العطب خلف السيارة
            </text>
            <text x="152" y="76" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="600">{revealed ? '30 م (طريق عادية) / 100 م (طريق سيارة)' : '?'}</text>
          </svg>
        );

      case 'scene_police_officer':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="عون المرور">
            <rect width="320" height="176" fill="#0f172a" />
            {/* Officer icon */}
            <g transform="translate(115 92)">
              <circle cx="0" cy="-34" r="16" fill="#fed7aa" />
              <path d="M-20,-42 L20,-42 L14,-54 L-14,-54 Z" fill="#1d4ed8" />
              <rect x="-20" y="-16" width="40" height="58" rx="10" fill="#1e40af" />
              <line x1="-20" y1="4" x2="-48" y2="-16" stroke="#1e40af" strokeWidth="10" strokeLinecap="round" />
              <line x1="20" y1="4" x2="52" y2="-4" stroke="#1e40af" strokeWidth="10" strokeLinecap="round" />
              <circle cx="56" cy="-5" r="7" fill="#ef4444" stroke="#fff" strokeWidth="2" />
            </g>
            {/* Faded traffic light */}
            <g transform="translate(238 88)" opacity="0.45">
              <rect x="-20" y="-44" width="40" height="88" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
              <circle cx="0" cy="-24" r="9" fill="#475569" />
              <circle cx="0" cy="0" r="9" fill="#475569" />
              <circle cx="0" cy="24" r="9" fill="#22c55e" />
            </g>
            {revealed && <text x="160" y="24" textAnchor="middle" fill="#93c5fd" fontSize="13" fontWeight="700">إشارة عون المرور أعلى من الضوء</text>}
          </svg>
        );

      case 'scene_alcohol_ban':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="منع الكحول أثناء السياقة">
            <rect width="320" height="176" fill="#0f172a" />
            <g transform="translate(160 88)">
              <circle r="54" fill="#1e293b" stroke="#dc2626" strokeWidth="10" />
              {/* Bottle/glass silhouette */}
              <path d="M-12,-28 L12,-28 L14,-8 Q14,8 3,12 L3,28 L14,28 L14,34 L-14,34 L-14,28 L-3,28 L-3,12 Q-14,8 -14,-8 Z" fill="#f8fafc" />
              <line x1="-38" y1="-38" x2="38" y2="38" stroke="#dc2626" strokeWidth="10" strokeLinecap="round" />
            </g>
            {revealed && <text x="48" y="92" textAnchor="middle" fill="#fca5a5" fontSize="15" fontWeight="800">0.3 g/l</text>}
            {revealed && <text x="272" y="92" textAnchor="middle" fill="#fda4af" fontSize="15" fontWeight="800">0.0 g/l</text>}
          </svg>
        );

      case 'scene_points_license':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="رخصة السياقة بالنقاط">
            <rect width="320" height="176" fill="#0f172a" />
            <g transform="translate(160 88)">
              <rect x="-104" y="-56" width="208" height="112" rx="14" fill="#fce7f3" stroke="#ec4899" strokeWidth="3" />
              <rect x="-90" y="-42" width="180" height="22" rx="5" fill="#be185d" />
              <text x="0" y="-27" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                الجمهورية التونسية — رخصة السياقة
              </text>
              <rect x="-86" y="-8" width="52" height="52" rx="8" fill="#fbcfe8" stroke="#9d174d" strokeWidth="2" />
              <circle cx="-60" cy="10" r="10" fill="#9d174d" opacity="0.65" />
              <path d="M-76,38 Q-60,22 -44,38" fill="#9d174d" opacity="0.65" />
              <text x="26" y="16" textAnchor="middle" fill="#831843" fontSize="34" fontWeight="800">{revealed ? '25' : '?'}</text>
              <text x="26" y="38" textAnchor="middle" fill="#9d174d" fontSize="12" fontWeight="700">نقطة (رصيد)</text>
            </g>
          </svg>
        );

      case 'scene_tire_tread':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="عمق نقوش الإطارات">
            <rect width="320" height="176" fill="#0f172a" />
            {/* Tire tread cross-section */}
            <g transform="translate(160 112)">
              <rect x="-112" y="14" width="224" height="32" rx="4" fill="#334155" />
              {[-92, -48, -4, 40, 84].map((x) => (
                <rect key={x} x={x} y="-26" width="24" height="40" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
              ))}
              {/* Measurement bracket */}
              <line x1="-22" y1="-26" x2="-22" y2="14" stroke="#34d399" strokeWidth="3.5" />
              <line x1="-30" y1="-26" x2="-14" y2="-26" stroke="#34d399" strokeWidth="3" />
              <line x1="-30" y1="14" x2="-14" y2="14" stroke="#34d399" strokeWidth="3" />
            </g>
            <text x="160" y="42" textAnchor="middle" fill="#6ee7b7" fontSize="22" fontWeight="800">{revealed ? '1.6 مم' : '?'}</text>
            <text x="160" y="64" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
              الحد الأدنى لعمق نقوش الإطار
            </text>
          </svg>
        );

      case 'scene_first_aid_pas':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="خطوات النجدة">
            <rect width="320" height="176" fill="#0f172a" />
            <g transform="translate(62 86)">
              <rect x="-42" y="-42" width="84" height="84" rx="16" fill="#0284c7" opacity="0.25" stroke="#38bdf8" strokeWidth="2.5" />
              <text y="-2" textAnchor="middle" fill="#7dd3fc" fontSize="18" fontWeight="800">1</text>
              <text y="20" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700">{revealed ? 'حماية' : '?'}</text>
            </g>
            <g transform="translate(160 86)">
              <rect x="-42" y="-42" width="84" height="84" rx="16" fill="#d97706" opacity="0.25" stroke="#fbbf24" strokeWidth="2.5" />
              <text y="-2" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="800">2</text>
              <text y="20" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700">{revealed ? 'إعلام' : '?'}</text>
            </g>
            <g transform="translate(258 86)">
              <rect x="-42" y="-42" width="84" height="84" rx="16" fill="#dc2626" opacity="0.25" stroke="#f87171" strokeWidth="2.5" />
              <text y="-2" textAnchor="middle" fill="#fca5a5" fontSize="18" fontWeight="800">3</text>
              <text y="20" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700">{revealed ? 'إسعاف' : '?'}</text>
            </g>
            {revealed && <text x="160" y="156" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="700">190 SAMU • 197 شرطة • 198 حماية • 193 حرس</text>}
          </svg>
        );

      case 'scene_safety_distance':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="مسافة الأمان">
            <rect width="320" height="176" fill="#1e293b" />
            <rect x="0" y="54" width="320" height="72" fill="#334155" />
            <line x1="0" y1="90" x2="320" y2="90" stroke="#94a3b8" strokeWidth="2" strokeDasharray="12 10" />
            <CarTopDown x={68} y={90} rotate={90} color="#2563eb" />
            <CarTopDown x={252} y={90} rotate={90} color="#eab308" />
            {/* Distance bracket */}
            <line x1="96" y1="90" x2="224" y2="90" stroke="#34d399" strokeWidth="4" />
            <polygon points="96,90 110,83 110,97" fill="#34d399" />
            <polygon points="224,90 210,83 210,97" fill="#34d399" />
            <rect x="122" y="34" width="76" height="28" rx="8" fill="#065f46" stroke="#34d399" strokeWidth="1.5" />
            <text x="160" y="53" textAnchor="middle" fill="#d1fae5" fontSize="13" fontWeight="800">{revealed ? '2 ثوانٍ' : '?'}</text>
            {revealed && <text x="160" y="150" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">مسافة الأمان ≈ (السرعة ÷ 10) × 6 م</text>}
          </svg>
        );

      // ================== NEW ATTT V2 VISUALS (12) ==================
      case 'scene_tunnel_lights':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="نفق">
            <rect width="320" height="176" fill="#0f172a" />
            {/* Tunnel arch */}
            <path d="M52,176 L52,86 A108,82 0 0 1 268,86 L268,176 Z" fill="#1e293b" stroke="#64748b" strokeWidth="6" />
            <path d="M84,176 L84,96 A76,58 0 0 1 236,96 L236,176 Z" fill="#020617" />
            {/* Ceiling lamps */}
            <rect x="130" y="48" width="60" height="5" rx="2" fill="#fef08a" opacity="0.8" />
            <rect x="142" y="64" width="36" height="4" rx="2" fill="#fef08a" opacity="0.55" />
            {/* Road */}
            <polygon points="84,176 236,176 196,118 124,118" fill="#334155" />
            <line x1="160" y1="118" x2="160" y2="176" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="7 6" />
            {/* Car headlights cone */}
            <polygon points="140,148 118,118 158,118" fill="#fef08a" opacity="0.25" />
            <polygon points="180,148 162,118 202,118" fill="#fef08a" opacity="0.25" />
            <rect x="136" y="138" width="48" height="26" rx="8" fill="#2563eb" />
            <circle cx="144" cy="146" r="4" fill="#fef08a" />
            <circle cx="176" cy="146" r="4" fill="#fef08a" />
            {/* Dipped beam blue badge */}
            {revealed && (
              <g transform="translate(274 38)">
                <circle r="22" fill="#16a34a" stroke="#f8fafc" strokeWidth="2.5" />
                <path d="M3,-8 A9,9 0 0 1 3,8 Z" fill="#fff" />
                <path d="M-2,-5 L-12,-1 M-2,0 L-12,4 M-2,5 L-12,9" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            )}
            <text x="58" y="34" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="800">نفق</text>
          </svg>
        );

      case 'scene_tram_crossing':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="المترو الخفيف">
            <rect width="320" height="176" fill="#1e293b" />
            {/* Tram rails */}
            <rect x="0" y="64" width="320" height="48" fill="#475569" />
            <line x1="0" y1="76" x2="320" y2="76" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="0" y1="100" x2="320" y2="100" stroke="#cbd5e1" strokeWidth="3" />
            {/* Crossroad asphalt */}
            <rect x="128" y="0" width="64" height="176" fill="#334155" opacity="0.65" />
            {/* Green/white Tunisian light rail tram */}
            <g transform="translate(115 88)">
              <rect x="-82" y="-18" width="164" height="36" rx="8" fill="#f8fafc" stroke="#16a34a" strokeWidth="3" />
              <rect x="-82" y="2" width="164" height="9" fill="#16a34a" />
              <rect x="-68" y="-12" width="22" height="11" rx="2" fill="#0f172a" opacity="0.7" />
              <rect x="-36" y="-12" width="22" height="11" rx="2" fill="#0f172a" opacity="0.7" />
              <rect x="-4" y="-12" width="22" height="11" rx="2" fill="#0f172a" opacity="0.7" />
              <rect x="28" y="-12" width="22" height="11" rx="2" fill="#0f172a" opacity="0.7" />
              <rect x="60" y="-13" width="18" height="14" rx="2" fill="#38bdf8" opacity="0.8" />
            </g>
            {/* Waiting car */}
            <CarTopDown x={160} y={146} color="#2563eb" label="أنت" />
            {revealed && <text x="160" y="26" textAnchor="middle" fill="#86efac" fontSize="14" fontWeight="800">الأولوية المطلقة للمترو الخفيف</text>}
          </svg>
        );

      case 'scene_railway_barrier':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="تقاطع سكة حديدية">
            <rect width="320" height="176" fill="#0f172a" />
            <rect x="0" y="108" width="320" height="68" fill="#334155" />
            {/* Tracks */}
            {[20, 60, 100, 140, 180, 220, 260, 300].map((tx) => (
              <rect key={tx} x={tx} y="100" width="10" height="24" fill="#78350f" />
            ))}
            <line x1="0" y1="104" x2="320" y2="104" stroke="#e2e8f0" strokeWidth="4" />
            <line x1="0" y1="120" x2="320" y2="120" stroke="#e2e8f0" strokeWidth="4" />
            {label !== 'uncontrolled' && (
              <>
                {/* Red/white barrier */}
                <rect x="44" y="84" width="12" height="60" fill="#64748b" />
                <rect x="52" y="82" width="196" height="12" rx="3" fill="#f8fafc" />
                {[62, 106, 150, 194, 232].map((bx) => (
                  <rect key={bx} x={bx} y="82" width="22" height="12" fill="#dc2626" />
                ))}
              </>
            )}
            {/* Saint Andrew's Cross + Flashing red */}
            <g transform="translate(262 56)">
              <line x1="-22" y1="-22" x2="22" y2="22" stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />
              <line x1="22" y1="-22" x2="-22" y2="22" stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />
              <line x1="-22" y1="-22" x2="22" y2="22" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
              <line x1="22" y1="-22" x2="-22" y2="22" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
            </g>
            {label !== 'uncontrolled' && (
              <>
                <circle cx="110" cy="48" r="14" fill="#dc2626">
                  <animate attributeName="opacity" values="1;0.2;1" dur="0.7s" repeatCount="indefinite" />
                </circle>
                {revealed && <text x="160" y="156" textAnchor="middle" fill="#fca5a5" fontSize="13" fontWeight="700">ممنوع اجتياز الحاجز أو الضوء الأحمر</text>}
              </>
            )}
          </svg>
        );

      case 'scene_dual_mixed_line':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="خط مزدوج متواصل ومتقطع">
            <rect width="320" height="176" fill="#1e293b" />
            <rect x="0" y="34" width="320" height="108" fill="#334155" />
            <path d="M0 82H320" stroke="#f8fafc" strokeWidth="4" strokeDasharray={label === 'near-dashed' ? undefined : '16 12'} />
            <path d="M0 94H320" stroke="#f8fafc" strokeWidth="4" strokeDasharray={label === 'near-dashed' ? '16 12' : undefined} />
            <CarTopDown x={92} y={118} rotate={90} color="#2563eb" label="أنت" />
            <CarTopDown x={228} y={58} rotate={-90} color="#f59e0b" />
            <text x="160" y="24" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="700">
              خط مزدوج
            </text>
            {revealed && <text x="160" y="160" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">العبور مسموح فقط من جهة الخط المتقطع</text>}
          </svg>
        );

      case 'scene_curb_yellow_lines':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="خطوط صفراء على الرصيف">
            <rect width="320" height="176" fill="#0f172a" />
            {/* Top: dashed yellow */}
            <g transform="translate(0 18)">
              <rect x="24" y="8" width="272" height="52" rx="10" fill="#1e293b" stroke="#334155" />
              <line x1="40" y1="54" x2="280" y2="54" stroke="#facc15" strokeWidth="8" strokeDasharray="24 14" />
              <text x="160" y="34" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="800">{revealed ? 'خط أصفر متقطع: ممنوع الوقوف (فقط)' : 'خط أصفر متقطع'}</text>
            </g>
            {/* Bottom: solid yellow */}
            <g transform="translate(0 94)">
              <rect x="24" y="8" width="272" height="52" rx="10" fill="#1e293b" stroke="#334155" />
              <line x1="40" y1="54" x2="280" y2="54" stroke="#facc15" strokeWidth="8" />
              <text x="160" y="34" textAnchor="middle" fill="#fca5a5" fontSize="13" fontWeight="800">{revealed ? 'خط أصفر متواصل: ممنوع الوقوف والتوقف' : 'خط أصفر متواصل'}</text>
            </g>
          </svg>
        );

      case 'sign_parking_alternating':
        return (
          <SignBackdrop revealed={revealed} captionAr="الوقوف بالتناوب 1-15 و 16-31">
            <g transform="translate(106 76)">
              <circle r="40" fill="#2563eb" stroke="#dc2626" strokeWidth="9" />
              <line x1="-26" y1="-26" x2="26" y2="26" stroke="#dc2626" strokeWidth="8" />
              <text y="6" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">1–15</text>
            </g>
            <g transform="translate(214 76)">
              <circle r="40" fill="#2563eb" stroke="#dc2626" strokeWidth="9" />
              <line x1="-26" y1="-26" x2="26" y2="26" stroke="#dc2626" strokeWidth="8" />
              <text y="6" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">16–31</text>
            </g>
            {revealed && <text x="160" y="160" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="700">الوقوف بالتناوب نصف الشهري</text>}
          </SignBackdrop>
        );

      case 'scene_load_overhang':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="بروز الحمولة من الخلف">
            <rect width="320" height="176" fill="#0f172a" />
            <rect x="0" y="128" width="320" height="48" fill="#334155" />
            {/* Car side silhouette */}
            <g transform="translate(150 94)">
              <rect x="-20" y="-4" width="128" height="32" rx="8" fill="#2563eb" />
              <path d="M2,-4 L22,-26 L74,-26 L94,-4 Z" fill="#1d4ed8" />
              <circle cx="8" cy="30" r="13" fill="#0f172a" stroke="#94a3b8" strokeWidth="3.5" />
              <circle cx="82" cy="30" r="13" fill="#0f172a" stroke="#94a3b8" strokeWidth="3.5" />
              {/* Long load protruding rear (left) */}
              <rect x="-112" y="-34" width="184" height="9" rx="2" fill="#d97706" stroke="#fef3c7" strokeWidth="1.5" />
              {/* Red flag marker at rear end */}
              {revealed && <rect x="-118" y="-38" width="12" height="22" rx="2" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />}
              {/* Dimension arrow */}
              <line x1="-112" y1="16" x2="-22" y2="16" stroke="#fde047" strokeWidth="2.5" strokeDasharray="4 3" />
            </g>
            {revealed && <text x="160" y="30" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="800">البروز الخلفي: أقصى 3 م (أكثر من 1 م = علامة حمراء)</text>}
            {revealed && <text x="160" y="156" textAnchor="middle" fill="#fca5a5" fontSize="12" fontWeight="700">البروز من الأمام ممنوع تماماً (0 م)</text>}
          </svg>
        );

      case 'scene_visite_technique':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="الفحص الفني الدوري">
            <rect width="320" height="176" fill="#0f172a" />
            <text x="160" y="32" textAnchor="middle" fill="#6ee7b7" fontSize="15" fontWeight="800">
              الفحص الفني الدوري (سيارة خاصة)
            </text>
            {/* 3 timeline cards */}
            <g transform="translate(56 96)">
              <rect x="-42" y="-44" width="84" height="88" rx="14" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
              <text y="-8" textAnchor="middle" fill="#7dd3fc" fontSize="22" fontWeight="800">{revealed ? '4' : '?'}</text>
              {revealed && <text y="12" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">سنوات</text>}
              <text y="30" textAnchor="middle" fill="#94a3b8" fontSize="10">أول فحص</text>
            </g>
            <path d="M102,96 L114,96" stroke="#64748b" strokeWidth="3" />
            <g transform="translate(160 96)">
              <rect x="-42" y="-44" width="84" height="88" rx="14" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.5" />
              <text y="-8" textAnchor="middle" fill="#fde047" fontSize="22" fontWeight="800">{revealed ? '2' : '?'}</text>
              {revealed && <text y="12" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">سنتان</text>}
              <text y="30" textAnchor="middle" fill="#94a3b8" fontSize="10">من 4 إلى 10</text>
            </g>
            <path d="M206,96 L218,96" stroke="#64748b" strokeWidth="3" />
            <g transform="translate(264 96)">
              <rect x="-42" y="-44" width="84" height="88" rx="14" fill="#1e293b" stroke="#f87171" strokeWidth="2.5" />
              <text y="-8" textAnchor="middle" fill="#fca5a5" fontSize="22" fontWeight="800">{revealed ? '1' : '?'}</text>
              {revealed && <text y="12" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">سنة</text>}
              <text y="30" textAnchor="middle" fill="#94a3b8" fontSize="10">بعد 10 سنوات</text>
            </g>
          </svg>
        );

      case 'scene_constat_amiable':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="المعاينة الودية">
            <rect width="320" height="176" fill="#0f172a" />
            {/* Document card */}
            <g transform="translate(160 88)">
              <rect x="-112" y="-56" width="224" height="112" rx="14" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
              <rect x="-98" y="-42" width="196" height="24" rx="6" fill="#0284c7" />
              <text y="-26" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">
                المعاينة الودية — Constat amiable
              </text>
              {revealed && <text y="2" textAnchor="middle" fill="#bae6fd" fontSize="13" fontWeight="700">أضرار مادية فقط (بدون جرحى)</text>}
              {revealed
                ? <rect x="-76" y="18" width="152" height="24" rx="6" fill="#065f46" />
                : <path d="M-86 0H86 M-86 14H86 M-86 28H16" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />}
              {revealed && <text y="34" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="800">الأجل: 5 أيام عمل للتأمين</text>}
            </g>
          </svg>
        );

      case 'scene_eco_driving':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="السياقة الاقتصادية">
            <rect width="320" height="176" fill="#061b14" />
            {/* RPM arc */}
            <g transform="translate(160 116)">
              <path d="M-76,0 A76,76 0 0 1 76,0" fill="none" stroke="#1e293b" strokeWidth="18" strokeLinecap="round" />
              <path d="M-76,0 A76,76 0 0 1 -10,-75" fill="none" stroke="#10b981" strokeWidth="18" strokeLinecap="round" />
              <path d="M-4,-76 A76,76 0 0 1 76,0" fill="none" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" opacity="0.55" />
              {/* Needle */}
              <line x1="0" y1="0" x2="-36" y2="-56" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" />
              <circle r="9" fill="#f8fafc" />
              {revealed && <text y="28" textAnchor="middle" fill="#6ee7b7" fontSize="15" fontWeight="800">≈ 2000 tr/min — اقتصاد في الوقود</text>}
            </g>
            <text x="160" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontWeight="700">
              السياقة الاقتصادية وحماية البيئة
            </text>
          </svg>
        );

      case 'scene_hazmat_adr':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="لوحة برتقالية">
            <rect width="320" height="176" fill="#0f172a" />
            {!label || label === 'water' ? (
              <g transform="translate(160 80)">
                <rect x="-72" y="-50" width="144" height="100" rx="6" fill="#f97316" stroke="#020617" strokeWidth="5" />
                <path d="M-72 0H72" stroke="#020617" strokeWidth="5" />
                <text y="-14" textAnchor="middle" fontSize="30" fontWeight="900">{label === 'water' ? 'X423' : '33'}</text>
                <text y="35" textAnchor="middle" fontSize="28" fontWeight="900">{label === 'water' ? '????' : '1203'}</text>
              </g>
            ) : (
              <g transform="translate(160 80)">
                <path d="M0 -65L65 0L0 65L-65 0Z" stroke="#f8fafc" strokeWidth="3"
                  fill={label === 'explosive' ? '#fb923c' : label === 'flame' ? '#dc2626' : '#fff'} />
                {label === 'toxic' ? (
                  <>
                    <path d="M-18 8L18 28M18 8L-18 28" stroke="#020617" strokeWidth="6" strokeLinecap="round" />
                    <circle cy="-16" r="18" />
                    <rect x="-10" y="-8" width="20" height="14" />
                    <path d="M-12 -15H-4M4 -15H12" stroke="white" strokeWidth="7" />
                  </>
                ) : label === 'corrosive' ? (
                  <>
                    <path d="M-63 0H63L0 63Z" />
                    <path d="M-31 -21L-10 -12M6 -23L26 -14" stroke="black" strokeWidth="7" />
                    <path d="M-10 -8V5M26 -10V2" stroke="#475569" strokeWidth="3" strokeDasharray="4 3" />
                    <path d="M-39 11H-6M5 9H18L24 14H36" stroke="white" strokeWidth="7" />
                  </>
                ) : label === 'radiation' ? (
                  <>
                    <path d="M-64 0L0 -64L64 0Z" fill="#facc15" />
                    <g transform="translate(0 -12)">
                      <circle r="5" />
                      {[0, 120, 240].map(angle => <path key={angle} d="M-14 24L-4 7H4L14 24A28 28 0 0 1 -14 24"
                        transform={`rotate(${angle})`} />)}
                    </g>
                  </>
                ) : label === 'explosive' ? (
                  <>
                    <path d="M-24 -26L-6 -13L-1 -39L7 -14L26 -22L15 -6L41 1L12 8L22 21L0 13L-22 21L-11 6L-38 3L-13 -4Z" />
                    <circle cy="15" r="12" />
                  </>
                ) : (
                  <>
                    <path d="M0 -41Q29 -12 12 9Q-5 23 -16 4Q-24 -9 -10 -24Q-6 -8 0 -41Z" fill="#fff" />
                    <text y="39" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">3</text>
                  </>
                )}
              </g>
            )}
            {revealed && (!label || label === 'water') && (
              <text x="160" y="162" textAnchor="middle" fill="#fdba74" fontSize="12" fontWeight="700">
                أعلى: رمز الخطر • أسفل: رقم المادة (الأمم المتحدة)
              </text>
            )}
          </svg>
        );

      case 'sign_direction_colors':
        return (
          <svg viewBox="0 0 320 176" className="w-full h-full block" role="img" aria-label="ألوان علامات الاتجاه">
            <rect width="320" height="176" fill="#0f172a" />
            <g transform="translate(160 28)">
              <rect x="-126" y="0" width="252" height="28" rx="6" fill="#15803d" stroke="#fff" strokeWidth="2" />
              <text x="0" y="19" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">{revealed ? 'أخضر: طرق رئيسية / مدن كبرى' : '?'}</text>
            </g>
            <g transform="translate(160 64)">
              <rect x="-126" y="0" width="252" height="28" rx="6" fill="#1d4ed8" stroke="#fff" strokeWidth="2" />
              <text x="0" y="19" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">{revealed ? 'أزرق: طريق سيارة (Autoroute)' : '?'}</text>
            </g>
            <g transform="translate(160 100)">
              <rect x="-126" y="0" width="252" height="28" rx="6" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
              <text x="0" y="19" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">{revealed ? 'أبيض: اتجاهات محلية / أحياء' : '?'}</text>
            </g>
            <g transform="translate(160 136)">
              <rect x="-126" y="0" width="252" height="28" rx="6" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
              <text x="0" y="19" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">{revealed ? 'أصفر: انحراف مؤقت / أشغال' : '?'}</text>
            </g>
          </svg>
        );
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900 shadow-lg aspect-[320/176] w-full ${className}`}
    >
      {renderVisual()}
    </div>
  );
};
