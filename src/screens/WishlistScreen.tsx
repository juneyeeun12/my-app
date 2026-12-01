import React from 'react';
import { Heart, MapPin, ArrowRight } from 'lucide-react';
import { Listing } from '../lib/supabase';
import { formatPriceKRW, formatRelativeTime } from '../types/market';
import { ItemArtwork } from '../components/ItemArtwork';

interface WishlistScreenProps {
  listings: Listing[];
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  onBrowseHome: () => void;
}

export const WishlistScreen: React.FC<WishlistScreenProps> = ({
  listings,
  likedIds,
  onToggleLike,
  onSelectListing,
  onBrowseHome,
}) => {
  const likedListings = listings.filter((item) => likedIds.has(String(item.id)));

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F6F3FB]">
      <header className="bg-white px-4 py-3 border-b border-[#EFEAF7] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[19px] font-extrabold text-[#4E309C] tracking-tight">
            관심목록
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#EEE8FA] text-[#4E309C] text-[11px] font-bold tabular-nums">
            {likedListings.length}건
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3.5 pb-6">
        {likedListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 border border-[#ECE6F5] text-center mt-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F4EFFB] text-[#4E309C] flex items-center justify-center mx-auto mb-3">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-extrabold text-[#1B1726]">
              찜한 캠퍼스 매물이 아직 없어요
            </h3>
            <p className="text-xs text-[#6B647D] mt-1 mb-4">
              마음에 드는 전공서적이나 실습 기자재에 하트를 눌러 모아보세요.
            </p>
            <button
              type="button"
              onClick={onBrowseHome}
              className="px-4 py-2.5 rounded-xl bg-[#4E309C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>인하공전 매물 둘러보기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {likedListings.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="bg-white rounded-2xl p-3 border border-[#ECE6F5] shadow-xs flex gap-3 cursor-pointer hover:border-[#D4C6EE]"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <ItemArtwork
                    title={item.title}
                    category={item.category}
                    imageUrl={item.image_url}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#4E309C] truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {item.campus_zone}
                      </span>
                      <button
                        type="button"
                        aria-label="관심 해제"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(String(item.id));
                        }}
                        className="p-1 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-[#D9383A] text-[#D9383A]" />
                      </button>
                    </div>
                    <h4 className="text-sm font-bold text-[#1B1726] truncate mt-0.5">
                      {item.title}
                    </h4>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#1B1726] tabular-nums">
                      {item.price_krw === 0
                        ? '무료 나눔'
                        : `${formatPriceKRW(item.price_krw)}원`}
                    </span>
                    <span className="text-[11px] text-[#78708B]">
                      {formatRelativeTime(item.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
