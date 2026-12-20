/**
 * LaptopSeoul store details shown at checkout, on receipts and in the
 * store finder. Every value can be overridden with a VITE_ variable in
 * .env (see .env.example).
 *
 * DEMO DETAILS: the defaults below look real but are made up.
 * - The business registration number deliberately fails the official
 *   checksum, so it cannot belong to a real company.
 * - The Toss / KakaoPay buttons and QR code open this site's Help page,
 *   never a real toss.me or qr.kakaopay.com account.
 * - The bank account number is invented; while DEMO_MODE is on, the payment
 *   blocks and the receipt say "don't send real payments".
 * Set the VITE_ values (and VITE_DEMO_MODE=false) before taking real orders.
 */

const env = import.meta.env;

const str = (value: string | undefined, fallback: string): string =>
  value && value.trim() ? value.trim() : fallback;

const num = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/** Must match KRW_PER_USD on the backend. */
export const KRW_PER_USD = num(env.VITE_KRW_PER_USD, 1400);
export const FREE_DELIVERY_FROM_KRW = num(env.VITE_FREE_DELIVERY_FROM_KRW, 500000);
export const DELIVERY_FEE_KRW = num(env.VITE_DELIVERY_FEE_KRW, 5000);

/** On by default: shows a one-line "demo, don't pay" notice on payment details and receipts. */
export const DEMO_MODE = (env.VITE_DEMO_MODE ?? "true").trim().toLowerCase() !== "false";

/** Where demo payment links and QR codes point: this site's own Help page. */
const DEMO_PAY_LINK = `${typeof window === "undefined" ? "" : window.location.origin}/help?tab=faq`;

export const STORE = {
  nameKo: "랩탑서울",
  nameEn: "LaptopSeoul",
  companyKo: str(env.VITE_STORE_COMPANY_KO, "랩탑서울(주)"),
  companyEn: str(env.VITE_STORE_COMPANY_EN, "LaptopSeoul Co., Ltd."),
  ceo: { ko: str(env.VITE_STORE_CEO_KO, "박지훈"), en: str(env.VITE_STORE_CEO_EN, "Park Ji-hoon") },
  email: str(env.VITE_STORE_EMAIL, "cs@laptopseoul.kr"),
  phone: str(env.VITE_STORE_PHONE, "02-6953-0417"),
  /** 214-87-63905 fails the 사업자등록번호 checksum on purpose (a valid one would end in 6). */
  businessNumber: str(env.VITE_STORE_BUSINESS_NUMBER, "214-87-63905"),
  mailOrderNumber: str(env.VITE_STORE_MAIL_ORDER_NUMBER, "제2026-서울용산-0418호"),
  hours: { ko: "매일 11:00 – 20:00", en: "Daily 11:00 – 20:00" },
};

export const BANK = {
  bankName: { ko: str(env.VITE_BANK_NAME_KO, "신한은행"), en: str(env.VITE_BANK_NAME_EN, "Shinhan Bank") },
  accountNumber: str(env.VITE_BANK_ACCOUNT_NUMBER, "140-013-582947"),
  accountHolder: str(env.VITE_BANK_ACCOUNT_HOLDER, "랩탑서울(주)"),
  /** Hours to deposit before an unpaid order is released. */
  depositWindowHours: num(env.VITE_DEPOSIT_WINDOW_HOURS, 24),
};

export const TRANSFER = {
  /** e.g. https://toss.me/yourid */
  tossLink: str(env.VITE_TOSS_TRANSFER_LINK, DEMO_PAY_LINK),
  tossId: str(env.VITE_TOSS_ID, "laptopseoul"),
  /** e.g. https://qr.kakaopay.com/xxxxxxxx */
  kakaoLink: str(env.VITE_KAKAOPAY_TRANSFER_LINK, DEMO_PAY_LINK),
};

export interface Branch {
  id: "yongsan" | "gangnam" | "seongsu";
  name: { ko: string; en: string };
  address: { ko: string; en: string };
  note: { ko: string; en: string };
  /** Search text for map links. */
  mapQuery: string;
}

export const BRANCHES: Branch[] = [
  {
    id: "yongsan",
    name: { ko: "용산 플래그십", en: "Yongsan Flagship" },
    address: {
      ko: str(env.VITE_BRANCH_YONGSAN_ADDRESS_KO, "서울 용산구 청파로 74, 용산디지털타워 2층"),
      en: str(env.VITE_BRANCH_YONGSAN_ADDRESS_EN, "2F Yongsan Digital Tower, 74 Cheongpa-ro, Yongsan-gu, Seoul"),
    },
    note: { ko: "용산역 3번 출구 도보 5분", en: "5 min walk from Yongsan Stn. exit 3" },
    mapQuery: "용산전자상가",
  },
  {
    id: "gangnam",
    name: { ko: "강남 쇼룸", en: "Gangnam Showroom" },
    address: {
      ko: str(env.VITE_BRANCH_GANGNAM_ADDRESS_KO, "서울 강남구 테헤란로 8길 21, 한빛빌딩 1층"),
      en: str(env.VITE_BRANCH_GANGNAM_ADDRESS_EN, "1F Hanbit Bldg., 21 Teheran-ro 8-gil, Gangnam-gu, Seoul"),
    },
    note: { ko: "강남역 11번 출구 도보 3분", en: "3 min walk from Gangnam Stn. exit 11" },
    mapQuery: "강남역",
  },
  {
    id: "seongsu",
    name: { ko: "성수 스튜디오", en: "Seongsu Studio" },
    address: {
      ko: str(env.VITE_BRANCH_SEONGSU_ADDRESS_KO, "서울 성동구 연무장7길 13, 성수에이스 1층"),
      en: str(env.VITE_BRANCH_SEONGSU_ADDRESS_EN, "1F Seongsu Ace, 13 Yeonmujang 7-gil, Seongdong-gu, Seoul"),
    },
    note: { ko: "성수역 4번 출구 도보 7분", en: "7 min walk from Seongsu Stn. exit 4" },
    mapQuery: "성수역",
  },
];

export const findBranch = (id?: string): Branch | undefined =>
  BRANCHES.find((branch) => branch.id === id);

/** Pickup windows offered at checkout. */
export const PICKUP_SLOTS = ["11:00 – 14:00", "14:00 – 17:00", "17:00 – 20:00"];
