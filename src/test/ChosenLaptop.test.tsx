import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ChosenLaptop from "../app/screens/itemsPage/ChosenLaptop";
import { LaptopStatus } from "../lib/enums/item.enum";

const { mockGetItem } = vi.hoisted(() => ({
  mockGetItem: vi.fn(),
}));

vi.mock("../app/services/ProductService", () => ({
  default: vi.fn().mockImplementation(() => ({
    getItem: mockGetItem,
  })),
}));

vi.mock("../app/components/hooks/useGlobals", () => ({
  useGlobals: () => ({ authMember: null }),
}));

vi.mock("../app/services/ReviewService", () => ({
  default: vi.fn().mockImplementation(() => ({
    getItemReviews: vi.fn().mockResolvedValue({ reviews: [], totalReviews: 0, averageRating: 0 }),
  })),
}));

vi.mock("../lib/config", () => ({
  serverApi: "http://localhost:3003",
  resolveAssetUrl: (path?: string) => (path ? `http://localhost:3003/${path}` : ""),
}));

const mockItem = {
  _id: "test123",
  laptopName: "MacBook Pro M3",
  laptopBrand: "Apple",
  laptopPrice: 2499,
  laptopCpu: "Apple M3 Pro",
  laptopRam: 16,
  laptopStorage: 512,
  laptopDisplaySize: 14.2,
  laptopGpu: "Apple M3 Pro GPU",
  laptopCategory: "BUSINESS",
  laptopCondition: "NEW",
  laptopStatus: LaptopStatus.PROCESS,
  laptopLeftCount: 5,
  laptopViews: 230,
  laptopImages: ["uploads/test.jpg"],
  laptopDesc: "A powerful laptop for professionals.",
};

const renderWithRouter = () =>
  render(
    <MemoryRouter initialEntries={["/items/test123"]}>
      <Routes>
        <Route path="/items/:laptopId" element={<ChosenLaptop handleAddToCart={vi.fn()} />} />
      </Routes>
    </MemoryRouter>
  );

describe("ChosenLaptop", () => {
  beforeEach(() => mockGetItem.mockReset());

  it("shows loading spinner on initial load", async () => {
    mockGetItem.mockResolvedValue(mockItem); // resolves normally
    renderWithRouter();
    // spinner shows BEFORE the promise resolves — check it immediately
    const spinner = document.querySelector(".MuiCircularProgress-root");
    expect(spinner).toBeInTheDocument();
    // wait for it to finish so cleanup is clean
    await waitFor(() => {
      expect(screen.getByText("MacBook Pro M3")).toBeInTheDocument();
    });
  });

  it("shows product not found when item is null", async () => {
    mockGetItem.mockResolvedValue(null);
    renderWithRouter();
    await waitFor(() => {
      expect(screen.getByText("상품을 찾을 수 없습니다.")).toBeInTheDocument();
    });
  });

  it("renders product name and the KRW price by default", async () => {
    mockGetItem.mockResolvedValue(mockItem);
    renderWithRouter();
    await waitFor(() => {
      expect(screen.getByText("MacBook Pro M3")).toBeInTheDocument();
      // $2,499 × 1,400, rounded to the nearest ₩1,000
      expect(screen.getByText("₩3,499,000")).toBeInTheDocument();
    });
  });

  it("shows the Korean in-stock badge when the laptop is available", async () => {
    mockGetItem.mockResolvedValue(mockItem);
    renderWithRouter();
    await waitFor(() => {
      expect(screen.getByText("재고 있음")).toBeInTheDocument();
    });
  });
});
