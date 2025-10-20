"use client";

import React, { useState, useCallback, lazy, Suspense } from "react";
import styles from "./Checkout.module.scss";
import CartSummary from "./_components/CartSummary/CartSummary";
import OrderSummary from "./_components/OrderSummary/OrderSummary";
import Button from "@/components/Button/Button";
import EmptyPlaceholder from "@/components/EmptyPlaceholder/EmptyPlaceholder";
import { mockCartItems } from "@/data/cartItems";
import Loader from "@/components/Loader/Loader";
const PaymentForm = lazy(
  () => import("./_components/Payment/PaymentForm/PaymentForm")
);
const PaymentStatus = lazy(
  () => import("./_components/Payment/PaymentStatus/PaymentStatus")
);

export default function CheckoutPage() {
  const [step, setStep] = useState<number>(1);
  const [success, setSuccess] = useState(false);
  const [cartItems, setCartItems] = useState(mockCartItems);

  const steps = ["Cart Summary", "Payment Details", "Confirmation"];

  // ------------------- Cart Operations -------------------
  const updateQty = useCallback((id: number, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // ------------------- Step Navigation -------------------
  const goToNextStep = useCallback(() => {
    setStep((prev) => (prev < 3 ? ((prev + 1) as 2 | 3) : prev));
  }, []);

  const goToPrevStep = useCallback(() => {
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2) : prev));
  }, []);

  // ------------------- Render Current Step -------------------
  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <CartSummary
              cartItems={cartItems}
              updateQty={updateQty}
              removeItem={removeItem}
            />
            <OrderSummary
              cartItems={cartItems}
              goToNextStep={goToNextStep}
              showCheckoutBtn
            />
          </>
        );

      case 2:
        return (
          <>
            <Suspense fallback={<Loader message="Loading payment form..." />}>
              <PaymentForm
                cartItems={cartItems}
                setSuccess={setSuccess}
                setStep={setStep}
              />
            </Suspense>
            <OrderSummary cartItems={cartItems} showCheckoutBtn={false} />
          </>
        );

      case 3:
        return (
          <Suspense fallback={<Loader message="Loading confirmation..." />}>
            <PaymentStatus
              status={success ? "success" : "failed"}
              buttonLabel="Continue Shopping"
              onButtonClick={() => {
                setStep(1);
                setCartItems(mockCartItems);
                setSuccess(false);
              }}
              imageSrc={success ? "/check.png" : "/remove.png"}
            />
          </Suspense>
        );
      default:
        return null;
    }
  };

  // ------------------- Empty Cart -------------------
  if (!cartItems.length) {
    return (
      <EmptyPlaceholder
        title="Your cart is empty"
        description="Looks like you haven’t added anything to your cart yet."
        buttonLabel="Continue Shopping"
        onButtonClick={() => setCartItems(mockCartItems)}
        imageSrc="/empty-cart.png"
      />
    );
  }

  return (
    <>
      {/* Step Indicators */}
      <div className={styles.stepIndicators}>
        {steps.map((label, index) => (
          <div
            key={index}
            className={`${styles.step} ${
              step >= index + 1 ? styles.active : ""
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className={step < 3 ? styles.checkoutContainer : "d-block"}>
        {renderStepContent()}
      </div>

      {/* Navigation Buttons */}
      <div
        className={`${styles.navigationButtons} ${
          step === 1 ? styles.justifyEnd : ""
        }`}
      >
        {step === 2 && (
          <Button
            customStyle={styles.prevBtn}
            onClick={goToPrevStep}
            label="Back"
          />
        )}
      </div>
    </>
  );
}
