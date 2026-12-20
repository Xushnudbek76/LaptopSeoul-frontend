import { describe, expect, it } from "vitest";
import { buildSteps } from "../app/screens/orderDetail/steps";
import { FulfillmentType, OrderStatus, PaymentMethod, PaymentStatus } from "../lib/enums/order.enum";
import type { Order } from "../lib/types/orders";

const base = {
  _id: "64f1a2b3c4d5e6f7a8b9c0d3",
  orderCode: "LS-261217-0001",
  orderTotal: 840000,
  orderDelivery: 0,
  memberId: "m",
  orderItems: [],
  createdAt: "2026-12-17T01:00:00.000Z",
  updatedAt: "2026-12-17T05:00:00.000Z",
  paymentMethod: PaymentMethod.BANK_TRANSFER,
  fulfillmentType: FulfillmentType.DELIVERY,
} as unknown as Order;

const states = (order: Order) => buildSteps(order).map((step) => `${step.key}:${step.state}`);

describe("buildSteps", () => {
  it("shows a new bank-transfer order as placed and waiting", () => {
    expect(states({ ...base, orderStatus: OrderStatus.PAUSE, paymentStatus: PaymentStatus.AWAITING_DEPOSIT })).toEqual([
      "placed:current",
      "preparing:todo",
      "finished:todo",
    ]);
  });

  it("uses the history for the time payment was confirmed", () => {
    const steps = buildSteps({
      ...base,
      orderStatus: OrderStatus.PROCESS,
      paymentStatus: PaymentStatus.PAID,
      statusHistory: [
        { orderStatus: OrderStatus.PAUSE, paymentStatus: PaymentStatus.AWAITING_DEPOSIT, actor: "customer", at: "2026-12-17T01:00:00.000Z" },
        { orderStatus: OrderStatus.PROCESS, paymentStatus: PaymentStatus.PAID, actor: "admin", at: "2026-12-17T03:00:00.000Z" },
      ],
    });
    expect(steps.map((step) => step.state)).toEqual(["done", "current", "todo"]);
    expect(steps[1]).toMatchObject({ label: "track.paid", at: "2026-12-17T03:00:00.000Z" });
    expect(steps[2].at).toBeUndefined();
  });

  it("labels store pickup steps for the store", () => {
    const steps = buildSteps({
      ...base,
      paymentMethod: PaymentMethod.STORE_PICKUP,
      fulfillmentType: FulfillmentType.PICKUP,
      orderStatus: OrderStatus.FINISH,
      paymentStatus: PaymentStatus.PAID,
    });
    expect(steps.map((step) => step.label)).toEqual(["track.placed", "track.confirmed", "track.pickedUp"]);
    expect(steps.every((step, index) => (index < 2 ? step.state === "done" : step.state === "current"))).toBe(true);
    // Legacy order without history: the last change time stands in for the current step.
    expect(steps[2].at).toBe(base.updatedAt);
  });

  it("shows a cancelled order as placed then cancelled", () => {
    expect(states({ ...base, orderStatus: OrderStatus.DELETE, paymentStatus: PaymentStatus.CANCELLED })).toEqual([
      "placed:done",
      "cancelled:cancelled",
    ]);
  });
});
