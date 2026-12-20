import type { Lang } from "../i18n";

export const faq: Record<Lang, { question: string; answer: string }[]> = {
  ko: [
    {
      question: "어떻게 결제하나요?",
      answer:
        "주문할 때 무통장 입금, 토스·카카오페이 송금, 매장 방문 결제 중에서 고를 수 있어요. 무통장 입금과 송금은 주문 후 안내되는 계좌나 링크로 보내주시면 되고, 입금이 확인되면 바로 출고합니다. 카드 번호는 사이트에 입력하지 않습니다.",
    },
    {
      question: "입금 확인은 얼마나 걸리나요?",
      answer:
        "영업시간에는 보통 30분 안에 확인합니다. 입금자명이 주문자 이름과 다르면 주문할 때 입금자명을 꼭 적어주세요. 정해진 시간 안에 입금되지 않은 주문은 자동으로 취소될 수 있어요.",
    },
    {
      question: "매장에서 바로 픽업할 수 있나요?",
      answer:
        "네. 결제 단계에서 '매장 픽업'을 고르고 용산·강남·성수 중 원하는 매장과 방문 시간을 선택하세요. 매장에서 제품을 확인한 뒤 카드나 현금으로 결제할 수도 있습니다.",
    },
    {
      question: "배송은 얼마나 걸리나요?",
      answer:
        "서울은 당일 또는 다음 날, 그 밖의 지역은 출고 후 1–2일 안에 도착합니다. ₩500,000 이상 주문은 배송비가 무료입니다.",
    },
    {
      question: "교환·반품이 되나요?",
      answer:
        "받은 날부터 14일 안에 미개봉 또는 초기 불량 제품은 교환·반품할 수 있습니다. 고객센터로 주문번호와 함께 연락주세요.",
    },
    {
      question: "현금영수증이나 세금계산서를 받을 수 있나요?",
      answer:
        "주문할 때 '현금영수증 받기'를 선택하고 휴대폰 번호나 사업자번호를 적어주세요. 세금계산서는 고객센터로 사업자등록증을 보내주시면 발행해 드립니다.",
    },
  ],
  en: [
    {
      question: "How do I pay?",
      answer:
        "At checkout choose bank transfer (무통장 입금), a Toss or KakaoPay transfer, or pay at the store. For transfers, send the amount to the account or link shown after ordering and we ship as soon as it arrives. You never enter card numbers on our site.",
    },
    {
      question: "How long does deposit confirmation take?",
      answer:
        "Usually within 30 minutes during opening hours. If the name on your transfer differs from the order, enter it as the depositor name. Orders not paid in time may be cancelled automatically.",
    },
    {
      question: "Can I pick up in store?",
      answer:
        "Yes. Choose 'Store pickup' at checkout, then pick Yongsan, Gangnam or Seongsu and a visit time. You can also check the laptop in store and pay there by card or cash.",
    },
    {
      question: "How long does delivery take?",
      answer:
        "Same or next day in Seoul, 1–2 days elsewhere in Korea after dispatch. Delivery is free on orders over ₩500,000.",
    },
    {
      question: "Can I exchange or return a laptop?",
      answer:
        "Unopened or faulty-on-arrival laptops can be exchanged or returned within 14 days. Contact support with your order number.",
    },
    {
      question: "Can I get a cash receipt or tax invoice?",
      answer:
        "Tick 'Cash receipt' at checkout and enter your mobile or business number. For a tax invoice, send your business registration to support and we'll issue one.",
    },
  ],
};
