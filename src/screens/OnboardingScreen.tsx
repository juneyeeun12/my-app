import React, { useEffect, useRef, useState } from 'react';
import {
  Mail,
  IdCard,
  ShieldCheck,
  Clock,
  Camera,
  ArrowRight,
  Lock,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { StudentProfile } from '../types/market';

interface OnboardingScreenProps {
  profile: StudentProfile;
  onComplete: (updated: StudentProfile) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  profile,
  onComplete,
}) => {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>('webmail');
  const [portalId, setPortalId] = useState(profile.studentId || '20231234');
  const [otpDigits, setOtpDigits] = useState<string[]>(['8', '4', '9', '2', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(174); // 02:54
  const [ocrFileName, setOcrFileName] = useState<string | null>(null);
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const ocrInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleResend = () => {
    setSecondsLeft(180);
    setOtpDigits(['8', '4', '9', '2', '1', '7']);
    setStatusMessage(`${portalId || '20231234'}@itc.ac.kr 로 인증번호가 재전송되었습니다.`);
    window.setTimeout(() => setStatusMessage(null), 3200);
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOcrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOcrPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    setStatusMessage('모바일 학생증 OCR 자동 인식이 완료되었습니다. (컴퓨터정보과 · 재학생)');
  };

  const handleSubmit = () => {
    const cleanId = portalId.trim() || '20231234';
    onComplete({
      ...profile,
      studentId: cleanId,
      email: `${cleanId}@itc.ac.kr`,
      isVerified: true,
      verifiedMethod: authTab,
    });
  };

  return (
    <div className="flex-1 overflow-y-auto phone-scroll bg-[#F6F3FB] px-4 pt-3 pb-6">
      {/* Top School Badge Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-[#EAE2FA] border border-[#DDD2F7] flex items-center justify-center shrink-0 text-[#4E309C] shadow-xs">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAE2FA] text-[#4E309C] text-[11px] font-bold tracking-tight">
            인하공업전문대학 공식 학우 커뮤니티 마켓
          </span>
          <p className="text-xs text-[#6B647D] mt-1 font-medium">안심 캠퍼스 라이프</p>
        </div>
      </div>

      {/* Hero Headline */}
      <div className="mb-4">
        <h1 className="text-[22px] leading-[1.32] font-extrabold text-[#1B1726] tracking-tight">
          오직 인하공전 학우들만 모인
          <br />
          <span className="text-[#4E309C]">100% 안전 직거래</span>
        </h1>
        <p className="text-[12.5px] leading-relaxed text-[#5E5770] mt-2">
          인하공전 웹메일(@itc.ac.kr) 또는 모바일 학생증으로 30초 만에 간편 인증하고 시작하세요.
        </p>
      </div>

      {/* Trust Guarantee Card */}
      <div className="rounded-2xl bg-[#EFE9FA] border border-[#E2D8F7] p-3.5 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-xs text-[#8C6500]">
          <ShieldCheck className="w-5 h-5 fill-[#FDE598] text-[#785300]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[13px] font-bold text-[#1B1726]">외부 업체 및 사기 0%</span>
            <span className="px-2 py-0.5 rounded-md bg-[#FDE598] text-[#6E4E00] text-[10px] font-bold whitespace-nowrap">
              신뢰 지수 100% 보장
            </span>
          </div>
          <p className="text-[11px] text-[#5E5770] mt-0.5 truncate">
            검증된 6,500명 재학 동문과 비대면·대면 안심 거래
          </p>
        </div>
      </div>

      {/* Main Verification Card */}
      <div className="bg-white rounded-3xl p-4 border border-[#EBE5F5] shadow-xs mb-4">
        {/* Segmented Auth Method Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFEAF8] mb-4">
          <button
            type="button"
            onClick={() => setAuthTab('webmail')}
            className={`min-h-[38px] px-2 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              authTab === 'webmail'
                ? 'bg-[#4E309C] text-white shadow-xs'
                : 'text-[#5E5770] hover:text-[#1B1726]'
            }`}
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>웹메일 인증 (@itc.ac.kr)</span>
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('ocr')}
            className={`min-h-[38px] px-2 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              authTab === 'ocr'
                ? 'bg-[#4E309C] text-white shadow-xs'
                : 'text-[#5E5770] hover:text-[#1B1726]'
            }`}
          >
            <IdCard className="w-3.5 h-3.5 shrink-0" />
            <span>모바일 학생증 OCR</span>
          </button>
        </div>

        {authTab === 'webmail' && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="portal-id" className="text-xs font-semibold text-[#3C354D]">
                인하공전 포털 아이디
              </label>
              <span className="text-[11px] font-semibold text-[#4E309C]">학번 권장</span>
            </div>

            <div className="flex items-center gap-1.5 bg-[#F5F2FB] rounded-xl p-1.5 border border-[#E8E1F5]">
              <input
                id="portal-id"
                type="text"
                value={portalId}
                onChange={(e) => setPortalId(e.target.value)}
                placeholder="20231234"
                className="flex-1 min-w-0 bg-transparent px-2 py-1.5 text-[13.5px] font-bold text-[#1B1726] focus:outline-none tabular-nums"
              />
              <span className="px-2 py-1.5 rounded-lg bg-[#EAE2FA] text-[#4E309C] text-xs font-bold shrink-0">
                @itc.ac.kr
              </span>
              <button
                type="button"
                onClick={handleResend}
                className="px-3 py-1.5 rounded-lg bg-[#4E309C] hover:bg-[#3F2582] text-white text-xs font-bold shrink-0 transition-colors cursor-pointer"
              >
                재전송
              </button>
            </div>

            {/* 6-digit OTP */}
            <div className="flex items-center justify-between mt-3.5 mb-2">
              <span className="text-xs font-semibold text-[#3C354D]">
                이메일로 전송된 6자리 인증번호
              </span>
              <span className="flex items-center gap-1 text-xs font-bold text-[#C83232] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {formatTimer(secondsLeft)}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  placeholder="·"
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  aria-label={`인증번호 ${idx + 1}번째 자리`}
                  className={`h-11 rounded-xl text-center text-base font-extrabold tabular-nums transition-all focus:outline-none focus:ring-2 focus:ring-[#4E309C] ${
                    digit
                      ? 'bg-[#EDE9F5] text-[#1B1726] border border-[#DDD4F0]'
                      : 'bg-[#F5F2FA] text-[#4E309C] border border-[#E6E0F2]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between mt-2.5 text-[11px]">
              <span className="text-[#78708B]">웹메일 수신함 및 스팸함을 확인하세요.</span>
              <button
                type="button"
                onClick={handleResend}
                className="font-bold text-[#4E309C] underline underline-offset-2 cursor-pointer"
              >
                인증 메일 재전송
              </button>
            </div>
          </div>
        )}

        {/* Mobile Student ID OCR Card */}
        <div className="rounded-2xl bg-[#F6F3FB] border border-[#EAE2F8] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B1726]">
              <IdCard className="w-4 h-4 text-[#4E309C]" />
              <span>모바일 학생증 OCR 빠른 인증</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#FDE598] text-[#6E4E00] text-[10px] font-bold shrink-0">
              1분 자동승인
            </span>
          </div>

          <input
            ref={ocrInputRef}
            type="file"
            accept="image/*"
            onChange={handleOcrFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => ocrInputRef.current?.click()}
            className="w-full rounded-xl border border-dashed border-[#D3C6EF] bg-white hover:bg-[#FAF8FE] py-4 px-3 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
          >
            {ocrPreviewUrl ? (
              <div className="flex items-center gap-2.5 text-left w-full justify-center">
                <img
                  src={ocrPreviewUrl}
                  alt="모바일 학생증 미리보기"
                  className="w-10 h-10 rounded-lg object-cover border border-[#DDD3F3]"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#4E309C] flex items-center gap-1 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    {ocrFileName}
                  </p>
                  <p className="text-[10.5px] text-[#6B647D]">
                    컴퓨터정보과 · {portalId || '20231234'} 인증 준비 완료
                  </p>
                </div>
              </div>
            ) : (
              <>
                <Camera className="w-6 h-6 text-[#4E309C] mb-1.5" />
                <span className="text-xs font-semibold text-[#2E2740]">
                  스마트캠퍼스 앱 모바일 학생증 캡처본 업로드
                </span>
                <span className="text-[10.5px] text-[#847C99] mt-0.5">
                  JPG, PNG 파일 지원 · 신분증 마스킹 자동 처리
                </span>
              </>
            )}
          </button>
        </div>

        {statusMessage && (
          <p className="mt-3 text-[11.5px] font-semibold text-[#4E309C] bg-[#F1ECFC] rounded-xl px-3 py-2">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={handleSubmit}
        className="w-full min-h-[48px] rounded-2xl bg-[#4E309C] hover:bg-[#412685] active:scale-[0.99] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-[#4E309C]/20 transition-all cursor-pointer"
      >
        <span>인하공전 재학생 인증 완료하고 시작하기</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Footer Note */}
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] text-[#7D7590]">
        <Lock className="w-3 h-3 shrink-0" />
        <span>개인정보는 암호화되며 학생 인증 목적으로만 안전하게 사용됩니다.</span>
      </p>
    </div>
  );
};
