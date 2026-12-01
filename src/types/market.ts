export type ScreenId =
  | 'onboarding'
  | 'home'
  | 'detail'
  | 'enroll'
  | 'chat'
  | 'profile'
  | 'safezone'
  | 'wishlist';

export type BottomTabId = 'home' | 'safezone' | 'chat' | 'wishlist' | 'profile';

export interface StudentProfile {
  name: string;
  studentId: string;
  department: string;
  email: string;
  mannerGpa: number;
  isVerified: boolean;
  verifiedMethod: 'webmail' | 'ocr';
  soldCount: number;
  boughtCount: number;
  praiseCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner' | 'system';
  text: string;
  time: string;
}

export interface SafeZone {
  id: string;
  name: string;
  shortName: string;
  building: string;
  description: string;
  cctvActive: boolean;
  walkMinutes: number;
  hasLocker: boolean;
  coordX: number;
  coordY: number;
}

export const CAMPUS_SAFE_ZONES: SafeZone[] = [
  {
    id: 'library',
    name: '도서관 1층 정문 앞',
    shortName: '도서관 앞 직거래',
    building: '도서관 (무인택배함/CCTV)',
    description: '도서관 1층 무인 택배/CCTV 상시 감시 구역',
    cctvActive: true,
    walkMinutes: 2,
    hasLocker: true,
    coordX: 52,
    coordY: 46,
  },
  {
    id: 'building7',
    name: '7호관 로비 실습실 앞',
    shortName: '7호관 로비 직거래',
    building: '7호관 (항공/기계/건축)',
    description: '7호관 엘리베이터 앞 벤치 · 유동인구 최다',
    cctvActive: true,
    walkMinutes: 3,
    hasLocker: false,
    coordX: 30,
    coordY: 36,
  },
  {
    id: 'student-hall',
    name: '학생회관 1층 로비 학생라운지',
    shortName: '학생회관 앞 직거래',
    building: '학생회관 (학생라운지)',
    description: '학생회관 1층 로비 카페 옆 개방형 라운지',
    cctvActive: true,
    walkMinutes: 2,
    hasLocker: true,
    coordX: 70,
    coordY: 58,
  },
  {
    id: 'cs-lab',
    name: '컴퓨터정보과 실습실 근처',
    shortName: '컴정 실습실 앞',
    building: '4호관 (컴퓨터정보과)',
    description: '4호관 2층 컴퓨터정보과 실습실 복도 앞 휴게석',
    cctvActive: true,
    walkMinutes: 1,
    hasLocker: false,
    coordX: 44,
    coordY: 70,
  },
];

export const CATEGORY_FILTERS = [
  { id: '전체', label: '전체', emoji: '' },
  { id: '전공 서적', label: '전공서적', emoji: '📚' },
  { id: '실습 기자재', label: '실습 기자재/노트북', emoji: '💻' },
  { id: '전자기기', label: '전자기기', emoji: '🎧' },
  { id: '생활/자취', label: '원룸/자취용품', emoji: '🏠' },
];

export const SAMPLE_SEED_LISTINGS = [
  {
    title: 'C언어 콘서트 개정판 (컴정 1학년 필독서)',
    price_krw: 15000,
    category: '전공 서적',
    seller_name: '컴퓨터정보과 23학번',
    campus_zone: '도서관 앞 직거래',
    urgency_badge: 'A급',
    image_url: null,
  },
  {
    title: '항공 실습용 정밀 버니어 캘리퍼스 케이스 포함',
    price_krw: 28000,
    category: '실습 기자재',
    seller_name: '항공기계과 21학번',
    campus_zone: '7호관 로비 직거래',
    urgency_badge: 'S급',
    image_url: null,
  },
  {
    title: '인하공전 야구잠바(과잠) L사이즈 세탁완료',
    price_krw: 35000,
    category: '생활/자취',
    seller_name: '조선해양과 20학번',
    campus_zone: '학생회관 앞 직거래',
    urgency_badge: '세탁완료',
    image_url: null,
  },
  {
    title: '컴퓨터정보과 1학기 자바 프로그래밍 + 필기 노트 포함',
    price_krw: 18000,
    category: '전공 서적',
    seller_name: '김*우 · 컴정 22학번',
    campus_zone: '컴퓨터정보과 실습실 근처',
    urgency_badge: '인기 · 단 1권 남음',
    image_url: null,
  },
];

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '방금 전';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}일 전`;
}

export function formatPriceKRW(price: number): string {
  if (price === 0) return '무료 나눔';
  return `${price.toLocaleString('ko-KR')}`;
}
