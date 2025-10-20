import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CheckoutPage from "../page";
import "@testing-library/jest-dom";

// -------------------------
// Mocks for child components
// -------------------------

jest.mock("../_components/CartSummary/CartSummary", () => ({
  __esModule: true,
  default: ({ cartItems }: any) => (
    <div data-testid="cart-summary">Items: {cartItems.length}</div>
  ),
}));

jest.mock("../_components/OrderSummary/OrderSummary", () => ({
  __esModule: true,
  default: ({ goToNextStep, showCheckoutBtn }: any) =>
    showCheckoutBtn ? (
      <button onClick={goToNextStep}>Proceed to Payment</button>
    ) : (
      <p>Order Summary</p>
    ),
}));

jest.mock("../_components/Payment/PaymentForm/PaymentForm", () => ({
  __esModule: true,
  default: ({ setSuccess, setStep }: any) => (
    <div data-testid="payment-form">
      <p>Payment Form</p>
      <button
        onClick={() => {
          setSuccess(true);
          setStep(3);
        }}
      >
        Pay Now
      </button>
    </div>
  ),
}));

jest.mock("../_components/Payment/PaymentStatus/PaymentStatus", () => ({
  __esModule: true,
  default: ({ status, onButtonClick }: any) => (
    <div data-testid="payment-status">
      <p>Payment {status}</p>
      <button onClick={onButtonClick}>Continue Shopping</button>
    </div>
  ),
}));

jest.mock("../../../data/cartItems", () => ({
  mockCartItems: [
    {
      id: 1,
      name: "Test Product",
      price: 100,
      quantity: 1,
      description: "",
      image: "",
    },
  ],
}));

// -------------------------
// Tests
// -------------------------
describe("CheckoutPage - Full Coverage", () => {
  it("renders Cart Summary initially", () => {
    render(<CheckoutPage />);
    expect(screen.getByTestId("cart-summary")).toBeInTheDocument();
    expect(screen.getByText("Proceed to Payment")).toBeInTheDocument();
  });

  it("navigates to PaymentForm when Proceed to Payment is clicked", async () => {
    render(<CheckoutPage />);
    fireEvent.click(screen.getByText("Proceed to Payment"));

    await waitFor(() => {
      expect(screen.getByTestId("payment-form")).toBeInTheDocument();
      expect(screen.getByText("Pay Now")).toBeInTheDocument();
    });
  });

  it("shows Payment success after clicking Pay Now", async () => {
    render(<CheckoutPage />);
    fireEvent.click(screen.getByText("Proceed to Payment"));
    await waitFor(() => screen.getByTestId("payment-form"));

    fireEvent.click(screen.getByText("Pay Now"));

    await waitFor(() => {
      expect(screen.getByTestId("payment-status")).toBeInTheDocument();
      expect(screen.getByText("Payment success")).toBeInTheDocument();
    });
  });

  it("allows user to continue shopping from PaymentStatus", async () => {
    render(<CheckoutPage />);
    fireEvent.click(screen.getByText("Proceed to Payment"));
    await waitFor(() => screen.getByText("Pay Now"));

    fireEvent.click(screen.getByText("Pay Now"));
    await waitFor(() => screen.getByTestId("payment-status"));

    fireEvent.click(screen.getByText("Continue Shopping"));

    expect(screen.getByTestId("cart-summary")).toBeInTheDocument();
    expect(screen.getByText("Proceed to Payment")).toBeInTheDocument();
  });

  it("displays Back button in Payment step and navigates back to cart", async () => {
    render(<CheckoutPage />);
    fireEvent.click(screen.getByText("Proceed to Payment"));
    await waitFor(() => screen.getByText("Pay Now"));

    const backButton = screen.getByText("Back");
    expect(backButton).toBeInTheDocument();

    fireEvent.click(backButton);
    expect(screen.getByTestId("cart-summary")).toBeInTheDocument();
  });

  it("updates step indicators according to current step", () => {
    render(<CheckoutPage />);
    const step1 = screen.getByText("Cart Summary");
    expect(step1.className).toMatch(/active/);

    fireEvent.click(screen.getByText("Proceed to Payment"));
    const step2 = screen.getByText("Payment Details");
    expect(step2.className).toMatch(/active/);
  });
});
