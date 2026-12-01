import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Database,
  Smartphone,
  BookOpen,
  PlusCircle,
  MessageSquare,
  Award,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  fetchListings,
  insertListing,
  Listing,
  supabase,
} from './lib/supabase';
import {
  BottomTabId,
  SAMPLE_SEED_LISTINGS,
  ScreenId,
  StudentProfile,
} from './types/market';
import { BottomNavBar, StatusBar } from './components/MobileChrome';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeMarketplaceScreen } from './screens/HomeMarketplaceScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
import { EnrollListingScreen } from './screens/EnrollListingScreen';
import { ChatSchedulerScreen } from './screens/ChatSchedulerScreen';
import { ProfileMannerScreen } from './screens/ProfileMannerScreen';
import { SafeZoneScreen } from './screens/SafeZoneScreen';
import { WishlistScreen } from './screens/WishlistScreen';

const SCREEN_NAV_ITEMS: {
  id: ScreenId;
  step: string;
  label: string;
  sublabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'onboarding',
    step: '01',
    label: '재학생 인증 온보딩',
    sublabel: '@itc.ac.kr 웹메일 · 학생증 OCR',
    icon: ShieldCheck,
  },
  {
    id: 'home',
    step: '02',
    label: '홈 마켓플레이스 피드',
    sublabel: '실시간 캠퍼스 매물 · 카테고리 필터',
    icon: Smartphone,
  },
  {
    id: 'detail',
    step: '03',
    label: '상품 상세 & 세이프존',
    sublabel: '매너학점 · CCTV 안심존 · 에스크로',
    icon: BookOpen,
  },
  {
    id: 'enroll',
    step: '04',
    label: '캠퍼스 물품 등록',
    sublabel: 'Supabase listings 실시간 저장',
    icon: PlusCircle,
  },
  {
    id: 'chat',
    step: '05',
    label: '채팅 & 공강 직거래 예약',
    sublabel: '10분 공강 추천 슬롯 · 약속 확정',
    icon: MessageSquare,
  },
  {
    id: 'profile',
    step: '06',
    label: '내정보 & 매너학점',
    sublabel: 'Manner GPA 4.45 · 신뢰 키워드',
    icon: Award,
  },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('onboarding');
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [chatTargetListing, setChatTargetListing] = useState<Listing | null>(null);
  const [preferredMeetupZone, setPreferredMeetupZone] = useState<string | undefined>(
    undefined
  );

  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());
  const [myCreatedCount, setMyCreatedCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [profile, setProfile] = useState<StudentProfile>({
    name: '인하인',
    studentId: '20231234',
    department: '컴퓨터정보과',
    email: 'itc_student@itc.ac.kr',
    mannerGpa: 4.45,
    isVerified: true,
    verifiedMethod: 'webmail',
    soldCount: 18,
    boughtCount: 9,
    praiseCount: 24,
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const loadListings = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    const { data, error } = await fetchListings();
    if (error) {
      setFetchError(error);
    } else {
      setListings(data);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadListings();

    const channel = supabase
      .channel('public:listings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        () => {
          loadListings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadListings]);

  const activeDetailListing = useMemo<Listing>(() => {
    if (selectedListing) return selectedListing;
    if (listings.length > 0) return listings[0];
    return {
      id: 'preview-1',
      title: '컴퓨터정보과 1학기 자바 프로그래밍 + 필기 노트 포함',
      price_krw: 18000,
      category: '전공 서적',
      seller_name: '김*우 · 컴정 22학번',
      campus_zone: '컴퓨터정보과 실습실 근처',
      urgency_badge: '단 1권 남음',
      image_url: null,
      created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    };
  }, [selectedListing, listings]);

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectBottomTab = (tab: BottomTabId) => {
    setCurrentScreen(tab);
  };

  const handleListingCreated = async (newListing: Listing) => {
    setListings((prev) => {
      const exists = prev.some((item) => String(item.id) === String(newListing.id));
      return exists ? prev : [newListing, ...prev];
    });
    setMyCreatedCount((c) => c + 1);
    setCurrentScreen('home');
    showToast('새 캠퍼스 매물이 등록되어 피드에 실시간 반영되었습니다.');
    await loadListings();
  };

  const handleSeedSamples = async () => {
    setIsSeeding(true);
    let inserted = 0;
    for (const sample of SAMPLE_SEED_LISTINGS) {
      const { data } = await insertListing(sample);
      if (data) inserted += 1;
    }
    await loadListings();
    setIsSeeding(false);
    if (inserted > 0) {
      showToast(`인하공전 인기 매물 ${inserted}건이 Supabase에 추가되었습니다.`);
    }
  };

  const showBottomBar =
    currentScreen === 'home' ||
    currentScreen === 'safezone' ||
    currentScreen === 'wishlist' ||
    currentScreen === 'profile';

  const activeBottomTab: BottomTabId =
    currentScreen === 'safezone' ||
    currentScreen === 'wishlist' ||
    currentScreen === 'profile' ||
    currentScreen === 'chat'
      ? currentScreen
      : 'home';

  return (
    <div className="min-h-dvh w-full bg-[#ECE7F6] flex items-center justify-center lg:p-6">
      <div className="w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-8">
        {/* Desktop Left Companion Panel (Hidden on Mobile Viewports) */}
        <aside className="hidden lg:flex flex-col justify-between w-[420px] shrink-0 bg-white/85 backdrop-blur-md rounded-3xl p-6 border border-[#E2DAF2] shadow-sm">
          <div>
            {/* Brand Lockup */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-[#4E309C] text-white flex items-center justify-center shadow-sm">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#1B1726] tracking-tight">
                  인하공전 마켓
                </h1>
                <p className="text-xs font-medium text-[#6B647D]">
                  InhaTC Campus Marketplace
                </p>
              </div>
            </div>

            {/* Live Supabase Status Summary */}
            <div className="rounded-2xl bg-[#F5F1FC] border border-[#E4DCF5] p-3.5 mb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4E309C]">
                  <Database className="w-4 h-4" />
                  Supabase 실시간 연동
                </span>
                <span className="text-xs font-extrabold text-[#1B1726] tabular-nums">
                  매물 {listings.length}건
                </span>
              </div>
              <p className="text-[11.5px] text-[#5E5770] mt-1 leading-relaxed">
                물품 등록 시 <code className="font-mono text-[#4E309C]">listings</code> 테이블에 즉시 저장되며 홈 피드에 실시간 반영됩니다.
              </p>
              {listings.length === 0 && !isLoading && (
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={handleSeedSamples}
                  className="mt-2.5 w-full py-2 rounded-xl bg-[#4E309C] hover:bg-[#412685] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isSeeding ? '샘플 매물 추가 중...' : '기본 캠퍼스 매물 4건 채우기'}
                </button>
              )}
            </div>

            {/* 6-Screen Flow Navigation */}
            <div>
              <p className="text-xs font-bold text-[#5E5770] mb-2.5">
                앱 화면 바로가기 (6개 핵심 플로우)
              </p>
              <div className="space-y-1.5">
                {SCREEN_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = currentScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === 'detail' && !selectedListing && listings[0]) {
                          setSelectedListing(listings[0]);
                        }
                        setCurrentScreen(item.id);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center gap-3 transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#4E309C] text-white border-[#4E309C] shadow-sm'
                          : 'bg-white hover:bg-[#F7F4FC] text-[#1B1726] border-[#ECE6F5]'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#EFEAF8] text-[#4E309C]'
                        }`}
                      >
                        {item.step}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-bold truncate">{item.label}</p>
                        <p
                          className={`text-[11px] truncate ${
                            active ? 'text-white/80' : 'text-[#78708B]'
                          }`}
                        >
                          {item.sublabel}
                        </p>
                      </div>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-white' : 'text-[#4E309C]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Authenticated Student Footer */}
          <div className="mt-5 pt-4 border-t border-[#ECE6F5] flex items-center justify-between text-xs text-[#5E5770]">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#4E309C] shrink-0" />
              <span className="truncate font-semibold">
                {profile.name} ({profile.department})
              </span>
            </div>
            <span className="font-bold text-[#4E309C] tabular-nums shrink-0">
              매너 {profile.mannerGpa.toFixed(2)}
            </span>
          </div>
        </aside>

        {/* Mobile Device Frame (Full-bleed on mobile, phone bezel on desktop) */}
        <main className="relative w-full h-dvh lg:w-[402px] lg:h-[836px] lg:max-h-[calc(100dvh-2.5rem)] lg:rounded-[40px] lg:border-[8px] lg:border-[#211B33] lg:shadow-2xl bg-white flex flex-col overflow-hidden">
          {/* Top Mobile Status Bar */}
          <StatusBar />

          {/* Global Toast */}
          {toastMessage && (
            <div className="mx-3 mt-1 px-3 py-2 rounded-xl bg-[#4E309C] text-white text-xs font-bold text-center shadow-md shrink-0">
              {toastMessage}
            </div>
          )}

          {/* Active Screen View */}
          {currentScreen === 'onboarding' && (
            <OnboardingScreen
              profile={profile}
              onComplete={(updated) => {
                setProfile(updated);
                setCurrentScreen('home');
                showToast(`${updated.email} 재학생 인증이 완료되었습니다.`);
              }}
            />
          )}

          {currentScreen === 'home' && (
            <HomeMarketplaceScreen
              listings={listings}
              isLoading={isLoading}
              error={fetchError}
              likedIds={likedIds}
              onRefresh={loadListings}
              onSelectListing={(item) => {
                setSelectedListing(item);
                setCurrentScreen('detail');
              }}
              onOpenEnroll={() => setCurrentScreen('enroll')}
              onSeedSamples={handleSeedSamples}
              isSeeding={isSeeding}
            />
          )}

          {currentScreen === 'detail' && (
            <ProductDetailScreen
              listing={activeDetailListing}
              isLiked={likedIds.has(String(activeDetailListing.id))}
              onToggleLike={handleToggleLike}
              onBack={() => setCurrentScreen('home')}
              onBookMeeting={(listing, zoneName) => {
                setChatTargetListing(listing);
                setPreferredMeetupZone(zoneName);
                setCurrentScreen('chat');
              }}
            />
          )}

          {currentScreen === 'enroll' && (
            <EnrollListingScreen
              profile={profile}
              onBack={() => setCurrentScreen('home')}
              onCreated={handleListingCreated}
            />
          )}

          {currentScreen === 'chat' && (
            <ChatSchedulerScreen
              activeListing={chatTargetListing ?? selectedListing ?? listings[0] ?? null}
              preferredZoneName={preferredMeetupZone}
              onBack={() => setCurrentScreen('home')}
            />
          )}

          {currentScreen === 'profile' && (
            <ProfileMannerScreen
              profile={profile}
              myListingsCount={myCreatedCount}
              onOpenOnboarding={() => setCurrentScreen('onboarding')}
            />
          )}

          {currentScreen === 'safezone' && (
            <SafeZoneScreen onFilterByZone={() => setCurrentScreen('home')} />
          )}

          {currentScreen === 'wishlist' && (
            <WishlistScreen
              listings={listings}
              likedIds={likedIds}
              onToggleLike={handleToggleLike}
              onSelectListing={(item) => {
                setSelectedListing(item);
                setCurrentScreen('detail');
              }}
              onBrowseHome={() => setCurrentScreen('home')}
            />
          )}

          {/* Bottom Tab Navigation */}
          {showBottomBar && (
            <BottomNavBar
              activeTab={activeBottomTab}
              onSelectTab={handleSelectBottomTab}
              wishlistCount={likedIds.size}
              unreadChatCount={1}
            />
          )}
        </main>
      </div>
    </div>
  );
}
