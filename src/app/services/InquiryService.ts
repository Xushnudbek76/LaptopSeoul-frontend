import axios from "axios";
import { serverApi } from "../../lib/config";

export type InquiryTopic = "ORDER" | "PRODUCT" | "PAYMENT" | "STORE" | "OTHER";

export interface InquiryInput {
  name: string;
  email: string;
  phone: string;
  topic: InquiryTopic;
  orderCode: string;
  message: string;
  lang: "ko" | "en";
  /** Hidden from people; bots fill it in. */
  website: string;
}

class InquiryService {
  /** Saves a Help page message. Sends the login cookie so the shop can see who wrote. */
  public async createInquiry(input: InquiryInput): Promise<void> {
    await axios.post(`${serverApi}/inquiry/create`, input, { withCredentials: true });
  }
}

export default InquiryService;
