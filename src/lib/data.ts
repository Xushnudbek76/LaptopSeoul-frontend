import type { Lang } from "./i18n";

type Text = Record<Lang, string>;

export interface NewsItem {
  img: string;
  title: Text;
  desc: Text;
  date: Text;
  location: Text;
}

export const plans: NewsItem[] = [
  {
    img: "https://picsum.photos/seed/laptopseoul-yongsan/600/400",
    title: { ko: "용산 게이밍 노트북 체험전", en: "Yongsan Gaming Laptop Showcase" },
    desc: {
      ko: "최신 게이밍 노트북을 직접 플레이해 보고, 현장 구매 고객에게는 쿨링 패드를 드립니다.",
      en: "Play the newest gaming laptops hands-on. Buy on the day and take home a free cooling pad.",
    },
    date: { ko: "2026년 12월 20일", en: "Dec 20, 2026" },
    location: { ko: "용산 플래그십", en: "Yongsan Flagship" },
  },
  {
    img: "https://picsum.photos/seed/laptopseoul-gangnam/600/400",
    title: { ko: "강남 비즈니스 울트라북 데이", en: "Gangnam Business Ultrabook Day" },
    desc: {
      ko: "가볍고 오래가는 업무용 노트북을 비교해 보세요. 법인 구매 상담도 함께 진행합니다.",
      en: "Compare light, long-lasting work laptops, with advice on company purchases.",
    },
    date: { ko: "2026년 12월 23일", en: "Dec 23, 2026" },
    location: { ko: "강남 쇼룸", en: "Gangnam Showroom" },
  },
  {
    img: "https://picsum.photos/seed/laptopseoul-seongsu/600/400",
    title: { ko: "성수 크리에이터 나잇", en: "Seongsu Creator Night" },
    desc: {
      ko: "영상·디자인 작업용 노트북 세팅 노하우를 크리에이터에게 직접 들어보세요.",
      en: "Creators share how they set up laptops for video and design work.",
    },
    date: { ko: "2026년 12월 27일", en: "Dec 27, 2026" },
    location: { ko: "성수 스튜디오", en: "Seongsu Studio" },
  },
  {
    img: "https://picsum.photos/seed/laptopseoul-students/600/400",
    title: { ko: "신학기 학생 노트북 페어", en: "New Semester Student Fair" },
    desc: {
      ko: "학생증을 보여주시면 학생 할인과 무료 초기 세팅을 제공합니다.",
      en: "Show your student ID for student pricing and free setup.",
    },
    date: { ko: "2026년 12월 30일", en: "Dec 30, 2026" },
    location: { ko: "서울 전 지점", en: "All Seoul branches" },
  },
];
