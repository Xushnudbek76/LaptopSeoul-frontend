import { FulfillmentType, OrderStatus, PaymentMethod, PaymentStatus } from "../enums/order.enum";
import type { Item } from "./item";
import type { Currency } from "../money";

export interface OrderItemInput {
  itemQuantity: number;
  itemPrice: number;
  itemId: string;
  orderId?: string;
}

export interface OrderItem {
  _id: string;
  itemQuantity: number;
  itemPrice: number;
  orderId: string;
  itemId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderStatusEvent {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  actor: "customer" | "admin";
  at: string;
}

export interface Order {
  _id: string;
  orderCode?: string;
  orderTotal: number;
  orderDelivery: number;
  /** Missing on orders placed before KRW checkout (those are USD). */
  orderCurrency?: Currency;
  orderStatus: OrderStatus;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  fulfillmentType?: FulfillmentType;
  pickupBranch?: string;
  pickupSchedule?: string;
  customerName?: string;
  customerPhone?: string;
  shippingAddress?: string;
  depositorName?: string;
  cashReceiptPhone?: string;
  orderNote?: string;
  memberId: string;
  /** Status changes, oldest first. Missing on orders placed before it existed. */
  statusHistory?: OrderStatusEvent[];
  createdAt: Date;
  updatedAt: Date;
  itemData?: Item[];
  // from aggregation
  orderItems: OrderItem[];
}

export interface CheckoutInput {
  items: OrderItemInput[];
  paymentMethod: PaymentMethod;
  fulfillmentType: FulfillmentType;
  customerName: string;
  customerPhone: string;
  shippingAddress?: string;
  pickupBranch?: string;
  pickupSchedule?: string;
  depositorName?: string;
  cashReceiptPhone?: string;
  orderNote?: string;
}

export interface OrderInquiry {
  page: number;
  limit: number;
  orderStatus: OrderStatus;
}

export interface OrderUpdateInput {
  orderId: string;
  orderStatus: OrderStatus;
}
