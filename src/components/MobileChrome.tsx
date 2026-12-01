import React from 'react';
import {
  Store,
  ShieldCheck,
  MessageSquare,
  Heart,
  UserCircle2,
  Wifi,
  Signal,
  BatteryFull,
} from 'lucide-react';
import { BottomTabId } from '../types/market';

export const StatusBar: React.FC = () => {
  return (
    <div className="h-9 px-5 flex items-center justify-between bg-white text-[#1B1726] select-none shrink-0">
      <span className="text-[13px] font-bold tracking-tight tabular-nums">09:41</span>
      <div className="flex items-center gap-1.5 text-[#1B1726]">
        <Signal className="w-3.5 h-3.5 stroke-[2.2]" />
        <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
        <BatteryFull className="w-4 h-4 stroke-[2.2]" />
      </div>
    </div>
  );
};

interface BottomNavBarProps {
  activeTab: BottomTabId;
  onSelectTab: (tab: BottomTabId) => void;
  wishlistCount?: number;
  unreadChatCount?: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onSelectTab,
  wishlistCount = 0,
  unreadChatCount = 1,
}) => {
  const tabs: { id: BottomTabId; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: '홈', icon: Store },
    { id: 'safezone', label: '안심존', icon: ShieldCheck },
    { id: 'chat', label: '채팅', icon: MessageSquare, badge: unreadChatCount },
    { id: 'wishlist', label: '관심목록', icon: Heart, badge: wishlistCount > 0 ? wishlistCount : undefined },
    { id: 'profile', label: '내정보', icon: UserCircle2 },
  ];

  return (
    <nav
      aria-label="하단 메뉴"
      className="bg-white/95 backdrop-blur-md border-t border-[#ECE7F4] px-2 pt-1.5 pb-2 shrink-0"
    >
      <div className="grid grid-cols-5 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#4E309C]'
                  : 'text-[#6A637A] hover:text-[#3E3554]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#4E309C] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                ) : null}
              </div>
              <span
                className={`text-[10.5px] leading-tight whitespace-nowrap ${
                  isActive ? 'font-bold text-[#4E309C]' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
      {/* iOS home indicator */}
      <div className="w-28 h-1 rounded-full bg-[#D7D2E2] mx-auto mt-1.5" />
    </nav>
  );
};
