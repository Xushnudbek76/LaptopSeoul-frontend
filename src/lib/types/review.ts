export interface Review {
  _id: string;
  itemId: string;
  memberId: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
  memberData?: { memberNick?: string; memberImage?: string };
}

export interface ReviewSummary {
  reviews: Review[];
  totalReviews: number;
  averageRating: number;
}

export interface ReviewInput {
  itemId: string;
  rating: number;
  comment: string;
}
