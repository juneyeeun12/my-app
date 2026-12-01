import React, { useState } from 'react';
import {
  Bell,
  Settings,
  Award,
  ShieldCheck,
  Tag,
  ShoppingBag,
  Heart,
} from 'lucide-react';
import { StudentProfile } from '../types/market';
import { StudentAvatar } from '../components/ItemArtwork';

interface ProfileMannerScreenProps {
  profile: StudentProfile;
  myListingsCount: number;
  onOpenOnboarding: () => void;
}

const INITIAL_KEYWORDS = [
  { id: 'k1', text: '책에 필기가 정말 깔끔해요 👍', count: 14 },
  { id: 'k2', text: '공강 시간 딱 맞춰서 나타났어요 ⏰', count: 18 },
  { id: 'k3', text: '친절하고 실습 팁도 알려주셨어요 🎓', count: 9 },
];

export const ProfileMannerScreen: React.FC<ProfileMannerScreenProps> = ({
  profile,
  myListingsCount,
  onOpenOnboarding,
}) => {
  const [keywords, setKeywords] = useState(INITIAL_KEYWORDS);
  const totalKeywords = keywords.reduce((acc, k) => acc + k.count, 0);

  const gpa = profile.mannerGpa;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, gpa / 4.5));
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F6F3FB]">
      {/* Top Header */}
      <header className="bg-white px-4 py-2.5 border-b border-[#EFEAF7] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[19px] font-extrabold text-[#4E309C] tracking-tight">
            인하공전 마켓
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#EEE8FA] text-[#4E309C] text-[11px] font-bold">
            My
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenOnboarding}
          aria-label="학생 인증 설정"
          className="w-9 h-9 rounded-full hover:bg-[#F3EEFC] flex items-center justify-center text-[#1B1726] cursor-pointer"
        >
          <Bell className="w-[18px] h-[18px]" />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3.5 pb-6 space-y-3.5">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#ECE6F5] shadow-xs flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <StudentAvatar name={profile.name} size="lg" verified={profile.isVerified} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[17px] font-extrabold text-[#1B1726]">
                  {profile.name}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#EAE2FA] text-[#4E309C] text-[10.5px] font-bold whitespace-nowrap">
                  {profile.department} {profile.studentId.slice(2, 4) || '22'}학번
                </span>
              </div>
              <p className="text-xs font-bold text-[#4E309C] mt-1">
                {profile.isVerified ? '재학생 정회원 인증됨' : '인증 대기 중'}
              </p>
              <p className="text-[11px] text-[#78708B] mt-0.5 leading-snug">
                {profile.email} (2026년 2학기 재학 인증 완료)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenOnboarding}
            title="학번 및 웹메일 재인증"
            className="w-9 h-9 rounded-xl bg-[#F4F0FA] hover:bg-[#EAE2FA] text-[#463E5B] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Manner GPA Circular Gauge Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#ECE6F5] shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#4E309C] shrink-0" />
              <h3 className="text-sm font-extrabold text-[#1B1726] leading-tight">
                나의 매너학점 (Manner GPA)
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-[#FDE598] text-[#6E4E00] text-[10.5px] font-extrabold whitespace-nowrap shrink-0">
              A+ 전액장학생 레벨
            </span>
          </div>

          {/* Circular Ring */}
          <div className="my-5 flex items-center justify-center">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#EDE7F7"
                  strokeWidth="12"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#4E309C"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[28px] font-extrabold text-[#4E309C] leading-none tabular-nums">
                  {gpa.toFixed(2)}
                </span>
                <span className="text-[11px] font-semibold text-[#6B647D] mt-1 tabular-nums">
                  / 4.5 만점
                </span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-[#463E5B] leading-relaxed">
            최근 30일간 시간 약속 <span className="font-extrabold text-[#1B1726]">100%</span> 준수 · 캠퍼스 직거래 만족도{' '}
            <span className="font-extrabold text-[#1B1726]">99%</span>
          </p>

          <div className="mt-3.5 rounded-2xl bg-[#EFEAF9] border border-[#E2D8F7] px-3.5 py-2.5 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#4E309C] shrink-0" />
            <p className="text-[11.5px] font-bold text-[#412685] leading-snug">
              노쇼 0회 달성 중 (노쇼 1회 시 즉시 학점 경고 F 부여)
            </p>
          </div>
        </div>

        {/* 3 Summary Stat Tiles */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white rounded-2xl p-3 border border-[#ECE6F5] text-center shadow-xs">
            <Tag className="w-4 h-4 text-[#4E309C] mx-auto mb-1" />
            <p className="text-[11px] text-[#6B647D]">판매 완료</p>
            <p className="text-base font-extrabold text-[#1B1726] mt-0.5 tabular-nums">
              {profile.soldCount + myListingsCount}건
            </p>
          </div>
          <div className="bg-white rounded-2xl p-3 border border-[#ECE6F5] text-center shadow-xs">
            <ShoppingBag className="w-4 h-4 text-[#4E309C] mx-auto mb-1" />
            <p className="text-[11px] text-[#6B647D]">구매 완료</p>
            <p className="text-base font-extrabold text-[#1B1726] mt-0.5 tabular-nums">
              {profile.boughtCount}건
            </p>
          </div>
          <div className="bg-white rounded-2xl p-3 border border-[#ECE6F5] text-center shadow-xs">
            <Heart className="w-4 h-4 text-[#8C6500] fill-[#8C6500] mx-auto mb-1" />
            <p className="text-[11px] text-[#6B647D]">받은 칭찬</p>
            <p className="text-base font-extrabold text-[#1B1726] mt-0.5 tabular-nums">
              {profile.praiseCount}개
            </p>
          </div>
        </div>

        {/* Trust Keywords Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#ECE6F5] shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold text-[#1B1726]">
              학우들이 남긴 신뢰 키워드
            </h3>
            <span className="text-xs font-semibold text-[#78708B] tabular-nums">
              총 {totalKeywords}회
            </span>
          </div>

          <div className="flex flex-col items-start gap-2">
            {keywords.map((kw) => (
              <button
                key={kw.id}
                type="button"
                onClick={() =>
                  setKeywords((prev) =>
                    prev.map((item) =>
                      item.id === kw.id ? { ...item, count: item.count + 1 } : item
                    )
                  )
                }
                className="px-3.5 py-2 rounded-full bg-[#F5F2FA] hover:bg-[#ECE5F8] text-xs font-semibold text-[#2E2740] transition-colors cursor-pointer"
              >
                {kw.text}{' '}
                <span className="font-extrabold text-[#4E309C] tabular-nums">
                  ({kw.count})
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
