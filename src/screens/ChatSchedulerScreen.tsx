import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  Share2,
  MoreVertical,
  Clock,
  MapPin,
  CalendarCheck,
  Plus,
  Send,
  Handshake,
  CheckCircle2,
} from 'lucide-react';
import { Listing } from '../lib/supabase';
import {
  CAMPUS_SAFE_ZONES,
  ChatMessage,
  formatPriceKRW,
} from '../types/market';
import { ItemArtwork, StudentAvatar } from '../components/ItemArtwork';

interface ChatSchedulerScreenProps {
  activeListing: Listing | null;
  preferredZoneName?: string;
  onBack: () => void;
}

const FREE_PERIOD_SLOTS = [
  { id: 'slot1', label: '오늘 화요일 12:00 (점심시간)', shortTime: '12:00' },
  {
    id: 'slot2',
    label: '오늘 14:50 (2~3교시 사이 10분 공강)',
    shortTime: '14:50',
  },
  { id: 'slot3', label: '내일 수요일 11:00', shortTime: '11:00' },
];

export const ChatSchedulerScreen: React.FC<ChatSchedulerScreenProps> = ({
  activeListing,
  preferredZoneName,
  onBack,
}) => {
  const displayTitle =
    activeListing?.title ?? '기계설계 도면집 및 실습복 L';
  const displaySeller =
    activeListing?.seller_name ?? '항공기계과 이*진';
  const displayPrice = activeListing?.price_krw ?? 20000;
  const displayCategory = activeListing?.category ?? '실습 기자재';

  const [selectedSlotId, setSelectedSlotId] = useState('slot2');
  const [zoneIndex, setZoneIndex] = useState(() => {
    if (!preferredZoneName) return 2; // 학생회관 1층 로비 학생라운지
    const idx = CAMPUS_SAFE_ZONES.findIndex((z) =>
      z.name.includes(preferredZoneName.split(' ')[0])
    );
    return idx >= 0 ? idx : 2;
  });
  const [confirmedSlot, setConfirmedSlot] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'me',
      text: '선배님 안녕하세요! 오늘 2교시 끝나고 실습관 앞에서 거래 가능할까요?',
      time: '14:32',
    },
    {
      id: 'm2',
      sender: 'partner',
      text: '네 가능합니다! 스케줄러로 시간 잡아요.',
      time: '14:33',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeSlot =
    FREE_PERIOD_SLOTS.find((s) => s.id === selectedSlotId) ?? FREE_PERIOD_SLOTS[1];
  const activeZone = CAMPUS_SAFE_ZONES[zoneIndex % CAMPUS_SAFE_ZONES.length];

  const scrollToBottom = () => {
    window.setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }, 60);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const now = new Date();
    const hhmm = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    setMessages((prev) => [
      ...prev,
      { id: `me-${Date.now()}`, sender: 'me', text: trimmed, time: hhmm },
    ]);
    setInputText('');
    scrollToBottom();

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `partner-${Date.now()}`,
          sender: 'partner',
          text: `좋아요! ${activeZone.name} 앞에서 뵙겠습니다 :)`,
          time: hhmm,
        },
      ]);
      scrollToBottom();
    }, 700);
  };

  const handleConfirmAppointment = () => {
    setConfirmedSlot(activeSlot.label);
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text: `${activeSlot.label} · ${activeZone.name} 직거래 약속이 확정되었습니다.`,
        time: activeSlot.shortTime,
      },
    ]);
    scrollToBottom();
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F6F3FB]">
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
        <h2 className="text-[15px] font-bold text-[#1B1726] truncate">
          공강 직거래 채팅
        </h2>
        <button
          type="button"
          onClick={() => setZoneIndex((i) => (i + 1) % CAMPUS_SAFE_ZONES.length)}
          aria-label="직거래 장소 변경"
          className="w-10 h-10 rounded-full hover:bg-[#F3EEFC] flex items-center justify-center text-[#1B1726] cursor-pointer"
        >
          <Share2 className="w-[18px] h-[18px]" />
        </button>
      </header>

      {/* Seller & Active Item Context Card */}
      <div className="mx-3 mt-3 bg-white rounded-2xl p-3 border border-[#ECE6F5] shadow-xs shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <StudentAvatar name={displaySeller} size="sm" verified={false} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[13.5px] font-extrabold text-[#1B1726] truncate">
                  {displaySeller}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#FDE598] text-[#6E4E00] text-[10px] font-extrabold whitespace-nowrap">
                  매너학점 4.3
                </span>
              </div>
              <p className="text-[11px] text-[#78708B]">보통 5분 이내 응답</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="채팅 메뉴"
            className="w-8 h-8 rounded-full hover:bg-[#F3EEFC] flex items-center justify-center text-[#5E5770] cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Linked Item Strip */}
        <div className="mt-2.5 rounded-xl bg-[#F6F3FC] border border-[#EBE3F9] p-2 flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0">
            <ItemArtwork
              title={displayTitle}
              category={displayCategory}
              imageUrl={activeListing?.image_url}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded-md bg-[#EAE2FA] text-[#4E309C] text-[10px] font-bold shrink-0">
                {confirmedSlot ? '예약확정' : '거래중'}
              </span>
              <p className="text-xs font-bold text-[#1B1726] truncate">
                {displayTitle}
              </p>
            </div>
            <p className="text-[13px] font-extrabold text-[#4E309C] mt-0.5 tabular-nums">
              {displayPrice === 0 ? '무료 나눔' : `${formatPriceKRW(displayPrice)}원`}
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable Chat & Scheduler Body */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto phone-scroll px-3 pt-2.5 pb-4 space-y-3"
      >
        {/* Tip Banner */}
        <div className="rounded-xl bg-[#EEE8FA] border border-[#E2D8F7] px-3 py-2 flex items-center gap-2">
          <Handshake className="w-4 h-4 text-[#B48400] shrink-0" />
          <p className="text-[11px] leading-snug text-[#3D2678] font-medium">
            인하공전 학우의 <span className="font-extrabold">93%</span>가 수업 전후 10분 공강을 활용해 3분 만에 직거래를 마칩니다!
          </p>
        </div>

        {/* Date Divider */}
        <div className="flex justify-center">
          <span className="px-3 py-0.5 rounded-full bg-[#E8E2F2] text-[#6B647D] text-[10.5px] font-semibold">
            오늘 화요일
          </span>
        </div>

        {/* Messages */}
        <div className="space-y-2.5">
          {messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div
                  key={msg.id}
                  className="mx-auto max-w-[92%] rounded-xl bg-[#EAE2FA] border border-[#D4C6EE] px-3 py-2 text-center text-[11.5px] font-bold text-[#3D2282] flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4E309C] shrink-0" />
                  <span>{msg.text}</span>
                </div>
              );
            }

            if (msg.sender === 'me') {
              return (
                <div key={msg.id} className="flex items-end justify-end gap-1.5">
                  <span className="text-[10px] text-[#8D869E] tabular-nums pb-0.5">
                    {msg.time}
                  </span>
                  <div className="max-w-[74%] rounded-2xl rounded-br-sm bg-[#4E309C] text-white px-3.5 py-2.5 text-[12.5px] leading-relaxed shadow-xs">
                    {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-end gap-2">
                <StudentAvatar name={displaySeller} size="sm" verified={false} />
                <div className="max-w-[68%] rounded-2xl rounded-bl-sm bg-white border border-[#ECE6F5] text-[#1B1726] px-3.5 py-2.5 text-[12.5px] leading-relaxed shadow-xs">
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#8D869E] tabular-nums pb-0.5">
                  {msg.time}
                </span>
              </div>
            );
          })}
        </div>

        {/* Inline Free-Period Scheduler Card */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#ECE6F5] shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#EAE2FA] text-[#4E309C] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-[13.5px] font-extrabold text-[#1B1726]">
                공강 직거래 약속 잡기
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EEE8FA] text-[#4E309C] text-[10.5px] font-bold whitespace-nowrap">
              10분 공강 추천
            </span>
          </div>

          <div className="space-y-1.5 mb-3">
            {FREE_PERIOD_SLOTS.map((slot) => {
              const active = selectedSlotId === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4E309C] text-white shadow-xs'
                      : 'bg-[#F5F2FA] text-[#463E5B] hover:bg-[#ECE6F7]'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>

          {/* Meetup Location Row */}
          <button
            type="button"
            onClick={() => setZoneIndex((i) => (i + 1) % CAMPUS_SAFE_ZONES.length)}
            className="w-full rounded-xl bg-[#F7F4FC] hover:bg-[#EFE9FA] border border-[#EBE3F7] px-3 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer mb-3"
          >
            <span className="flex items-center gap-1.5 font-semibold text-[#1B1726] truncate">
              <MapPin className="w-3.5 h-3.5 text-[#D9383A] shrink-0" />
              <span className="truncate">{activeZone.name}</span>
            </span>
            <span className="text-[11px] font-bold text-[#6B647D] shrink-0 tabular-nums">
              도보 {activeZone.walkMinutes}분
            </span>
          </button>

          {/* Confirm Button */}
          <button
            type="button"
            onClick={handleConfirmAppointment}
            className="w-full min-h-[44px] rounded-xl bg-[#4E309C] hover:bg-[#412685] active:scale-[0.99] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>
              {confirmedSlot === activeSlot.label
                ? `${activeSlot.shortTime} 직거래 약속 확정 완료`
                : `${activeSlot.shortTime} 직거래 약속 확정하기`}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Message Composer */}
      <form
        onSubmit={handleSendMessage}
        className="bg-white border-t border-[#ECE7F4] px-3 py-2.5 flex items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={() => setInputText('방금 공강 시간에 맞춰 출발했어요!')}
          title="빠른 메시지 입력"
          className="w-9 h-9 rounded-full hover:bg-[#F3EEFC] text-[#5E5770] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="메시지를 입력하세요..."
          className="flex-1 min-w-0 bg-[#F6F3FB] rounded-xl px-3 py-2 text-xs font-medium text-[#1B1726] focus:outline-none focus:ring-2 focus:ring-[#4E309C]/30"
        />
        <button
          type="submit"
          aria-label="메시지 전송"
          className="w-9 h-9 rounded-xl bg-[#4E309C] hover:bg-[#412685] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
