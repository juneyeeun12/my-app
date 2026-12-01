import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
    <div className="min-h-dvh w-full bg-[#ECE7F6] flex items-center justify-center sm:p-4">
      <main className="relative w-full h-dvh sm:w-[402px] sm:h-[836px] sm:max-h-[calc(100dvh-2rem)] sm:rounded-[40px] sm:border-[8px] sm:border-[#211B33] sm:shadow-2xl bg-white flex flex-col overflow-hidden">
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
  );
}
