import React, { useState } from 'react';
import { BookOpen, Cpu, Compass, Home, ShieldCheck } from 'lucide-react';
import { CAMPUS_SAFE_ZONES, SafeZone } from '../types/market';

interface ItemArtworkProps {
  title: string;
  category: string;
  imageUrl?: string | null;
  className?: string;
  slideIndex?: number;
}

function getArtworkKind(title: string, category: string) {
  const lower = `${title} ${category}`.toLowerCase();
  if (lower.includes('자바') || lower.includes('java')) return 'java-book';
  if (lower.includes('c언어') || lower.includes('콘서트') || lower.includes('서적') || lower.includes('도면집') || lower.includes('교재')) {
    return 'c-book';
  }
  if (lower.includes('캘리퍼스') || lower.includes('항공') || lower.includes('공구')) return 'caliper';
  if (lower.includes('야구잠바') || lower.includes('과잠') || lower.includes('실습복')) return 'jacket';
  if (lower.includes('제도판') || lower.includes('t자') || lower.includes('건축')) return 'drafting';
  if (lower.includes('노트북') || lower.includes('아이패드') || lower.includes('전자') || lower.includes('마우스')) return 'electronics';
  if (category.includes('서적')) return 'c-book';
  if (category.includes('기자재')) return 'caliper';
  if (category.includes('전자')) return 'electronics';
  return 'lifestyle';
}

export const ItemArtwork: React.FC<ItemArtworkProps> = ({
  title,
  category,
  imageUrl,
  className = '',
  slideIndex = 0,
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError && slideIndex === 0) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const kind = getArtworkKind(title, category);

  if (kind === 'java-book') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#F3E9D8] via-[#E8DAC2] to-[#D4C09E] flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="url(#deskGrad)" />
          <defs>
            <linearGradient id="deskGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E6D2B5" />
              <stop offset="100%" stopColor="#C4A47C" />
            </linearGradient>
          </defs>
          {/* Coffee cup */}
          <circle cx="34" cy="40" r="20" fill="#B89B76" opacity="0.5" />
          <circle cx="34" cy="38" r="16" fill="#F8F5F0" />
          <circle cx="34" cy="38" r="12" fill="#5A3E28" />
          {/* Back textbook */}
          <g transform="translate(115, 22) rotate(12)">
            <rect width="84" height="58" rx="4" fill="#3B2E7E" />
            <rect x="6" y="8" width="48" height="8" rx="2" fill="#FDE598" />
            <rect x="6" y="21" width="60" height="5" rx="1.5" fill="#C4B5FD" opacity="0.7" />
          </g>
          {/* Open textbook */}
          <g transform="translate(26, 46) rotate(-6)">
            <rect x="0" y="0" width="170" height="114" rx="5" fill="#2A245E" />
            <rect x="6" y="4" width="78" height="106" rx="2" fill="#FFFDF8" />
            <rect x="86" y="4" width="78" height="106" rx="2" fill="#F9F6EE" />
            <line x1="85" y1="4" x2="85" y2="110" stroke="#DDD6C7" strokeWidth="2" />
            {/* Text lines & highlights */}
            <rect x="16" y="18" width="52" height="5" rx="2" fill="#334155" opacity="0.75" />
            <rect x="16" y="30" width="58" height="4" rx="2" fill="#94A3B8" opacity="0.6" />
            <rect x="16" y="39" width="50" height="7" rx="2" fill="#FEF08A" />
            <rect x="16" y="51" width="56" height="4" rx="2" fill="#94A3B8" opacity="0.6" />
            <rect x="16" y="61" width="44" height="7" rx="2" fill="#DDD6FE" />
            <rect x="96" y="18" width="56" height="4" rx="2" fill="#4E309C" opacity="0.8" />
            <rect x="96" y="28" width="58" height="36" rx="3" fill="#F1F5F9" stroke="#CBD5E1" />
            <text x="104" y="44" fontSize="8" fill="#4E309C" fontFamily="monospace" fontWeight="bold">
              {slideIndex === 1 ? 'A+ Notes' : 'public class'}
            </text>
            <text x="104" y="56" fontSize="7" fill="#64748B" fontFamily="monospace">
              {slideIndex === 2 ? 'Ch.1~12' : 'InhaTC'}
            </text>
          </g>
          {/* Highlighter */}
          <rect x="12" y="130" width="48" height="9" rx="3" transform="rotate(-30 12 130)" fill="#FACC15" />
        </svg>
      </div>
    );
  }

  if (kind === 'c-book') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#F3E9DD] to-[#DEC7AE] flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 180 180" className="w-full h-full">
          <rect width="180" height="180" fill="#E9D6C0" />
          <g transform="translate(46, 22) rotate(10)">
            <rect width="98" height="128" rx="6" fill="#2E4B78" />
            <rect x="0" y="0" width="12" height="128" rx="3" fill="#1E3458" />
            <rect x="20" y="18" width="66" height="42" rx="4" fill="#F8FAFC" />
            <text x="27" y="42" fontSize="18" fill="#1E3A8A" fontWeight="800" fontFamily="sans-serif">C</text>
            <rect x="44" y="28" width="34" height="5" rx="2" fill="#334155" />
            <rect x="44" y="37" width="28" height="4" rx="2" fill="#64748B" />
            <rect x="20" y="72" width="66" height="6" rx="2" fill="#93C5FD" opacity="0.8" />
            <rect x="20" y="84" width="48" height="5" rx="2" fill="#E2E8F0" opacity="0.7" />
          </g>
          <rect x="22" y="114" width="54" height="40" rx="3" transform="rotate(-10 22 114)" fill="#FFFFFF" stroke="#CBD5E1" />
          <line x1="28" y1="126" x2="64" y2="120" stroke="#94A3B8" strokeWidth="2" />
          <line x1="30" y1="136" x2="62" y2="131" stroke="#4E309C" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (kind === 'caliper') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#DCE5F2] to-[#B7C7DF] flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 180 180" className="w-full h-full">
          <rect width="180" height="180" fill="#D5DFEE" />
          {/* Case */}
          <rect x="16" y="40" width="148" height="102" rx="10" fill="#1E294B" />
          <rect x="24" y="48" width="132" height="86" rx="6" fill="#2A3963" />
          <text x="32" y="64" fontSize="8" fill="#94A3B8" fontWeight="700" fontFamily="sans-serif">INHA TECH PRECISION</text>
          {/* Steel Caliper */}
          <rect x="30" y="86" width="116" height="12" rx="2" fill="#E2E8F0" />
          <path d="M40 70 L52 70 L52 118 L42 118 L36 100 Z" fill="#CBD5E1" />
          <path d="M58 70 L70 70 L70 118 L60 118 L56 100 Z" fill="#94A3B8" />
          <rect x="58" y="80" width="38" height="24" rx="3" fill="#0F172A" />
          <rect x="64" y="85" width="26" height="12" rx="1.5" fill="#A7F3D0" />
          <text x="67" y="94" fontSize="8" fill="#065F46" fontFamily="monospace" fontWeight="bold">12.50</text>
        </svg>
      </div>
    );
  }

  if (kind === 'jacket') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#F3F1F7] to-[#E3DFEC] flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 180 180" className="w-full h-full">
          <rect width="180" height="180" fill="#EFEBF5" />
          {/* Hanger */}
          <path d="M90 16 C94 16 94 24 90 27 L124 44 L56 44 Z" fill="none" stroke="#9A7B56" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Cream Sleeves */}
          <path d="M56 44 L30 78 L42 134 L62 128 L64 72 Z" fill="#FAF8F5" stroke="#D6D3CD" />
          <path d="M124 44 L150 78 L138 134 L118 128 L116 72 Z" fill="#FAF8F5" stroke="#D6D3CD" />
          {/* Navy Body */}
          <path d="M58 44 L122 44 L120 144 L60 144 Z" fill="#1D2A4D" />
          {/* Collar & Hem */}
          <path d="M74 44 L90 54 L106 44" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="60" y="136" width="60" height="8" rx="2" fill="#15203B" />
          <line x1="90" y1="54" x2="90" y2="144" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 4" />
          {/* Inha Emblem */}
          <circle cx="106" cy="78" r="9" fill="#FFFFFF" />
          <circle cx="106" cy="78" r="6" fill="#4E309C" />
        </svg>
      </div>
    );
  }

  if (kind === 'drafting') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#EDE9F7] to-[#D9D2EE] flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 180 180" className="w-full h-full">
          <rect width="180" height="180" fill="#E8E3F4" />
          <rect x="26" y="34" width="128" height="96" rx="6" fill="#FFFFFF" stroke="#C4B5FD" strokeWidth="2" />
          <line x1="42" y1="56" x2="138" y2="56" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="42" y1="82" x2="138" y2="82" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="22" y="70" width="136" height="10" rx="2" fill="#4E309C" opacity="0.88" />
          <polygon points="78,108 122,108 78,66" fill="#FDE598" opacity="0.85" stroke="#B45309" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  const Icon =
    kind === 'electronics'
      ? Cpu
      : category.includes('서적')
      ? BookOpen
      : category.includes('기자재')
      ? Compass
      : Home;

  return (
    <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#EFEAF9] via-[#E5DDF5] to-[#D9CEF0] flex flex-col items-center justify-center p-3 text-[#4E309C] ${className}`}>
      <div className="w-11 h-11 rounded-2xl bg-white/85 shadow-sm flex items-center justify-center mb-1.5">
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-[10px] font-semibold text-center line-clamp-1 text-[#4E309C]/80">
        {category || '캠퍼스 물품'}
      </span>
    </div>
  );
};

export const StudentAvatar: React.FC<{
  name: string;
  size?: 'sm' | 'md' | 'lg';
  verified?: boolean;
}> = ({ name, size = 'md', verified = true }) => {
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';
  const badgeDims =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  const initial = name.trim().charAt(0) || '인';

  return (
    <div className={`relative shrink-0 ${dims}`}>
      <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#EDE7FA] via-[#D8CCF4] to-[#B79CED] flex items-center justify-center text-[#3D2282] font-bold shadow-xs border border-white">
        <span className={size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-xs' : 'text-sm'}>
          {initial}
        </span>
      </div>
      {verified && (
        <div
          className={`absolute -bottom-1 -right-1 ${badgeDims} rounded-full bg-[#4E309C] text-white flex items-center justify-center ring-2 ring-white`}
          title="인하공전 재학생 인증 완료"
        >
          <ShieldCheck className="w-2.5 h-2.5" />
        </div>
      )}
    </div>
  );
};

interface CampusSafeZoneMapProps {
  selectedZoneId: string;
  onSelectZone?: (zone: SafeZone) => void;
  compact?: boolean;
}

export const CampusSafeZoneMap: React.FC<CampusSafeZoneMapProps> = ({
  selectedZoneId,
  onSelectZone,
  compact = true,
}) => {
  const activeZone =
    CAMPUS_SAFE_ZONES.find((z) => z.id === selectedZoneId) ?? CAMPUS_SAFE_ZONES[0];

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#EAE3F7] via-[#DCD4EE] to-[#524B64] ${
        compact ? 'h-40' : 'h-60'
      }`}
    >
      {/* Campus Grid & Building Footprints */}
      <svg viewBox="0 0 320 180" className="w-full h-full opacity-55">
        <path d="M0 90 Q160 72 320 96" stroke="#FFFFFF" strokeWidth="6" fill="none" opacity="0.45" />
        <path d="M110 0 L132 180" stroke="#FFFFFF" strokeWidth="5" fill="none" opacity="0.4" />
        <path d="M210 10 L195 180" stroke="#FFFFFF" strokeWidth="4" fill="none" opacity="0.35" />
        <rect x="64" y="40" width="44" height="28" rx="4" fill="#FFFFFF" opacity="0.5" />
        <rect x="140" y="54" width="52" height="34" rx="4" fill="#FFFFFF" opacity="0.55" />
        <rect x="206" y="88" width="56" height="32" rx="4" fill="#FFFFFF" opacity="0.5" />
        <rect x="120" y="112" width="46" height="26" rx="4" fill="#FFFFFF" opacity="0.45" />
      </svg>

      {/* Interactive Zone Pins */}
      {!compact &&
        CAMPUS_SAFE_ZONES.map((zone) => {
          const isSelected = zone.id === activeZone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone?.(zone)}
              style={{ left: `${zone.coordX}%`, top: `${zone.coordY}%` }}
              className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer shadow-md ${
                isSelected
                  ? 'bg-[#4E309C] text-white scale-105 ring-2 ring-white z-10'
                  : 'bg-white/95 text-[#2E2644] hover:bg-white'
              }`}
            >
              {zone.shortName}
            </button>
          );
        })}

      {/* Central CCTV Marker (compact mode matching details.jpg) */}
      {compact && (
        <div className="absolute inset-0 flex items-center justify-center pb-5">
          <div className="relative">
            <div className="px-3.5 py-1.5 rounded-full bg-[#4E309C] text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CCTV 상시 녹화 구역</span>
            </div>
            <div className="w-3 h-3 bg-[#4E309C] rotate-45 mx-auto -mt-1.5" />
          </div>
        </div>
      )}

      {/* Bottom Scrim Overlay */}
      <div className="absolute bottom-0 inset-x-0 px-3.5 py-2.5 bg-gradient-to-t from-black/75 via-black/45 to-transparent flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-white text-xs font-medium truncate">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FDE598] shrink-0" />
          <span className="truncate">{activeZone.description}</span>
        </div>
        {compact && onSelectZone && (
          <button
            type="button"
            onClick={() => onSelectZone(activeZone)}
            className="shrink-0 px-2.5 py-1 rounded-lg bg-black/55 hover:bg-black/75 text-white text-[11px] font-semibold border border-white/20 transition-colors cursor-pointer"
          >
            상세 지도
          </button>
        )}
      </div>
    </div>
  );
};
