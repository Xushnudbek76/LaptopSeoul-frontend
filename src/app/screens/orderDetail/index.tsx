import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CircularProgress, Dialog } from "@mui/material";
import { toast } from "sonner";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import LoginGate from "../../components/shop/LoginGate";
import type { Order, OrderItem } from "../../../lib/types/orders";
import type { Item } from "../../../lib/types/item";
import type { TKey } from "../../../lib/i18n";
import { FulfillmentType, OrderStatus, PaymentStatus } from "../../../lib/enums/order.enum";
import { findBranch } from "../../../lib/store";
import { resolveAssetUrl } from "../../../lib/config";
import { fallbackImage } from "../../../lib/fallbackImage";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";
import OrderService from "../../services/OrderService";
import { buildSteps } from "./steps";

export default function OrderDetailPage({
  onRequireLogin,
  onRequireSignup,
}: {
  onRequireLogin?: () => void;
  onRequireSignup?: () => void;
}) {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { authMember, orderBuilder, setOrderBuilder } = useGlobals();
  const { t, lang, orderAmount } = useShop();
  const [result, setResult] = useState<{ key: string; order: Order | null } | null>(null);
  const [confirm, setConfirm] = useState<"cancel" | "received" | null>(null);
  const [busy, setBusy] = useState(false);
  const requestKey = `${orderId}:${String(orderBuilder)}`;

  useEffect(() => {
    if (!orderId || !authMember) return;
    let active = true;
    new OrderService()
      .getMyOrder(orderId)
      .then((data) => active && setResult({ key: requestKey, order: data }))
      .catch((error) => {
        console.log(error);
        if (active) setResult({ key: requestKey, order: null });
      });
    return () => {
      active = false;
    };
  }, [orderId, authMember, requestKey]);

  if (!authMember) {
    return <LoginGate copy="gate.order" onLogin={onRequireLogin} onSignup={onRequireSignup} />;
  }

  // Keep showing the previous copy while a refresh after an action loads.
  if (!result || (result.key !== requestKey && !result.order)) {
    return (
      <main className="ls-page ls-page--center">
        <CircularProgress />
      </main>
    );
  }

  const order = result.order;
  if (!order) {
    return (
      <main className="ls-page ls-page--center">
        <div className="xl-empty">
          <p>{t("track.notFound")}</p>
          <button type="button" className="xl-btn xl-btn--outline" onClick={() => navigate("/orders")}>
            {t("track.backToOrders")}
          </button>
        </div>
      </main>
    );
  }

  const money = (amount: number) => orderAmount(amount, order.orderCurrency);
  const dateTime = (value?: string | Date) =>
    value
      ? new Date(value).toLocaleString(lang === "ko" ? "ko-KR" : "en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "";
  const steps = buildSteps(order);
  const branch = findBranch(order.pickupBranch);
  const code = order.orderCode ?? `#${order._id.slice(-8).toUpperCase()}`;
  const status = order.paymentStatus;
  const subtotal = order.orderItems.reduce((sum, line) => sum + line.itemPrice * line.itemQuantity, 0);

  const runConfirm = async () => {
    if (!confirm) return;
    const cancelling = confirm === "cancel";
    try {
      setBusy(true);
      await new OrderService().updateOrder({
        orderId: order._id,
        orderStatus: cancelling ? OrderStatus.DELETE : OrderStatus.FINISH,
      });
      toast.success(t(cancelling ? "orders.cancelled" : "orders.confirmed"));
      setOrderBuilder(new Date());
    } catch (error) {
      console.log(error);
      toast.error(t(cancelling ? "orders.cancelFailed" : "orders.confirmFailed"));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  return (
    <main className="ls-page">
      <div className="xl-container ls-track-page">
        <button type="button" className="ls-back" onClick={() => navigate("/orders")}>
          <ArrowBackIcon fontSize="small" />
          {t("track.backToOrders")}
        </button>

        <header className="ls-page__head">
          <div>
            <h1 className="ls-page__title">{t("track.title")}</h1>
            <p className="ls-order__date">
              <span className="xl-mono ls-order__code">{code}</span> · {dateTime(order.createdAt)}
            </p>
          </div>
          <div className="ls-order__badges">
            {order.paymentMethod && <span className="xl-tag">{t(`pay.${order.paymentMethod}` as TKey)}</span>}
            {status && (
              <span className={`ls-status ls-status--${status.toLowerCase()}`}>{t(`payStatus.${status}` as TKey)}</span>
            )}
          </div>
        </header>

        <section className="ls-card ls-track" aria-label={t("track.progress")}>
          <ol className="ls-track__steps">
            {steps.map((step) => (
              <li key={step.key} className={`ls-track__step is-${step.state}`} aria-current={step.state === "current" ? "step" : undefined}>
                <span className="ls-track__dot" aria-hidden="true">
                  {step.state === "done" && <CheckIcon fontSize="inherit" />}
                  {step.state === "cancelled" && <CloseIcon fontSize="inherit" />}
                </span>
                <div>
                  <strong>{t(step.label)}</strong>
                  {step.at && <time dateTime={new Date(step.at).toISOString()}>{dateTime(step.at)}</time>}
                  {(step.state === "current" || step.state === "cancelled") && <p>{t(step.hint)}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="ls-track__grid">
          <section className="ls-card ls-order">
            <h2 className="ls-track__h2">{t("track.items")}</h2>
            <ul className="ls-order__items">
              {order.orderItems.map((line: OrderItem) => {
                const laptop = order.itemData?.find((entry: Item) => entry._id === line.itemId);
                return (
                  <li key={line._id}>
                    {laptop?.laptopImages?.[0] ? (
                      <img onError={fallbackImage} src={resolveAssetUrl(laptop.laptopImages[0])} alt="" />
                    ) : (
                      <span className="ls-order__ph" aria-hidden="true" />
                    )}
                    {laptop ? (
                      <Link className="ls-order__name" to={`/laptops/${laptop._id}`}>
                        {laptop.laptopName}
                      </Link>
                    ) : (
                      <span className="ls-order__name">{t("orders.unknown")}</span>
                    )}
                    <span className="xl-mono xl-muted">
                      {money(line.itemPrice)} × {line.itemQuantity}
                    </span>
                    <strong className="xl-mono">{money(line.itemPrice * line.itemQuantity)}</strong>
                  </li>
                );
              })}
            </ul>
            <dl className="ls-order__sum ls-track__sum">
              <div>
                <dt>{t("orders.products")}</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              <div>
                <dt>{t("orders.delivery")}</dt>
                <dd>{order.orderDelivery === 0 ? t("checkout.free") : money(order.orderDelivery)}</dd>
              </div>
              <div className="is-total">
                <dt>{t("orders.total")}</dt>
                <dd>{money(order.orderTotal)}</dd>
              </div>
            </dl>
          </section>

          <aside className="ls-card ls-track__info">
            <h2 className="ls-track__h2">
              {order.fulfillmentType === FulfillmentType.PICKUP ? t("invoice.pickupAt") : t("invoice.shipTo")}
            </h2>
            <dl className="ls-track__dl">
              {order.customerName && (
                <>
                  <dt>{t("track.recipient")}</dt>
                  <dd>{order.customerName}</dd>
                </>
              )}
              {order.customerPhone && (
                <>
                  <dt>{t("track.phone")}</dt>
                  <dd className="xl-mono">{order.customerPhone}</dd>
                </>
              )}
              {order.fulfillmentType === FulfillmentType.PICKUP ? (
                <>
                  <dt>{t("track.store")}</dt>
                  <dd>{branch?.name[lang] ?? order.pickupBranch}</dd>
                  {order.pickupSchedule && (
                    <>
                      <dt>{t("track.visit")}</dt>
                      <dd>{order.pickupSchedule}</dd>
                    </>
                  )}
                </>
              ) : (
                order.shippingAddress && (
                  <>
                    <dt>{t("track.address")}</dt>
                    <dd>{order.shippingAddress}</dd>
                  </>
                )
              )}
              {order.orderNote && (
                <>
                  <dt>{t("track.note")}</dt>
                  <dd>{order.orderNote}</dd>
                </>
              )}
            </dl>

            <div className="ls-track__actions">
              {order.orderCode && order.orderStatus !== OrderStatus.DELETE && (
                <button
                  type="button"
                  className={`xl-btn ${status === PaymentStatus.AWAITING_DEPOSIT ? "xl-btn--red" : "xl-btn--outline"}`}
                  onClick={() => navigate(`/checkout/complete/${order._id}`)}
                >
                  {status === PaymentStatus.AWAITING_DEPOSIT || status === PaymentStatus.PAY_AT_STORE
                    ? t("orders.howToPay")
                    : t("orders.receipt")}
                </button>
              )}
              {order.orderStatus === OrderStatus.PROCESS && (
                <button type="button" className="xl-btn xl-btn--dark" onClick={() => setConfirm("received")}>
                  {t("orders.received")}
                </button>
              )}
              {order.orderStatus === OrderStatus.PAUSE && (
                <button type="button" className="ls-text-btn" onClick={() => setConfirm("cancel")}>
                  {t("orders.cancel")}
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>

      <Dialog open={Boolean(confirm)} onClose={() => setConfirm(null)} slotProps={{ paper: { className: "ls-dialog" } }}>
        <h2 className="ls-dialog__title">{confirm === "cancel" ? t("orders.cancelTitle") : t("orders.receivedTitle")}</h2>
        <p className="ls-dialog__text">{confirm === "cancel" ? t("orders.cancelCopy") : t("orders.receivedCopy")}</p>
        <div className="ls-dialog__actions">
          <button type="button" className="xl-btn xl-btn--outline" onClick={() => setConfirm(null)}>
            {t("orders.back")}
          </button>
          <button
            type="button"
            className={`xl-btn ${confirm === "cancel" ? "xl-btn--red" : "xl-btn--dark"}`}
            disabled={busy}
            onClick={runConfirm}
          >
            {confirm === "cancel" ? t("orders.yesCancel") : t("orders.yesConfirm")}
          </button>
        </div>
      </Dialog>
    </main>
  );
}
