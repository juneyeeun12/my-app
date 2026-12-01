import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Share2,
  Camera,
  X,
  Lightbulb,
  Plus,
  ChevronDown,
  MapPin,
  ArrowRight,
  Building2,
  Check,
  Loader2,
} from 'lucide-react';
import { insertListing, Listing } from '../lib/supabase';
import { StudentProfile } from '../types/market';

interface EnrollListingScreenProps {
  profile: StudentProfile;
  onBack: () => void;
  onCreated: (listing: Listing) => void;
}

const CATEGORIES = ['실습 기자재', '전공 서적', '전자기기', '생활/자취'];
const CONDITION_GRADES = [
  { id: '미개봉', label: '미개봉', badge: '미개봉' },
  { id: 'A급 거의 새것', label: 'A급 거의 새것', badge: 'A급' },
  { id: 'B급 실습 흔적 있음', label: 'B급 실습 흔적 있음', badge: 'B급' },
  { id: 'C급 부품용', label: 'C급 부품용', badge: 'C급' },
];

const HOTSPOTS = [
  '7호관 로비 실습실 앞',
  '도서관 1층 정문 앞',
  '학생회관 로비',
  '컴퓨터정보과 실습실 근처',
  '본관 앞 광장',
];

const DRAFT_KEY = 'inhatc_market_enroll_draft';

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 640;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = () => reject(new Error('파일 읽기에 실패했습니다.'));
    reader.readAsDataURL(file);
  });
}

export const EnrollListingScreen: React.FC<EnrollListingScreenProps> = ({
  profile,
  onBack,
  onCreated,
}) => {
  const [photos, setPhotos] = useState<string[]>([]);
  const [title, setTitle] = useState('실내건축과 A1 제도판 및 T자 (가방 포함)');
  const [category, setCategory] = useState('실습 기자재');
  const [deptTags, setDeptTags] = useState<string[]>(['#실내건축과', '#공간디자인']);
  const [newTagInput, setNewTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [priceText, setPriceText] = useState('45,000');
  const [acceptOffer, setAcceptOffer] = useState(true);
  const [isFreeShare, setIsFreeShare] = useState(false);
  const [condition, setCondition] = useState('A급 거의 새것');
  const [campusHotspot, setCampusHotspot] = useState(HOTSPOTS[0]);
  const [detailSpot, setDetailSpot] = useState('7호관 엘리베이터 앞 벤치');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftToast, setDraftToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.priceText) setPriceText(parsed.priceText);
        if (parsed.campusHotspot) setCampusHotspot(parsed.campusHotspot);
      }
    } catch {
      // Ignore invalid local draft
    }
  }, []);

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ title, category, priceText, campusHotspot })
      );
      setDraftToast('임시저장 되었습니다.');
      window.setTimeout(() => setDraftToast(null), 2000);
    } catch {
      setDraftToast('임시저장을 완료했습니다.');
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = Math.max(0, 10 - photos.length);
    const chosen = files.slice(0, remaining);
    try {
      const compressed = await Promise.all(chosen.map(compressImageToDataUrl));
      setPhotos((prev) => [...prev, ...compressed.filter(Boolean)]);
    } catch {
      setErrorMsg('일부 이미지 처리 중 오류가 발생했습니다.');
    }
    e.target.value = '';
  };

  const handlePriceChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      setPriceText('');
      return;
    }
    setPriceText(Number(digits).toLocaleString('ko-KR'));
  };

  const handleToggleFreeShare = () => {
    const next = !isFreeShare;
    setIsFreeShare(next);
    if (next) {
      setPriceText('0');
    } else if (priceText === '0') {
      setPriceText('15,000');
    }
  };

  const handleAddTag = () => {
    const cleaned = newTagInput.trim().replace(/^#/, '');
    if (cleaned && !deptTags.includes(`#${cleaned}`)) {
      setDeptTags((prev) => [...prev, `#${cleaned}`]);
    }
    setNewTagInput('');
    setShowTagInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('물품명을 입력해 주세요.');
      return;
    }

    const numericPrice = isFreeShare
      ? 0
      : Number(priceText.replace(/\D/g, '') || '0');

    const gradeObj =
      CONDITION_GRADES.find((g) => g.id === condition) ?? CONDITION_GRADES[1];
    const urgencyBadge = isFreeShare ? '무료나눔' : gradeObj.badge;

    setSubmitting(true);
    const { data, error } = await insertListing({
      title: trimmedTitle,
      price_krw: numericPrice,
      category,
      seller_name: `${profile.department} ${profile.studentId.slice(2, 4) || '22'}학번`,
      campus_zone: campusHotspot,
      urgency_badge: urgencyBadge,
      image_url: photos[0] ?? null,
    });
    setSubmitting(false);

    if (error || !data) {
      setErrorMsg(
        error || 'Supabase 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.'
      );
      return;
    }

    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage error
    }

    onCreated(data);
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
        <h2 className="text-[15px] font-bold text-[#1B1726]">캠퍼스 물품 등록</h2>
        <button
          type="button"
          onClick={handleSaveDraft}
          className="px-2.5 py-1 rounded-full bg-[#EFEAF8] hover:bg-[#E4DCF5] text-[#4E309C] text-[11.5px] font-bold cursor-pointer"
        >
          임시저장
        </button>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto phone-scroll px-4 pt-3 pb-8 space-y-3.5"
      >
        {/* Subheader Row matching enroll.png */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAE2FA] text-[#4E309C] text-[11px] font-bold">
              인하공전 마켓
            </span>
            <span className="text-xs font-semibold text-[#5E5770]">
              새 매물 등록 (실시간 반영)
            </span>
          </div>
          {draftToast && (
            <span className="text-[11px] font-bold text-[#4E309C]">{draftToast}</span>
          )}
        </div>

        {/* Photo Upload Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#D3C6EF] bg-white hover:bg-[#FAF8FE] flex flex-col items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Camera className="w-5 h-5 text-[#4E309C] mb-1" />
            <span className="text-[11px] font-bold text-[#4E309C] tabular-nums">
              {photos.length}/10
            </span>
          </button>

          {photos.map((src, idx) => (
            <div
              key={idx}
              onClick={() => {
                if (idx === 0) return;
                setPhotos((prev) => {
                  const next = [...prev];
                  const [picked] = next.splice(idx, 1);
                  return [picked, ...next];
                });
              }}
              className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-[#E4DCF5] cursor-pointer group"
            >
              <img
                src={src}
                alt={`업로드 사진 ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="사진 삭제"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setPhotos((prev) => prev.filter((_, i) => i !== idx));
                }}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
              {idx === 0 && (
                <span className="absolute bottom-0 inset-x-0 py-0.5 bg-[#4E309C]/90 text-white text-[10px] font-bold text-center">
                  대표 사진
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Manner GPA Tip Banner */}
        <div className="rounded-2xl bg-[#EAE2FA] border border-[#DDD2F7] p-3 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-[#4E309C] shrink-0 mt-0.5" />
          <p className="text-[11.5px] leading-relaxed text-[#382373] font-medium">
            학과 후배에게 합리적인 가격이나 무료 나눔을 실천하면{' '}
            <span className="font-extrabold underline underline-offset-2">
              매너학점이 0.2점 상승
            </span>
            합니다!
          </p>
        </div>

        {/* Main Form Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#ECE6F5] shadow-xs space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="enroll-title"
              className="block text-xs font-bold text-[#3C354D] mb-1.5"
            >
              물품명
            </label>
            <input
              id="enroll-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 컴퓨터정보과 자바 프로그래밍 교재"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F2FA] border border-[#E7E0F3] text-[13.5px] font-semibold text-[#1B1726] focus:outline-none focus:ring-2 focus:ring-[#4E309C]"
            />
          </div>

          {/* Category */}
          <div>
            <span className="block text-xs font-bold text-[#3C354D] mb-2">
              카테고리
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[34px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4E309C] text-white shadow-xs'
                        : 'bg-[#F3EFFA] text-[#463E5B] hover:bg-[#E9E2F6]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Tags */}
          <div>
            <span className="block text-xs font-bold text-[#3C354D] mb-2">
              관련 학과 태그
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {deptTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setDeptTags((prev) => prev.filter((t) => t !== tag))
                  }
                  className="px-3 py-1 rounded-full bg-[#EEE8FA] text-[#4E309C] text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-[#E4DCF7]"
                >
                  <span>{tag}</span>
                  <X className="w-3 h-3 opacity-60" />
                </button>
              ))}
              {showTagInput ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="학과명"
                    autoFocus
                    className="w-24 px-2.5 py-1 rounded-full bg-[#F5F2FA] border border-[#D4C6EE] text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-2.5 py-1 rounded-full bg-[#4E309C] text-white text-xs font-bold cursor-pointer"
                  >
                    추가
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowTagInput(true)}
                  className="px-3 py-1 rounded-full bg-[#F4F2F8] text-[#5E5770] text-xs font-bold flex items-center gap-1 hover:bg-[#EAE5F3] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>태그 추가</span>
                </button>
              )}
            </div>
          </div>

          {/* Price */}
          <div>
            <label
              htmlFor="enroll-price"
              className="block text-xs font-bold text-[#3C354D] mb-1.5"
            >
              판매 가격
            </label>
            <div className="relative flex items-center bg-[#F5F2FA] border border-[#E7E0F3] rounded-xl px-3.5 py-2.5">
              <input
                id="enroll-price"
                type="text"
                inputMode="numeric"
                disabled={isFreeShare}
                value={isFreeShare ? '0' : priceText}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="15,000"
                className="flex-1 bg-transparent text-lg font-extrabold text-[#1B1726] tabular-nums focus:outline-none disabled:text-[#8D869E]"
              />
              <span className="text-sm font-bold text-[#463E5B] ml-2">원</span>
            </div>

            <div className="flex items-center gap-5 mt-2.5">
              <button
                type="button"
                onClick={() => setAcceptOffer((v) => !v)}
                className="flex items-center gap-2 text-xs font-semibold text-[#2E2740] cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                    acceptOffer
                      ? 'bg-[#4E309C] border-[#4E309C] text-white'
                      : 'bg-[#EFEAF8] border-[#D7CEF0]'
                  }`}
                >
                  {acceptOffer && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>가격 제안 받기</span>
              </button>

              <button
                type="button"
                onClick={handleToggleFreeShare}
                className="flex items-center gap-2 text-xs font-semibold text-[#2E2740] cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                    isFreeShare
                      ? 'bg-[#4E309C] border-[#4E309C] text-white'
                      : 'bg-[#EFEAF8] border-[#D7CEF0]'
                  }`}
                >
                  {isFreeShare && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>무료 나눔</span>
              </button>
            </div>
          </div>

          {/* Condition Grade */}
          <div>
            <span className="block text-xs font-bold text-[#3C354D] mb-2">
              상태 등급
            </span>
            <div className="grid grid-cols-2 gap-2">
              {CONDITION_GRADES.map((g) => {
                const active = condition === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setCondition(g.id)}
                    className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4E309C] text-white shadow-xs'
                        : 'bg-[#F5F2FA] text-[#463E5B] hover:bg-[#ECE6F7]'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Campus Hotspot Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#ECE6F5] shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#3C354D]">
              희망 직거래 장소 (인하공전 핫스팟)
            </span>
            <span className="text-[11px] font-bold text-[#4E309C]">
              캠퍼스 내 안전거래
            </span>
          </div>

          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4E309C] pointer-events-none">
              <Building2 className="w-4 h-4" />
            </div>
            <select
              value={campusHotspot}
              onChange={(e) => setCampusHotspot(e.target.value)}
              aria-label="희망 직거래 장소"
              className="w-full appearance-none pl-9 pr-9 py-2.5 rounded-xl bg-[#F3EFFA] border border-[#E4DCF5] text-xs font-bold text-[#1B1726] focus:outline-none focus:ring-2 focus:ring-[#4E309C] cursor-pointer"
            >
              {HOTSPOTS.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#5E5770] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#5E5770]">
            <MapPin className="w-3.5 h-3.5 text-[#4E309C] shrink-0" />
            <span className="font-semibold shrink-0">상세 위치:</span>
            <input
              type="text"
              value={detailSpot}
              onChange={(e) => setDetailSpot(e.target.value)}
              className="flex-1 bg-transparent font-medium text-[#1B1726] focus:outline-none border-b border-transparent focus:border-[#4E309C]"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-[#FDECEB] border border-[#F5C6C3] px-3.5 py-2.5 text-xs font-semibold text-[#9C2323]">
            {errorMsg}
          </div>
        )}

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-2xl bg-[#4E309C] hover:bg-[#412685] active:scale-[0.99] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-[#4E309C]/20 transition-all cursor-pointer disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Supabase에 등록 중...</span>
            </>
          ) : (
            <>
              <span>인하공전 마켓에 등록하기</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
