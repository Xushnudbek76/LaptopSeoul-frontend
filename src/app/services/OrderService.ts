import axios from "axios";
import { serverApi } from "../../lib/config";
import type {
  CheckoutInput,
  Order,
  OrderInquiry,
  OrderUpdateInput,
} from "../../lib/types/orders";

class OrderService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  /** The server prices the order from its own catalogue; itemPrice is ignored. */
  public async createOrder(input: CheckoutInput): Promise<Order> {
    const result = await axios.post(`${this.path}/order/create`, input, {
      withCredentials: true,
    });
    return result.data;
  }

  public async getMyOrders(input: OrderInquiry): Promise<Order[]> {
    const query = `?page=${input.page}&limit=${input.limit}&orderStatus=${input.orderStatus}`;
    const result = await axios.get(`${this.path}/order/all${query}`, { withCredentials: true });
    return result.data;
  }

  public async getMyOrder(orderId: string): Promise<Order> {
    const result = await axios.get(
      `${this.path}/order/detail/${encodeURIComponent(orderId)}`,
      { withCredentials: true },
    );
    return result.data;
  }

  public async updateOrder(input: OrderUpdateInput): Promise<Order> {
    const result = await axios.post(`${this.path}/order/update`, input, {
      withCredentials: true,
    });
    return result.data;
  }
}

export default OrderService;
