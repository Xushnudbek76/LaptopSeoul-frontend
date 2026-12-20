import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginGate from "../../components/shop/LoginGate";
import { useDispatch, useSelector } from "react-redux";
import type { Dispatch } from "redux";
import { Dialog } from "@mui/material";
import { toast } from "sonner";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import OrderCard from "./OrderCard";
import { OrderStatus } from "../../../lib/enums/order.enum";
import type { Order } from "../../../lib/types/orders";
import type { TKey } from "../../../lib/i18n";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./slice";
import { retrievePausedOrders, retrieveProcessOrders, retrieveFinishedOrders } from "./selector";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";
import OrderService from "../../services/OrderService";

const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

type Tab = "pending" | "process" | "finished";

const TABS: { id: Tab; label: TKey; empty: TKey; Icon: typeof HourglassEmptyIcon }[] = [
  { id: "pending", label: "orders.tab.pending", empty: "orders.emptyPending", Icon: HourglassEmptyIcon },
  { id: "process", label: "orders.tab.process", empty: "orders.emptyProcess", Icon: LocalShippingOutlinedIcon },
  { id: "finished", label: "orders.tab.finished", empty: "orders.emptyFinished", Icon: CheckCircleOutlineIcon },
];

interface GateProps {
  onRequireLogin?: () => void;
  onRequireSignup?: () => void;
}

export default function OrdersPage({ onRequireLogin, onRequireSignup }: GateProps) {
  const { setPausedOrders, setProcessOrders, setFinishedOrders } = actionDispatch(useDispatch());
  const navigate = useNavigate();
  const { orderBuilder, setOrderBuilder, authMember } = useGlobals();
  const { t } = useShop();

  const pausedOrders = useSelector(retrievePausedOrders);
  const processOrders = useSelector(retrieveProcessOrders);
  const finishedOrders = useSelector(retrieveFinishedOrders);

  const [tab, setTab] = useState<Tab>("pending");
  const [confirm, setConfirm] = useState<{ order: Order; kind: "cancel" | "received" } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authMember) return;
    const service = new OrderService();
    const load = (status: OrderStatus, set: (data: Order[]) => void) =>
      service
        .getMyOrders({ page: 1, limit: 20, orderStatus: status })
        .then(set)
        .catch((err) => console.log(err));
    void load(OrderStatus.PAUSE, setPausedOrders);
    void load(OrderStatus.PROCESS, setProcessOrders);
    void load(OrderStatus.FINISH, setFinishedOrders);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderBuilder, authMember]);

  const lists: Record<Tab, Order[]> = {
    pending: pausedOrders,
    process: processOrders,
    finished: finishedOrders,
  };
  const current = TABS.find((entry) => entry.id === tab) ?? TABS[0];

  const runConfirm = async () => {
    if (!confirm) return;
    const cancelling = confirm.kind === "cancel";
    try {
      setBusy(true);
      await new OrderService().updateOrder({
        orderId: confirm.order._id,
        orderStatus: cancelling ? OrderStatus.DELETE : OrderStatus.FINISH,
      });
      toast.success(t(cancelling ? "orders.cancelled" : "orders.confirmed"));
      if (!cancelling) setTab("finished");
      setOrderBuilder(new Date());
    } catch (err) {
      console.log(err);
      toast.error(t(cancelling ? "orders.cancelFailed" : "orders.confirmFailed"));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  if (!authMember) {
    return <LoginGate copy="gate.orders" onLogin={onRequireLogin} onSignup={onRequireSignup} />;
  }

  return (
    <main className="ls-page">
      <div className="xl-container">
        <header className="ls-page__head">
          <h1 className="ls-page__title">{t("orders.title")}</h1>
        </header>

        <div className="ls-tabs" role="tablist" aria-label={t("orders.title")}>
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`ls-tab${tab === id ? " is-on" : ""}`}
              onClick={() => setTab(id)}
            >
              <Icon fontSize="small" />
              {t(label)}
              <span className="ls-count">{lists[id].length}</span>
            </button>
          ))}
        </div>

        {tab === "pending" && pausedOrders.length > 0 && (
          <p className="ls-muted-note">{t("orders.waitingAdmin")}</p>
        )}

        <div className="ls-orders" role="tabpanel">
          {lists[tab].length === 0 ? (
            <div className="xl-empty">
              <current.Icon />
              <p>{t(current.empty)}</p>
              <button type="button" className="xl-btn xl-btn--outline" onClick={() => navigate("/laptops")}>
                {t("cart.browse")}
              </button>
            </div>
          ) : (
            lists[tab].map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onCancel={(target) => setConfirm({ order: target, kind: "cancel" })}
                onReceived={(target) => setConfirm({ order: target, kind: "received" })}
              />
            ))
          )}
        </div>
      </div>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        slotProps={{ paper: { className: "ls-dialog" } }}
      >
        <h2 className="ls-dialog__title">
          {confirm?.kind === "cancel" ? t("orders.cancelTitle") : t("orders.receivedTitle")}
        </h2>
        <p className="ls-dialog__text">
          {confirm?.kind === "cancel" ? t("orders.cancelCopy") : t("orders.receivedCopy")}
        </p>
        <div className="ls-dialog__actions">
          <button type="button" className="xl-btn xl-btn--outline" onClick={() => setConfirm(null)}>
            {t("orders.back")}
          </button>
          <button
            type="button"
            className={`xl-btn ${confirm?.kind === "cancel" ? "xl-btn--red" : "xl-btn--dark"}`}
            disabled={busy}
            onClick={runConfirm}
          >
            {confirm?.kind === "cancel" ? t("orders.yesCancel") : t("orders.yesConfirm")}
          </button>
        </div>
      </Dialog>
    </main>
  );
}
