import type { Lang } from "../i18n";

export const terms: Record<Lang, string[]> = {
  ko: [
    "1. 약관의 동의 — 랩탑서울의 웹사이트와 서비스를 이용하면 본 이용약관과 개인정보처리방침에 동의한 것으로 봅니다.",
    "2. 회원 계정 — 회원은 아이디와 비밀번호를 안전하게 관리해야 하며, 계정 도용이 의심되면 즉시 고객센터에 알려야 합니다.",
    "3. 주문과 결제 — 주문은 무통장 입금, 토스·카카오페이 송금, 매장 방문 결제로 할 수 있습니다. 입금 확인 전까지 주문은 '결제 대기' 상태이며, 정해진 시간 안에 입금되지 않으면 취소될 수 있습니다.",
    "4. 가격과 재고 — 상품 가격과 재고는 예고 없이 바뀔 수 있습니다. 가격 표시 오류가 있으면 주문을 취소하고 전액 환불합니다.",
    "5. 배송과 픽업 — 배송 기간은 지역에 따라 다르며, 매장 픽업은 예약한 매장과 시간에 받을 수 있습니다.",
    "6. 교환·반품 — 전자상거래법에 따라 받은 날부터 14일 안에 청약 철회를 할 수 있습니다. 단, 제품을 사용하거나 훼손한 경우는 제외됩니다.",
    "7. 준거법 — 본 약관은 대한민국 법률을 따르며, 분쟁은 서울중앙지방법원을 관할 법원으로 합니다.",
  ],
  en: [
    "1. Acceptance — By using LaptopSeoul's website and services you agree to these Terms and our Privacy Policy.",
    "2. Accounts — Keep your username and password safe and tell support straight away if you think your account is being misused.",
    "3. Orders and payment — You can pay by bank transfer, Toss or KakaoPay transfer, or at the store. Orders stay 'awaiting payment' until we confirm the deposit and may be cancelled if not paid in time.",
    "4. Prices and stock — Prices and stock can change without notice. If a price is shown in error we will cancel the order and refund it in full.",
    "5. Delivery and pickup — Delivery times depend on the region. Store pickups are collected at the branch and time you booked.",
    "6. Returns — Under Korean e-commerce law you may withdraw within 14 days of receiving the product, unless it has been used or damaged.",
    "7. Governing law — These Terms follow the laws of the Republic of Korea. Disputes go to the Seoul Central District Court.",
  ],
};

/** 개인정보처리방침 (summary). Have it reviewed before launch: Korea's PIPA requires a published policy. */
export const privacy: Record<Lang, string[]> = {
  ko: [
    "1. 수집하는 정보 — 회원가입: 아이디, 휴대폰 번호, 비밀번호(암호화 저장). 주문: 받는 분 이름, 연락처, 배송 주소, 입금자명, 현금영수증 정보.",
    "2. 이용 목적 — 주문 처리, 입금 확인, 배송·매장 픽업 안내, 현금영수증 발행, 고객 문의 응대에만 사용합니다.",
    "3. 보관 기간 — 회원 정보는 탈퇴 시까지, 주문·결제 기록은 전자상거래법에 따라 5년간 보관한 뒤 파기합니다.",
    "4. 제3자 제공 — 배송 업체에 배송에 필요한 정보만 제공하며, 그 밖에는 법령에 따른 경우를 제외하고 제공하지 않습니다.",
    "5. 이용자의 권리 — 언제든 내 정보를 조회·수정하거나 삭제를 요청할 수 있습니다. 고객센터로 연락해 주세요.",
    "6. 쿠키 — 로그인 상태 유지를 위해 쿠키를 사용합니다. 브라우저 설정에서 거부할 수 있지만 일부 기능이 제한됩니다.",
    "7. 개인정보 보호책임자 — 랩탑서울 고객센터 (이메일·전화는 아래 문의하기 탭 참고).",
  ],
  en: [
    "1. What we collect — Sign-up: username, mobile number, password (stored hashed). Orders: recipient name, phone, delivery address, depositor name and cash-receipt details.",
    "2. Why — Only to process orders, confirm deposits, arrange delivery or store pickup, issue cash receipts and answer your questions.",
    "3. How long — Account details until you close your account; order and payment records for 5 years as Korean e-commerce law requires, then deleted.",
    "4. Sharing — Delivery companies get only what they need to deliver. Nothing else is shared unless the law requires it.",
    "5. Your rights — You can view, correct or ask us to delete your information at any time. Contact support.",
    "6. Cookies — We use a cookie to keep you logged in. You can block cookies in your browser, but some features will stop working.",
    "7. Privacy officer — LaptopSeoul customer support (email and phone on the Contact tab).",
  ],
};
