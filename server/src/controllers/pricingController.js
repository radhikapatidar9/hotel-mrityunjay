import { calculatePrice } from "../services/pricingService.js";

export async function calculatePricing(req, res, next) {
  try {
    const {
      roomId = "DELUXE",
      checkIn,
      checkOut,
      adults = 2,
      children = 0,
      roomQuantity = 1,
      extraBeds = 0,
      couponCode = "",
    } = req.body;

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        error: "checkIn and checkOut dates are required.",
      });
    }

    const price = await calculatePrice({
      roomTypeCode: roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      adults: Number(adults),
      children: Number(children),
      roomQuantity: Number(roomQuantity || 1),
      extraBeds: Number(extraBeds),
      couponCode,
    });

    res.json({
      success: true,
      price,
      ...price,
    });
  } catch (err) {
    next(err);
  }
}
