import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Search,
  MapPin,
  Flame,
  Heart,
  MessageSquare,
  Plus,
  RefreshCw,
  BadgeCheck,
  X,
  Sparkles,
} from 'lucide-react';
import { Listing } from '../lib/supabase';
import {
  CATEGORY_FILTERS,
  formatPriceKRW,
  formatRelativeTime,
} from '../types/market';
import { ItemArtwork } from '../components/ItemArtwork';

interface HomeMarketplaceScreenProps {
  listings: Listing[];
  isLoading: boolean;
  error: string | null;
  likedIds: Set<string>;
  onRefresh: () => void;
  onSelectListing: (listing: Listing) => void;
  onOpenEnroll: () => void;
  onSeedSamples: () => Promise<void>;
  isSeeding: boolean;
}

const CAMPUS_LOCATIONS = [
  '인천 미추홀구 인하공전 캠퍼스',
  '도서관 1층 정문 앞',
  '7호관 로비 실습실 앞',
  '학생회관 앞',
  '컴퓨터정보과 실습실 근처',
];

export const HomeMarketplaceScreen: React.FC<HomeMarketplaceScreenProps> = ({
  listings,
  isLoading,
  error,
  likedIds,
  onRefresh,
  onSelectListing,
  onOpenEnroll,
  onSeedSamples,
  isSeeding,
}) => {
  const [selectedLocation, setSelectedLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      // Location filter
      if (selectedLocation !== CAMPUS_LOCATIONS[0]) {
        const keyword = selectedLocation.split(' ')[0];
        if (!item.campus_zone.includes(keyword)) return false;
      }

      // Category filter
      if (selectedCategory !== '전체') {
        const normalizedItemCat = item.category.replace(/\s+/g, '');
        const normalizedFilter = selectedCategory.replace(/\s+/g, '');
        if (
          !normalizedItemCat.includes(normalizedFilter) &&
          !normalizedFilter.includes(normalizedItemCat)
        ) {
          return false;
        }
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.title} ${item.seller_name} ${item.campus_zone} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [listings, selectedLocation, selectedCategory, searchQuery]);

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-[#F6F3FB]">
      {/* Top App Bar */}
      <header className="bg-white px-4 pt-2 pb-2.5 border-b border-[#EFEAF7] shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[19px] font-extrabold text-[#4E309C] tracking-tight">
              인하공전 마켓
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EEE8FA] text-[#4E309C] text-[11px] font-bold">
              Home
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              title="실시간 피드 새로고침"
              className="w-9 h-9 rounded-full hover:bg-[#F3EEFC] text-[#5E5770] flex items-center justify-center transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#4E309C]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              aria-label="캠퍼스 알림"
              className="relative w-9 h-9 rounded-full hover:bg-[#F3EEFC] text-[#1B1726] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Location Selector + Search + Bell Row */}
        <div className="flex items-center justify-between gap-2 relative">
          <button
            type="button"
            onClick={() => setShowLocationMenu((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3EFFA] hover:bg-[#EAE3F7] text-[#28203B] text-[12.5px] font-semibold transition-colors cursor-pointer max-w-[74%]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#4E309C] shrink-0" />
            <span className="truncate">{selectedLocation}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B647D] shrink-0" />
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setShowSearch((v) => !v)}
              aria-label="매물 검색"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                showSearch ? 'bg-[#4E309C] text-white' : 'hover:bg-[#F3EEFC] text-[#2E2740]'
              }`}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              aria-label="새 알림"
              className="relative w-9 h-9 rounded-full hover:bg-[#F3EEFC] text-[#2E2740] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D9383A] ring-2 ring-white" />
            </button>
          </div>

          {/* Location Dropdown */}
          {showLocationMenu && (
            <div className="absolute left-0 top-11 z-30 w-64 bg-white rounded-2xl shadow-xl border border-[#E8E1F5] p-1.5">
              {CAMPUS_LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(loc);
                    setShowLocationMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    selectedLocation === loc
                      ? 'bg-[#4E309C] text-white'
                      : 'text-[#2E2740] hover:bg-[#F5F2FB]'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Inline Search Bar */}
        {showSearch && (
          <div className="mt-2.5 flex items-center gap-2 bg-[#F5F2FB] rounded-xl px-3 py-2 border border-[#E5DDF5]">
            <Search className="w-4 h-4 text-[#7D7590] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공서적, 학과, 직거래 장소를 검색해보세요"
              autoFocus
              className="flex-1 bg-transparent text-xs font-medium text-[#1B1726] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#7D7590] hover:text-[#1B1726] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Notifications Popover */}
        {showNotifications && (
          <div className="mt-2.5 rounded-2xl bg-[#F8F5FD] border border-[#E6DDF7] p-3 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-[#4E309C]">실시간 캠퍼스 알림</span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="text-[#7D7590] hover:text-[#1B1726] cursor-pointer"
              >
                닫기
              </button>
            </div>
            <p className="text-[#453E59]">
              도서관 1층 세이프존에 새 전공서적 매물 {listings.length}건이 등록되어 있습니다.
            </p>
          </div>
        )}
      </header>

      {/* Scrollable Feed Content */}
      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3 pb-24">
        {/* Live Campus Activity Banner */}
        <div className="rounded-2xl bg-[#EEE8FA] border border-[#E3DAF6] p-3 mb-3 flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-full bg-[#4E309C] text-white flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#D9383A] ring-2 ring-[#EEE8FA]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-bold text-[#3C2282] truncate">
              지금 항공기계·컴퓨터정보과 학우들이 전공서적 184권을 거래 중!
            </p>
            <p className="text-[11px] text-[#6B647D] mt-0.5">
              • 실시간 캠퍼스 활성 피드 · Supabase 동기화
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3">
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[34px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#4E309C] text-white border-[#4E309C] shadow-xs'
                    : 'bg-white text-[#463E5B] border-[#E7E0F3] hover:bg-[#F3EFFA]'
                }`}
              >
                {cat.label} {cat.emoji}
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-3 rounded-2xl bg-[#FDECEB] border border-[#F8C9C6] p-3 text-xs text-[#9C2323] flex items-center justify-between gap-2">
            <span>데이터를 불러오지 못했습니다: {error}</span>
            <button
              type="button"
              onClick={onRefresh}
              className="px-2.5 py-1 rounded-lg bg-white font-bold text-[#9C2323] shrink-0 cursor-pointer"
            >
              재시도
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && listings.length === 0 && (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-3 border border-[#ECE7F4] flex gap-3 animate-pulse"
              >
                <div className="w-24 h-24 rounded-xl bg-[#EDE8F6] shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 w-24 rounded bg-[#EDE8F6]" />
                  <div className="h-4 w-full rounded bg-[#EDE8F6]" />
                  <div className="h-5 w-20 rounded bg-[#EDE8F6]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredListings.length === 0 && (
          <div className="bg-white rounded-3xl p-6 border border-[#EBE5F5] text-center my-2">
            <p className="text-sm font-bold text-[#1B1726]">
              {listings.length === 0
                ? '아직 등록된 캠퍼스 매물이 없습니다.'
                : '선택한 조건에 맞는 매물이 없습니다.'}
            </p>
            <p className="text-xs text-[#6B647D] mt-1 mb-4">
              {listings.length === 0
                ? '첫 번째 학우 매물을 등록하거나 캠퍼스 기본 매물을 불러와 보세요.'
                : '다른 카테고리나 캠퍼스 구역을 선택해 보세요.'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onOpenEnroll}
                className="w-full min-h-[42px] rounded-xl bg-[#4E309C] text-white text-xs font-bold cursor-pointer"
              >
                + 첫 캠퍼스 물품 등록하기
              </button>
              {listings.length === 0 && (
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={onSeedSamples}
                  className="w-full min-h-[40px] rounded-xl bg-[#F3EEFC] text-[#4E309C] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isSeeding ? '샘플 매물 등록 중...' : '인하공전 인기 매물 4건 채우기'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Listings Cards */}
        <div className="space-y-3">
          {filteredListings.map((item, idx) => {
            const isLiked = likedIds.has(String(item.id));
            const baseLikes = 8 + ((idx * 5) % 14) + (isLiked ? 1 : 0);
            const baseChats = 2 + ((idx * 3) % 7);

            return (
              <article
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="bg-white rounded-2xl p-3 border border-[#ECE6F5] shadow-xs hover:border-[#D4C6EE] active:scale-[0.99] transition-all flex gap-3 cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#F3EFFA]">
                  <ItemArtwork
                    title={item.title}
                    category={item.category}
                    imageUrl={item.image_url}
                  />
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/72 text-white text-[10px] font-bold">
                    {item.urgency_badge || 'A급'}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFEAF9] text-[#4E309C] text-[10.5px] font-bold max-w-full">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.campus_zone}</span>
                    </div>
                    <h3 className="text-[14px] font-bold text-[#1B1726] truncate mt-1.5">
                      {item.title}
                    </h3>
                    <p className="text-[15.5px] font-extrabold text-[#1B1726] mt-0.5 tabular-nums">
                      {item.price_krw === 0 ? (
                        <span className="text-[#4E309C]">무료 나눔</span>
                      ) : (
                        <>
                          {formatPriceKRW(item.price_krw)}
                          <span className="text-xs font-semibold ml-0.5">원</span>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Meta Row */}
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#78708B] mt-1.5">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="truncate font-medium text-[#5E5770]">
                        {item.seller_name}
                      </span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#B48400] fill-[#FDE598] shrink-0" />
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="inline-flex items-center gap-0.5">
                        <Heart
                          className={`w-3 h-3 ${
                            isLiked ? 'fill-[#D9383A] text-[#D9383A]' : ''
                          }`}
                        />
                        {baseLikes}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <MessageSquare className="w-3 h-3" />
                        {baseChats}
                      </span>
                      <span>· {formatRelativeTime(item.created_at)}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Floating + 글쓰기 CTA */}
      <button
        type="button"
        onClick={onOpenEnroll}
        className="absolute right-4 bottom-4 z-20 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FDE2DF] hover:bg-[#FAD2CE] text-[#7A1C1C] text-[13.5px] font-extrabold flex items-center gap-1.5 shadow-lg shadow-[#7A1C1C]/12 active:scale-95 transition-all cursor-pointer border border-[#F7C7C2]"
      >
        <Plus className="w-4 h-4 stroke-[2.8]" />
        <span>글쓰기</span>
      </button>
    </div>
  );
};
