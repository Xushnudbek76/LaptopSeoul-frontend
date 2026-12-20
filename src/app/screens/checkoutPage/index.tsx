import { type FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import SendToMobileOutlinedIcon from "@mui/icons-material/SendToMobileOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import type { CartItem } from "../../../lib/types/cart";
import type { CheckoutInput } from "../../../lib/types/orders";
import { FulfillmentType, PaymentMethod } from "../../../lib/enums/order.enum";
import { BRANCHES, FREE_DELIVERY_FROM_KRW, PICKUP_SLOTS, type Branch } from "../../../lib/store";
import { deliveryFeeKrw, formatUsd, krwToUsd, usdToKrw } from "../../../lib/money";
import { resolveAssetUrl } from "../../../lib/config";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";
import OrderService from "../../services/OrderService";
import "../../../css/checkout.css";
import { fallbackImage } from "../../../lib/fallbackImage";

interface CheckoutPageProps {
  cartItems: CartItem[];
  onClearCart: () => void;
  onRequireLogin: () => void;
}

const PHONE_RE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;

/** The next seven days, starting tomorrow, as YYYY-MM-DD in local time. */
const pickupDates = (): string[] =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index + 1);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  });

export default function CheckoutPage({ cartItems, onClearCart, onRequireLogin }: CheckoutPageProps) {
  const navigate = useNavigate();
  const { authMember, setOrderBuilder } = useGlobals();
  const { t, lang, krw, currency } = useShop();

  const dates = useMemo(pickupDates, []);
  const [name, setName] = useState(authMember?.memberNick ?? "");
  const [phone, setPhone] = useState(authMember?.memberPhone ?? "");
  const [fulfillment, setFulfillment] = useState<FulfillmentType>(FulfillmentType.DELIVERY);
  const [address, setAddress] = useState(authMember?.memberAddress ?? "");
  const [note, setNote] = useState("");
  const [branchId, setBranchId] = useState<Branch["id"]>(BRANCHES[0].id);
  const [pickupDate, setPickupDate] = useState(dates[0]);
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[1]);
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
  const [depositor, setDepositor] = useState("");
  const [wantsReceipt, setWantsReceipt] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [tried, setTried] = useState(false);

  const pickup = fulfillment === FulfillmentType.PICKUP;
  const subtotal = cartItems.reduce(
    (sum, item) => sum + usdToKrw(item.laptopPrice) * (item.quantity ?? 1),
    0,
  );
  const delivery = deliveryFeeKrw(subtotal, pickup);
  const total = subtotal + delivery;

  const chooseFulfillment = (next: FulfillmentType) => {
    setFulfillment(next);
    if (next === FulfillmentType.DELIVERY && method === PaymentMethod.STORE_PICKUP) {
      setMethod(PaymentMethod.BANK_TRANSFER);
    }
  };

  const chooseMethod = (next: PaymentMethod) => {
    setMethod(next);
    if (next === PaymentMethod.STORE_PICKUP) setFulfillment(FulfillmentType.PICKUP);
  };

  const errors = {
    name: !name.trim(),
    phone: !PHONE_RE.test(phone.trim()),
    address: !pickup && !address.trim(),
    receipt: wantsReceipt && !receiptNumber.trim(),
    agree: !agreed,
  };
  const invalid = Object.values(errors).some(Boolean);
  const show = (field: keyof typeof errors) => tried && errors[field];

  if (!authMember) {
    return (
      <main className="ls-page">
        <div className="xl-container ls-checkout-gate">
          <LockOutlinedIcon className="ls-checkout-gate__icon" />
          <h1>{t("checkout.loginTitle")}</h1>
          <p>{t("checkout.loginCopy")}</p>
          <button type="button" className="xl-btn xl-btn--red" onClick={onRequireLogin}>
            {t("nav.login")}
          </button>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="ls-page">
        <div className="xl-container ls-checkout-gate">
          <h1>{t("checkout.empty")}</h1>
          <button type="button" className="xl-btn xl-btn--red" onClick={() => navigate("/laptops")}>
            {t("cart.browse")}
          </button>
        </div>
      </main>
    );
  }

  const branch = BRANCHES.find((entry) => entry.id === branchId) ?? BRANCHES[0];
  const dateLabel = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US", {
      month: "short",
      day: "numeric",
      weekday: "short",
    });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (invalid) {
      toast.error(t("checkout.fill"));
      return;
    }

    const input: CheckoutInput = {
      items: cartItems.map((item) => ({
        itemId: item._id,
        itemQuantity: item.quantity,
        itemPrice: item.laptopPrice,
      })),
      paymentMethod: method,
      fulfillmentType: fulfillment,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      shippingAddress: pickup ? undefined : address.trim(),
      pickupBranch: pickup ? branch.id : undefined,
      pickupSchedule: pickup ? `${pickupDate} ${pickupSlot}` : undefined,
      depositorName: method === PaymentMethod.STORE_PICKUP ? undefined : depositor.trim() || name.trim(),
      cashReceiptPhone: wantsReceipt ? receiptNumber.trim() : undefined,
      orderNote: note.trim() || undefined,
    };

    try {
      setSubmitting(true);
      const order = await new OrderService().createOrder(input);
      onClearCart();
      setOrderBuilder(new Date());
      navigate(`/checkout/complete/${order._id}`, { replace: true });
    } catch (error) {
      console.log(error);
      toast.error(t("checkout.failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const methods = [
    {
      id: PaymentMethod.BANK_TRANSFER,
      Icon: AccountBalanceOutlinedIcon,
      title: t("checkout.method.bank"),
      note: t("checkout.method.bankNote"),
    },
    {
      id: PaymentMethod.TOSS_DIRECT,
      Icon: SendToMobileOutlinedIcon,
      title: t("checkout.method.toss"),
      note: t("checkout.method.tossNote"),
    },
    {
      id: PaymentMethod.STORE_PICKUP,
      Icon: PaymentsOutlinedIcon,
      title: t("checkout.method.store"),
      note: t("checkout.method.storeNote"),
    },
  ];

  return (
    <main className="ls-page">
      <div className="xl-container">
        <header className="ls-page__head">
          <h1 className="ls-page__title">{t("checkout.title")}</h1>
          <span className="ls-secure">
            <LockOutlinedIcon fontSize="inherit" /> {t("checkout.secure")}
          </span>
        </header>

        <form className="ls-checkout" onSubmit={submit} noValidate>
          <div className="ls-checkout__main">
            <section className="ls-card">
              <h2 className="ls-card__title">
                <span className="ls-step">1</span> {t("checkout.step.info")}
              </h2>
              <div className="ls-grid-2">
                <label className={`ls-field${show("name") ? " has-error" : ""}`}>
                  <span>{t("checkout.name")} *</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    maxLength={60}
                  />
                </label>
                <label className={`ls-field${show("phone") ? " has-error" : ""}`}>
                  <span>{t("checkout.phone")} *</span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t("checkout.phonePh")}
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={14}
                  />
                </label>
              </div>
            </section>

            <section className="ls-card">
              <h2 className="ls-card__title">
                <span className="ls-step">2</span> {t("checkout.step.receive")}
              </h2>
              <div className="ls-options ls-options--2" role="radiogroup">
                {[
                  {
                    id: FulfillmentType.DELIVERY,
                    Icon: LocalShippingOutlinedIcon,
                    title: t("checkout.delivery"),
                    note: t("checkout.deliveryNote"),
                  },
                  {
                    id: FulfillmentType.PICKUP,
                    Icon: StorefrontOutlinedIcon,
                    title: t("checkout.pickup"),
                    note: t("checkout.pickupNote"),
                  },
                ].map(({ id, Icon, title, note: optionNote }) => (
                  <label key={id} className={`ls-option${fulfillment === id ? " is-on" : ""}`}>
                    <input
                      type="radio"
                      name="fulfillment"
                      checked={fulfillment === id}
                      onChange={() => chooseFulfillment(id)}
                    />
                    <Icon className="ls-option__icon" />
                    <span className="ls-option__title">{title}</span>
                    <span className="ls-option__note">{optionNote}</span>
                  </label>
                ))}
              </div>

              {!pickup ? (
                <div className="ls-stack">
                  <label className={`ls-field${show("address") ? " has-error" : ""}`}>
                    <span>{t("checkout.address")} *</span>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t("checkout.addressPh")}
                      autoComplete="street-address"
                      maxLength={300}
                    />
                  </label>
                  <label className="ls-field">
                    <span>{t("checkout.note")}</span>
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={t("checkout.notePh")}
                      maxLength={200}
                    />
                  </label>
                </div>
              ) : (
                <div className="ls-stack">
                  <span className="ls-field__label">{t("checkout.branch")}</span>
                  <div className="ls-options ls-options--3" role="radiogroup">
                    {BRANCHES.map((entry) => (
                      <label
                        key={entry.id}
                        className={`ls-option ls-option--compact${branchId === entry.id ? " is-on" : ""}`}
                      >
                        <input
                          type="radio"
                          name="branch"
                          checked={branchId === entry.id}
                          onChange={() => setBranchId(entry.id)}
                        />
                        <span className="ls-option__title">{entry.name[lang]}</span>
                        <span className="ls-option__note">{entry.address[lang]}</span>
                      </label>
                    ))}
                  </div>
                  <div className="ls-grid-2">
                    <label className="ls-field">
                      <span>{t("checkout.date")}</span>
                      <select value={pickupDate} onChange={(e) => setPickupDate(e.target.value)}>
                        {dates.map((iso) => (
                          <option key={iso} value={iso}>
                            {dateLabel(iso)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="ls-field">
                      <span>{t("checkout.slot")}</span>
                      <select value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
                        {PICKUP_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              )}
            </section>

            <section className="ls-card">
              <h2 className="ls-card__title">
                <span className="ls-step">3</span> {t("checkout.step.pay")}
              </h2>
              <div className="ls-options ls-options--3" role="radiogroup">
                {methods.map(({ id, Icon, title, note: optionNote }) => (
                  <label key={id} className={`ls-option${method === id ? " is-on" : ""}`}>
                    <input
                      type="radio"
                      name="method"
                      checked={method === id}
                      onChange={() => chooseMethod(id)}
                    />
                    <Icon className="ls-option__icon" />
                    <span className="ls-option__title">{title}</span>
                    <span className="ls-option__note">{optionNote}</span>
                  </label>
                ))}
              </div>

              {method !== PaymentMethod.STORE_PICKUP && (
                <div className="ls-stack">
                  <label className="ls-field">
                    <span>{t("checkout.depositor")}</span>
                    <input
                      value={depositor}
                      onChange={(e) => setDepositor(e.target.value)}
                      placeholder={name || t("checkout.depositorPh")}
                      maxLength={60}
                    />
                    <small>{t("checkout.depositorHint")}</small>
                  </label>
                  <label className="ls-check">
                    <input
                      type="checkbox"
                      checked={wantsReceipt}
                      onChange={(e) => setWantsReceipt(e.target.checked)}
                    />
                    {t("checkout.cashReceipt")}
                  </label>
                  {wantsReceipt && (
                    <label className={`ls-field${show("receipt") ? " has-error" : ""}`}>
                      <span>{t("checkout.cashReceiptPh")} *</span>
                      <input
                        value={receiptNumber}
                        onChange={(e) => setReceiptNumber(e.target.value)}
                        inputMode="numeric"
                        maxLength={20}
                      />
                    </label>
                  )}
                </div>
              )}
              <p className="ls-muted-note">{t("checkout.pgOff")}</p>
            </section>
          </div>

          <aside className="ls-checkout__side">
            <div className="ls-card ls-summary">
              <h2 className="ls-card__title">{t("checkout.summary")}</h2>
              <ul className="ls-summary__items">
                {cartItems.map((item) => (
                  <li key={item._id}>
                    <img onError={fallbackImage} src={resolveAssetUrl(item.laptopImages?.[0])} alt="" />
                    <span className="ls-summary__name">
                      {item.laptopName}
                      <small>× {item.quantity}</small>
                    </span>
                    <span className="ls-summary__price">
                      {krw(usdToKrw(item.laptopPrice) * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="ls-summary__rows">
                <div>
                  <dt>{t("checkout.subtotal")}</dt>
                  <dd>{krw(subtotal)}</dd>
                </div>
                <div>
                  <dt>{t("checkout.shipping")}</dt>
                  <dd>{delivery === 0 ? t("checkout.free") : krw(delivery)}</dd>
                </div>
                <div className="ls-summary__total">
                  <dt>{t("checkout.total")}</dt>
                  <dd>
                    {krw(total)}
                    {currency === "USD" && <small>≈ {formatUsd(krwToUsd(total))}</small>}
                  </dd>
                </div>
              </dl>
              {!pickup && delivery > 0 && (
                <p className="ls-muted-note">
                  {t("checkout.freeFrom", { amount: krw(FREE_DELIVERY_FROM_KRW) })}
                </p>
              )}
              <label className={`ls-check${show("agree") ? " has-error" : ""}`}>
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                {t("checkout.agree")}
              </label>
              <button type="submit" className="xl-btn xl-btn--red xl-btn--block xl-btn--lg" disabled={submitting}>
                {submitting ? t("checkout.placing") : t("checkout.place", { amount: krw(total) })}
              </button>
              <p className="ls-muted-note">{t("checkout.krwNote")}</p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}
