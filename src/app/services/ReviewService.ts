import axios from "axios";
import { serverApi } from "../../lib/config";
import type { ReviewInput, ReviewSummary } from "../../lib/types/review";

class ReviewService {
  private readonly path = serverApi;

  public async getItemReviews(itemId: string): Promise<ReviewSummary> {
    const result = await axios.get(`${this.path}/review/item/${itemId}`);
    return result.data;
  }

  public async saveReview(input: ReviewInput): Promise<void> {
    await axios.post(`${this.path}/review/create`, input, { withCredentials: true });
  }
}

export default ReviewService;
