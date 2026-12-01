import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Share2,
  GraduationCap,
  Video,
  ShieldCheck,
  MapPin,
  Lock,
  Heart,
  CalendarCheck,
  CheckCircle2,
  Zap,
  Trophy,
} from 'lucide-react';
import { Listing } from '../lib/supabase';
import {
  CAMPUS_SAFE_ZONES,
  formatPriceKRW,
  formatRelativeTime,
} from '../types/market';
import {
  CampusSafeZoneMap,
  ItemArtwork,
  StudentAvatar,
} from '../components/ItemArtwork';

interface ProductDetailScreenProps {
  listing: Listing;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onBack: () => void;
  onBookMeeting: (listing: Listing, selectedZoneName: string) => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  listing,
  isLiked,
  onToggleLike,
  onBack,
  onBookMeeting,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedZoneId, setSelectedZoneId] = useState(() => {
    const matched = CAMPUS_SAFE_ZONES.find((z) =>
      listing.campus_zone.includes(z.shortName.split(' ')[0])
    );
    return matched?.id ?? CAMPUS_SAFE_ZONES[0].id;
  });
  const [expandedMap, setExpandedMap] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const totalSlides = 3;
  const activeZone =
    CAMPUS_SAFE_ZONES.find((z) => z.id === selectedZoneId) ?? CAMPUS_SAFE_ZONES[0];

  const estimatedOriginalPrice =
    listing.price_krw > 0 ? Math.round((listing.price_krw * 1.92) / 1000) * 1000 : 0;
  const discountRate =
    estimatedOriginalPrice > 0
      ? Math.round(((estimatedOriginalPrice - listing.price_krw) / estimatedOriginalPrice) * 100)
      : 0;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setShareToast(true);
    window.setTimeout(() => setShareToast(false), 2200);
  };

  const detailChips =
    listing.category.includes('서적')
      ? ['A+ 필기 포함', '밑줄 거의 없음', '스프링 제본']
      : listing.category.includes('기자재')
      ? ['정품 케이스 포함', '실습 A+ 인증', '정상 작동']
      : ['상태 최상', '직거래 우선', '에누리 협의 가능'];

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-[#F6F3FB]">
      {/* Top Header */}
      <header className="h-12 px-3 bg-white border-b border-[#EFEAF7] flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-10 h-10 rounded-full hover:bg-[#F3EEFC] flex items-center justify-center text-[#1B1726] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-[15px] font-bold text-[#1B1726] truncate px-2">
          Product Detail
        </h2>
        <button
          type="button"
          onClick={handleShare}
          aria-label="공유하기"
          className="w-10 h-10 rounded-full hover:bg-[#F3EEFC] flex items-center justify-center text-[#1B1726] cursor-pointer"
        >
          <Share2 className="w-[18px] h-[18px]" />
        </button>
      </header>

      {shareToast && (
        <div className="mx-4 mt-2 px-3 py-2 rounded-xl bg-[#4E309C] text-white text-xs font-semibold text-center shadow-md">
          학우 공유 링크가 클립보드에 복사되었습니다.
        </div>
      )}

      {/* Scrollable Detail Content */}
      <div className="flex-1 overflow-y-auto phone-scroll pb-24">
        {/* Image Slider */}
        <div className="relative w-full h-60 bg-[#EAE3F7] overflow-hidden">
          <ItemArtwork
            title={listing.title}
            category={listing.category}
            imageUrl={listing.image_url}
            slideIndex={slideIndex}
          />
          <button
            type="button"
            aria-label="이전 사진"
            onClick={() => setSlideIndex((s) => (s - 1 + totalSlides) % totalSlides)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-[#1B1726] flex items-center justify-center shadow-md cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="다음 사진"
            onClick={() => setSlideIndex((s) => (s + 1) % totalSlides)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-[#1B1726] flex items-center justify-center shadow-md cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-black/65 text-white text-[11px] font-bold tabular-nums">
            {slideIndex + 1} / {totalSlides}
          </span>
        </div>

        {/* Live Viewing / Urgency Banner */}
        <div className="mx-3 -mt-2 relative z-10 rounded-xl bg-[#FDECEB] border border-[#FAD2CE] px-3 py-2 flex items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-3 h-3 rounded-full bg-[#D9383A]/25 flex items-center justify-center shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#D9383A]" />
            </span>
            <p className="text-[11.5px] font-bold text-[#9C2323] truncate flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#D97706] fill-[#FDE598] shrink-0" />
              <span>
                현재 학우 4명이 실시간 확인 중 · {listing.urgency_badge || '단 1개 남음'}
              </span>
            </p>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-[#C83232] text-white text-[10px] font-extrabold shrink-0">
            인기
          </span>
        </div>

        {/* Main Item Card */}
        <div className="mx-3 mt-3 bg-white rounded-2xl p-4 border border-[#ECE6F5] shadow-xs">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B647D]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#4E309C] truncate">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{listing.campus_zone}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatRelativeTime(listing.created_at)}
            </span>
          </div>

          <h1 className="text-[17px] leading-snug font-extrabold text-[#1B1726] mt-2">
            {listing.title}
          </h1>

          {/* Tags */}
          <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
            {detailChips.map((chip, idx) => (
              <span
                key={chip}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                  idx === 0
                    ? 'bg-[#EEE8FA] text-[#4E309C]'
                    : 'bg-[#F4F2F8] text-[#5E5770]'
                }`}
              >
                {chip}
              </span>
            ))}
          </div>

          {/* Price */}
          <div className="mt-3.5 flex items-baseline gap-2 flex-wrap">
            <span className="text-[22px] font-extrabold text-[#1B1726] tabular-nums">
              {listing.price_krw === 0 ? (
                <span className="text-[#4E309C]">무료 나눔</span>
              ) : (
                `${formatPriceKRW(listing.price_krw)}원`
              )}
            </span>
            {listing.price_krw > 0 && (
              <span className="text-xs text-[#7D7590] tabular-nums">
                (정가{' '}
                <span className="line-through">
                  {estimatedOriginalPrice.toLocaleString('ko-KR')}원
                </span>
                에서{' '}
                <span className="font-bold text-[#4E309C]">{discountRate}% 할인</span>)
              </span>
            )}
          </div>
        </div>

        {/* Seller Info Card */}
        <div className="mx-3 mt-3 bg-white rounded-2xl p-4 border border-[#ECE6F5] shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <StudentAvatar name={listing.seller_name} size="md" verified />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-extrabold text-[#1B1726] truncate">
                    {listing.seller_name}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#EEE8FA] text-[#4E309C] text-[10px] font-bold whitespace-nowrap">
                    {listing.category}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B647D] mt-0.5">인하공전 인증 학우</p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[11px] text-[#6B647D]">
                매너학점{' '}
                <span className="text-sm font-extrabold text-[#4E309C] tabular-nums">
                  4.4
                </span>
                <span className="text-[10.5px]"> /4.5</span>
              </div>
              <div className="w-20 h-1.5 rounded-full bg-[#ECE6F5] mt-1 overflow-hidden ml-auto">
                <div className="h-full w-[94%] rounded-full bg-[#4E309C]" />
              </div>
            </div>
          </div>

          {/* 3 Mini Metric Cards */}
          <div className="grid grid-cols-3 gap-2 mt-3.5">
            <div className="rounded-xl bg-[#F8F6FC] p-2.5 text-center border border-[#EFEAF7]">
              <p className="text-[10px] text-[#7D7590]">캠퍼스 뱃지</p>
              <p className="text-[11.5px] font-bold text-[#1B1726] mt-1 flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-[#C28A00]" />
                <span>A+ 장학생</span>
              </p>
            </div>
            <div className="rounded-xl bg-[#F8F6FC] p-2.5 text-center border border-[#EFEAF7]">
              <p className="text-[10px] text-[#7D7590]">거래 후기</p>
              <p className="text-[11.5px] font-bold text-[#1B1726] mt-1 tabular-nums">
                28회 완료
              </p>
            </div>
            <div className="rounded-xl bg-[#F8F6FC] p-2.5 text-center border border-[#EFEAF7]">
              <p className="text-[10px] text-[#7D7590]">응답 속도</p>
              <p className="text-[11.5px] font-bold text-[#4E309C] mt-1">5분 이내</p>
            </div>
          </div>
        </div>

        {/* Campus Safe Zone Card */}
        <div className="mx-3 mt-3 bg-white rounded-2xl p-4 border border-[#ECE6F5] shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#1B1726]">
              <Video className="w-4 h-4 text-[#4E309C]" />
              <span>캠퍼스 세이프존 직거래 구역</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EEE8FA] text-[#4E309C] text-[10.5px] font-bold inline-flex items-center gap-1 shrink-0">
              <ShieldCheck className="w-3 h-3" />
              안심보증
            </span>
          </div>
          <p className="text-[11.5px] text-[#6B647D] mt-1">
            CCTV 감시 및 교내 유동인구가 확보된 안심 장소
          </p>

          {/* Selectable Safe Zone Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar my-3">
            {CAMPUS_SAFE_ZONES.slice(0, 3).map((zone) => {
              const isSelected = zone.id === selectedZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-xl text-[11.5px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#4E309C] text-white shadow-xs'
                      : 'bg-[#F5F2FB] text-[#463E5B] hover:bg-[#EAE3F7]'
                  }`}
                >
                  {isSelected ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-[#D9383A] shrink-0" />
                  )}
                  <span>{zone.name}</span>
                </button>
              );
            })}
          </div>

          {/* Map Preview */}
          <CampusSafeZoneMap
            selectedZoneId={selectedZoneId}
            onSelectZone={(z) => {
              setSelectedZoneId(z.id);
              setExpandedMap((prev) => !prev);
            }}
            compact={!expandedMap}
          />

          {/* Escrow Safety Box */}
          <div className="mt-3 rounded-xl bg-[#F6F3FC] border border-[#EAE2F8] p-3 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#4E309C] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-extrabold text-[#1B1726]">
                안심 에스크로 결제 예약
              </p>
              <p className="text-[11px] leading-relaxed text-[#5E5770] mt-0.5">
                현장에서 실물 상태 확인 후 [구매확정] 시 판매자에게 송금됩니다. 수수료 0원!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#ECE6F5] px-4 py-3 flex items-center gap-3 z-20">
        <button
          type="button"
          onClick={() => onToggleLike(String(listing.id))}
          className="min-w-[48px] min-h-[44px] px-2 flex flex-col items-center justify-center rounded-xl hover:bg-[#F6F3FB] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-5 h-5 ${
              isLiked ? 'fill-[#D9383A] text-[#D9383A]' : 'text-[#3E3554]'
            }`}
          />
          <span className="text-[10.5px] font-bold text-[#5E5770] tabular-nums mt-0.5">
            {isLiked ? 25 : 24}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onBookMeeting(listing, activeZone.name)}
          className="flex-1 min-h-[46px] rounded-xl bg-[#4E309C] hover:bg-[#412685] active:scale-[0.99] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-md shadow-[#4E309C]/20 transition-all cursor-pointer"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>공강 시간에 캠퍼스 직거래 예약하기</span>
        </button>
      </div>
    </div>
  );
};
