import axios from "axios";
import { serverApi } from "../../lib/config";
import type { Item } from "../../lib/types/item";

class WishlistService {
  private readonly path = serverApi;

  public async getMyWishlist(): Promise<Item[]> {
    const result = await axios.get(`${this.path}/wishlist/my`, { withCredentials: true });
    return result.data;
  }

  public async toggle(itemId: string): Promise<{ saved: boolean; itemIds: string[] }> {
    const result = await axios.post(
      `${this.path}/wishlist/toggle`,
      { itemId },
      { withCredentials: true },
    );
    return result.data;
  }
}

export default WishlistService;
