import type { Order, OrderStatusEvent } from "../../../lib/types/orders";
import type { TKey } from "../../../lib/i18n";
import { FulfillmentType, OrderStatus, PaymentMethod } from "../../../lib/enums/order.enum";

export type StepState = "done" | "current" | "todo" | "cancelled";

export interface Step {
  key: string;
  label: TKey;
  hint: TKey;
  state: StepState;
  at?: string;
}

/** Earliest time the order reached `status`, from its history. */
const reachedAt = (history: OrderStatusEvent[], status: OrderStatus) =>
  history.find((event) => event.orderStatus === status)?.at;

export function buildSteps(order: Order): Step[] {
  const history = order.statusHistory ?? [];
  const placedAt = String(order.createdAt);
  const pickup = order.fulfillmentType === FulfillmentType.PICKUP;
  const atStore = order.paymentMethod === PaymentMethod.STORE_PICKUP;
  const rank = { [OrderStatus.PAUSE]: 0, [OrderStatus.PROCESS]: 1, [OrderStatus.FINISH]: 2 } as Record<string, number>;

  if (order.orderStatus === OrderStatus.DELETE) {
    return [
      { key: "placed", label: "track.placed", hint: "track.placedHint", state: "done", at: placedAt },
      {
        key: "cancelled",
        label: "track.cancelled",
        hint: "track.cancelledHint",
        state: "cancelled",
        at: reachedAt(history, OrderStatus.DELETE) ?? (history.length ? undefined : String(order.updatedAt)),
      },
    ];
  }

  const now = rank[order.orderStatus] ?? 0;
  const state = (index: number): StepState => (index < now ? "done" : index === now ? "current" : "todo");
  const legacyAt = (status: OrderStatus) =>
    history.length ? reachedAt(history, status) : order.orderStatus === status ? String(order.updatedAt) : undefined;

  return [
    { key: "placed", label: "track.placed", hint: atStore ? "track.placedStoreHint" : "track.placedHint", state: now === 0 ? "current" : "done", at: placedAt },
    {
      key: "preparing",
      label: atStore ? "track.confirmed" : "track.paid",
      hint: pickup ? "track.preparingPickupHint" : "track.preparingHint",
      state: state(1),
      at: legacyAt(OrderStatus.PROCESS),
    },
    {
      key: "finished",
      label: pickup ? "track.pickedUp" : "track.delivered",
      hint: "track.finishedHint",
      state: state(2),
      at: legacyAt(OrderStatus.FINISH),
    },
  ];
}
