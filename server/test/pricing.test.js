import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { calculatePrice } from "../src/services/pricingService.js";

describe("Pricing Service - Deterministic Integer Paise Math", () => {
  test("calculates standard weekday stay (2 nights, 2 adults, 0 children)", async () => {
    // 2026-03-02 (Monday) to 2026-03-04 (Wednesday) = 2 weekday nights
    const result = await calculatePrice({
      roomTypeCode: "DELUXE",
      checkInDate: "2026-03-02",
      checkOutDate: "2026-03-04",
      adults: 2,
      children: 0,
    });

    assert.equal(result.nights, 2);
    assert.equal(result.adults, 2);
    assert.equal(result.extraBeds, 0);
    // Base tariff is ₹3,500 per night = 350,000 paise per night * 2 = 700,000 paise
    assert.equal(result.baseAmountPaise, 700000);
    assert.equal(result.extraBedAmountPaise, 0);
    assert.equal(result.discountPaise, 0);
    // GST 5% of 700,000 paise = 35,000 paise
    assert.equal(result.gstPaise, 35000);
    // Total = 700,000 + 35,000 = 735,000 paise (₹7,350)
    assert.equal(result.totalAmountPaise, 735000);
    assert.equal(result.totalAmountRupees, 7350);
  });

  test("applies +10% weekend surcharge on Friday and Saturday nights", async () => {
    // 2026-03-06 (Friday) to 2026-03-08 (Sunday) = Friday night + Saturday night
    const result = await calculatePrice({
      roomTypeCode: "DELUXE",
      checkInDate: "2026-03-06",
      checkOutDate: "2026-03-08",
      adults: 2,
      children: 0,
    });

    assert.equal(result.nights, 2);
    // Base tariff ₹3,500 + 10% = ₹3,850 per night (385,000 paise * 2 = 770,000 paise)
    assert.equal(result.baseAmountPaise, 770000);
    assert.equal(result.baseAmountRupees, 7700);
    // GST 5% of 770,000 = 38,500 paise
    assert.equal(result.gstPaise, 38500);
    // Total = 770,000 + 38,500 = 808,500 paise (₹8,085)
    assert.equal(result.totalAmountPaise, 808500);
    assert.equal(result.totalAmountRupees, 8085);
  });

  test("calculates extra bed fee (₹1,000 / night) for 3rd adult", async () => {
    // 2026-03-02 (Monday) to 2026-03-04 (Wednesday) = 2 nights with 3 adults
    const result = await calculatePrice({
      roomTypeCode: "DELUXE",
      checkInDate: "2026-03-02",
      checkOutDate: "2026-03-04",
      adults: 3,
      children: 0,
    });

    assert.equal(result.adults, 3);
    assert.equal(result.extraBeds, 1);
    // Base: 700,000 paise
    assert.equal(result.baseAmountPaise, 700000);
    // Extra bed: ₹1,000 * 2 nights = ₹2,000 = 200,000 paise
    assert.equal(result.extraBedAmountPaise, 200000);
    // Subtotal = 900,000 paise
    // GST 5% of 900,000 = 45,000 paise
    assert.equal(result.gstPaise, 45000);
    // Total = 900,000 + 45,000 = 945,000 paise (₹9,450)
    assert.equal(result.totalAmountPaise, 945000);
    assert.equal(result.totalAmountRupees, 9450);
  });

  test("applies 10% promotional coupon discount correctly", async () => {
    // 2026-03-02 to 2026-03-04 (2 weekday nights)
    const result = await calculatePrice({
      roomTypeCode: "DELUXE",
      checkInDate: "2026-03-02",
      checkOutDate: "2026-03-04",
      adults: 2,
      children: 0,
      couponCode: "DARSHAN10",
    });

    // Base: 700,000 paise
    assert.equal(result.baseAmountPaise, 700000);
    // 10% discount on 700,000 paise = 70,000 paise
    assert.equal(result.discountPaise, 70000);
    assert.equal(result.discountRupees, 700);
    // Taxable subtotal = 700,000 - 70,000 = 630,000 paise
    // GST 5% of 630,000 = 31,500 paise
    assert.equal(result.gstPaise, 31500);
    // Total = 630,000 + 31,500 = 661,500 paise (₹6,615)
    assert.equal(result.totalAmountPaise, 661500);
    assert.equal(result.totalAmountRupees, 6615);
  });

  test("rejects invalid date range (check-out <= check-in)", async () => {
    await assert.rejects(
      async () => {
        await calculatePrice({
          roomTypeCode: "DELUXE",
          checkInDate: "2026-03-05",
          checkOutDate: "2026-03-05",
          adults: 2,
        });
      },
      {
        name: "Error",
        message: /Check-out date must be at least one day after check-in date/,
      }
    );
  });
});
