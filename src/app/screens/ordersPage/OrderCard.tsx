import { Link, useNavigate } from "react-router-dom";
import type { Order, OrderItem } from "../../../lib/types/orders";
import type { Item } from "../../../lib/types/item";
import type { TKey } from "../../../lib/i18n";
import { resolveAssetUrl } from "../../../lib/config";
import { findBranch } from "../../../lib/store";
import { FulfillmentType, OrderStatus, PaymentStatus } from "../../../lib/enums/order.enum";
import { useShop } from "../../components/shop/ShopContext";
import { fallbackImage } from "../../../lib/fallbackImage";

interface OrderCardProps {
  order: Order;
  onCancel?: (order: Order) => void;
  onReceived?: (order: Order) => void;
}

export default function OrderCard({ order, onCancel, onReceived }: OrderCardProps) {
  const navigate = useNavigate();
  const { t, lang, orderAmount } = useShop();
  const money = (amount: number) => orderAmount(amount, order.orderCurrency);
  const count = order.orderItems.reduce((sum, line) => sum + line.itemQuantity, 0);
  const status = order.paymentStatus;
  const branch = findBranch(order.pickupBranch);
  const isLegacy = !order.orderCode;

  return (
    <article className="ls-card ls-order">
      <header className="ls-order__head">
        <div>
          <Link className="xl-mono ls-order__code" to={`/orders/${order._id}`}>
            {order.orderCode ?? `#${order._id.slice(-8).toUpperCase()}`}
          </Link>
          <span className="ls-order__date">
            {new Date(order.createdAt).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US")} ·{" "}
            {t("orders.items", { count })}
          </span>
        </div>
        <div className="ls-order__badges">
          {order.paymentMethod && <span className="xl-tag">{t(`pay.${order.paymentMethod}` as TKey)}</span>}
          {status ? (
            <span className={`ls-status ls-status--${status.toLowerCase()}`}>
              {t(`payStatus.${status}` as TKey)}
            </span>
          ) : (
            isLegacy && <span className="xl-tag">{t("orders.legacy")}</span>
          )}
        </div>
      </header>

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
              <button
                type="button"
                className="ls-order__name"
                onClick={() => laptop && navigate(`/laptops/${laptop._id}`)}
              >
                {laptop?.laptopName ?? t("orders.unknown")}
              </button>
              <span className="xl-mono xl-muted">
                {money(line.itemPrice)} × {line.itemQuantity}
              </span>
              <strong className="xl-mono">{money(line.itemPrice * line.itemQuantity)}</strong>
            </li>
          );
        })}
      </ul>

      {order.fulfillmentType && (
        <p className="ls-order__ship">
          {order.fulfillmentType === FulfillmentType.PICKUP
            ? `${t("invoice.pickupAt")} · ${branch?.name[lang] ?? order.pickupBranch} · ${order.pickupSchedule ?? ""}`
            : `${t("invoice.shipTo")} · ${order.shippingAddress ?? ""}`}
        </p>
      )}

      <footer className="ls-order__foot">
        <dl className="ls-order__sum">
          <div>
            <dt>{t("orders.products")}</dt>
            <dd>{money(order.orderTotal - order.orderDelivery)}</dd>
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

        <div className="ls-order__actions">
          <button type="button" className="xl-btn xl-btn--outline xl-btn--sm" onClick={() => navigate(`/orders/${order._id}`)}>
            {t("orders.details")}
          </button>
          {order.orderStatus === OrderStatus.PAUSE && onCancel && (
            <button type="button" className="ls-text-btn" onClick={() => onCancel(order)}>
              {t("orders.cancel")}
            </button>
          )}
          {!isLegacy && (
            <button
              type="button"
              className={`xl-btn xl-btn--sm ${
                status === PaymentStatus.AWAITING_DEPOSIT ? "xl-btn--red" : "xl-btn--outline"
              }`}
              onClick={() => navigate(`/checkout/complete/${order._id}`)}
            >
              {status === PaymentStatus.AWAITING_DEPOSIT || status === PaymentStatus.PAY_AT_STORE
                ? t("orders.howToPay")
                : t("orders.receipt")}
            </button>
          )}
          {order.orderStatus === OrderStatus.PROCESS && onReceived && (
            <button type="button" className="xl-btn xl-btn--dark xl-btn--sm" onClick={() => onReceived(order)}>
              {t("orders.received")}
            </button>
          )}
          {order.orderStatus === OrderStatus.FINISH && (
            <span className="ls-status ls-status--paid">{t("orders.completed")}</span>
          )}
        </div>
      </footer>
    </article>
  );
}
