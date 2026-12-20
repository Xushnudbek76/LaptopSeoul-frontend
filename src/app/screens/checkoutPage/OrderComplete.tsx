import { useEffect, useState } from "react";
import LoginGate from "../../components/shop/LoginGate";
import { useNavigate, useParams } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { QRCodeSVG } from "qrcode.react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import type { Order } from "../../../lib/types/orders";
import type { TKey } from "../../../lib/i18n";
import { PaymentMethod, PaymentStatus, FulfillmentType } from "../../../lib/enums/order.enum";
import { BANK, DEMO_MODE, STORE, TRANSFER, findBranch } from "../../../lib/store";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";
import { formatKrw, formatUsd } from "../../../lib/money";
import OrderService from "../../services/OrderService";
import "../../../css/checkout.css";

function CopyRow({ label, value, copyValue }: { label: string; value: string; copyValue?: string }) {
  const { t } = useShop();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue ?? value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="ls-pay__row">
      <dt>{label}</dt>
      <dd>
        <span className="ls-pay__value">{value}</span>
        <button type="button" className="ls-copy" onClick={copy} aria-label={`${t("invoice.copy")} ${label}`}>
          <ContentCopyIcon fontSize="inherit" />
          {copied ? t("invoice.copied") : t("invoice.copy")}
        </button>
      </dd>
    </div>
  );
}

export default function OrderCompletePage({ onRequireLogin }: { onRequireLogin?: () => void }) {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { authMember } = useGlobals();
  const { t, lang } = useShop();
  const [result, setResult] = useState<{ id: string; order: Order | null } | null>(null);

  useEffect(() => {
    if (!orderId || !authMember) return;
    let active = true;
    new OrderService()
      .getMyOrder(orderId)
      .then((data) => active && setResult({ id: orderId, order: data }))
      .catch((error) => {
        console.log(error);
        if (active) setResult({ id: orderId, order: null });
      });
    return () => {
      active = false;
    };
  }, [orderId, authMember]);

  const loading = Boolean(orderId && authMember) && result?.id !== orderId;
  const order = result?.id === orderId ? result.order : null;

  if (!authMember) {
    return <LoginGate copy="gate.order" onLogin={onRequireLogin} />;
  }

  if (loading) {
    return (
      <main className="ls-page ls-page--center">
        <CircularProgress />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="ls-page">
        <div className="xl-container ls-checkout-gate">
          <h1>{t("invoice.notFound")}</h1>
          <button type="button" className="xl-btn xl-btn--red" onClick={() => navigate("/orders")}>
            {t("invoice.orders")}
          </button>
        </div>
      </main>
    );
  }

  // Invoices always show the currency the order was charged in.
  const charged = (amount: number) =>
    order.orderCurrency === "KRW" ? formatKrw(amount) : formatUsd(amount);
  const code = order.orderCode ?? `#${order._id.slice(-8).toUpperCase()}`;
  const branch = findBranch(order.pickupBranch);
  const method = order.paymentMethod ?? PaymentMethod.BANK_TRANSFER;
  const status = order.paymentStatus ?? PaymentStatus.AWAITING_DEPOSIT;
  const needsPayment = status === PaymentStatus.AWAITING_DEPOSIT;
  const subtotal = order.orderTotal - order.orderDelivery;
  const orderedAt = new Date(order.createdAt).toLocaleString(lang === "ko" ? "ko-KR" : "en-US");
  const amountDigits = String(Math.round(order.orderTotal));

  return (
    <main className="ls-page">
      <div className="xl-container ls-complete">
        <header className="ls-complete__head ls-no-print">
          <CheckCircleIcon className="ls-complete__icon" />
          <div>
            <h1 className="ls-page__title">{t("invoice.thanks")}</h1>
            <p className="ls-complete__meta">
              {t("invoice.code")} <strong className="xl-mono">{code}</strong> · {orderedAt}
            </p>
          </div>
        </header>

        {needsPayment && method === PaymentMethod.BANK_TRANSFER && (
          <section className="ls-card ls-pay ls-no-print">
            <h2 className="ls-card__title">{t("invoice.payBank")}</h2>
            {DEMO_MODE && <p className="ls-demo-note">{t("demo.noPayment")}</p>}
            <dl className="ls-pay__rows">
              <div className="ls-pay__row">
                <dt>{t("invoice.bank")}</dt>
                <dd>
                  <span className="ls-pay__value">{BANK.bankName[lang]}</span>
                </dd>
              </div>
              <CopyRow
                label={t("invoice.account")}
                value={BANK.accountNumber}
                copyValue={BANK.accountNumber.replace(/-/g, "")}
              />
              <div className="ls-pay__row">
                <dt>{t("invoice.holder")}</dt>
                <dd>
                  <span className="ls-pay__value">{BANK.accountHolder}</span>
                </dd>
              </div>
              <CopyRow label={t("invoice.amount")} value={charged(order.orderTotal)} copyValue={amountDigits} />
              {order.depositorName && (
                <div className="ls-pay__row">
                  <dt>{t("invoice.depositor")}</dt>
                  <dd>
                    <span className="ls-pay__value">{order.depositorName}</span>
                  </dd>
                </div>
              )}
            </dl>
            <p className="ls-muted-note">
              {t("invoice.payBankDue", { hours: BANK.depositWindowHours })} {t("invoice.next")}
            </p>
          </section>
        )}

        {needsPayment && method === PaymentMethod.TOSS_DIRECT && (
          <section className="ls-card ls-pay ls-no-print">
            <h2 className="ls-card__title">{t("invoice.payToss")}</h2>
            {DEMO_MODE && <p className="ls-demo-note">{t("demo.noPayment")}</p>}
            <div className="ls-pay__toss">
              <figure className="ls-qr">
                <QRCodeSVG value={TRANSFER.tossLink} size={168} marginSize={2} />
                <figcaption>{t("invoice.qr")}</figcaption>
              </figure>
              <div className="ls-pay__toss-body">
                <dl className="ls-pay__rows">
                  <CopyRow label={t("invoice.amount")} value={charged(order.orderTotal)} copyValue={amountDigits} />
                  <CopyRow label={t("invoice.code")} value={code} />
                  <div className="ls-pay__row">
                    <dt>{t("invoice.tossId")}</dt>
                    <dd>
                      <span className="ls-pay__value">{TRANSFER.tossId}</span>
                    </dd>
                  </div>
                </dl>
                <p className="ls-muted-note">{t("invoice.payTossNote")}</p>
                <div className="ls-pay__links">
                  <a className="xl-btn xl-btn--toss" href={TRANSFER.tossLink} target="_blank" rel="noopener noreferrer">
                    {t("invoice.tossOpen")} <NorthEastIcon fontSize="inherit" />
                  </a>
                  <a className="xl-btn xl-btn--kakao" href={TRANSFER.kakaoLink} target="_blank" rel="noopener noreferrer">
                    {t("invoice.kakaoOpen")} <NorthEastIcon fontSize="inherit" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {status === PaymentStatus.PAY_AT_STORE && (
          <section className="ls-card ls-pay ls-no-print">
            <h2 className="ls-card__title">{t("invoice.payStore")}</h2>
            <dl className="ls-pay__rows">
              <div className="ls-pay__row">
                <dt>{t("invoice.branch")}</dt>
                <dd>
                  <span className="ls-pay__value">
                    {branch ? `${branch.name[lang]} · ${branch.address[lang]}` : order.pickupBranch}
                  </span>
                </dd>
              </div>
              {order.pickupSchedule && (
                <div className="ls-pay__row">
                  <dt>{t("invoice.schedule")}</dt>
                  <dd>
                    <span className="ls-pay__value">{order.pickupSchedule}</span>
                  </dd>
                </div>
              )}
              <div className="ls-pay__row">
                <dt>{t("invoice.amount")}</dt>
                <dd>
                  <span className="ls-pay__value">{charged(order.orderTotal)}</span>
                </dd>
              </div>
            </dl>
            <p className="ls-muted-note">
              {t("invoice.payStoreNote")} {t("invoice.nextStore")}
            </p>
          </section>
        )}

        <section className="ls-card ls-receipt ls-print" aria-labelledby="receipt-heading">
          <div className="ls-receipt__head">
            <div>
              <h2 id="receipt-heading" className="ls-card__title">
                {t("invoice.receipt")}
              </h2>
              <p className="xl-mono">{code}</p>
            </div>
            <div className="ls-receipt__seller">
              <strong>
                {STORE.nameKo} {STORE.nameEn}
              </strong>
              <span>{lang === "ko" ? STORE.companyKo : STORE.companyEn}</span>
              <span>
                {t("invoice.bizNo")} {STORE.businessNumber}
              </span>
              <span>{STORE.phone}</span>
            </div>
          </div>
          {DEMO_MODE && <p className="ls-demo-note">{t("demo.noPayment")}</p>}

          <dl className="ls-receipt__meta">
            <div>
              <dt>{t("invoice.date")}</dt>
              <dd>{orderedAt}</dd>
            </div>
            <div>
              <dt>{t("invoice.customer")}</dt>
              <dd>
                {order.customerName} · {order.customerPhone}
              </dd>
            </div>
            <div>
              <dt>
                {order.fulfillmentType === FulfillmentType.PICKUP ? t("invoice.pickupAt") : t("invoice.shipTo")}
              </dt>
              <dd>
                {order.fulfillmentType === FulfillmentType.PICKUP
                  ? `${branch?.name[lang] ?? order.pickupBranch} · ${order.pickupSchedule ?? ""}`
                  : order.shippingAddress}
              </dd>
            </div>
            <div>
              <dt>{t("invoice.method")}</dt>
              <dd>{t(`pay.${method}` as TKey)}</dd>
            </div>
            <div>
              <dt>{t("invoice.status")}</dt>
              <dd>
                <span className={`ls-status ls-status--${status.toLowerCase()}`}>
                  {t(`payStatus.${status}` as TKey)}
                </span>
              </dd>
            </div>
          </dl>

          <table className="ls-receipt__table">
            <thead>
              <tr>
                <th>{t("invoice.item")}</th>
                <th>{t("invoice.qty")}</th>
                <th>{t("invoice.price")}</th>
                <th>{t("invoice.lineTotal")}</th>
              </tr>
            </thead>
            <tbody>
              {order.orderItems.map((line) => {
                const laptop = order.itemData?.find((item) => item._id === line.itemId);
                return (
                  <tr key={line._id}>
                    <td>{laptop?.laptopName ?? t("orders.unknown")}</td>
                    <td>{line.itemQuantity}</td>
                    <td>{charged(line.itemPrice)}</td>
                    <td>{charged(line.itemPrice * line.itemQuantity)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>{t("checkout.subtotal")}</td>
                <td>{charged(subtotal)}</td>
              </tr>
              <tr>
                <td colSpan={3}>{t("checkout.shipping")}</td>
                <td>{order.orderDelivery === 0 ? t("checkout.free") : charged(order.orderDelivery)}</td>
              </tr>
              <tr className="ls-receipt__grand">
                <td colSpan={3}>{t("checkout.total")}</td>
                <td>{charged(order.orderTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <div className="ls-complete__actions ls-no-print">
          <button type="button" className="xl-btn xl-btn--outline" onClick={() => window.print()}>
            <PrintOutlinedIcon fontSize="small" /> {t("invoice.print")}
          </button>
          <button type="button" className="xl-btn xl-btn--dark" onClick={() => navigate("/orders")}>
            {t("invoice.orders")}
          </button>
          <button type="button" className="xl-btn xl-btn--red" onClick={() => navigate("/laptops")}>
            {t("invoice.continue")}
          </button>
        </div>
      </div>
    </main>
  );
}
