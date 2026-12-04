import { Router } from "express";
import RoomType from "../models/RoomType.js";
import HotelSetting from "../models/HotelSetting.js";
import { DEFAULT_ROOM_TYPES, HOTEL_DETAILS } from "../config/constants.js";
import { getAvailability } from "../controllers/availabilityController.js";

const router = Router();

// GET /api/rooms/availability (alias for /api/availability)
router.get("/availability", getAvailability);

// GET /api/rooms - list active room categories and public hotel config
router.get("/", async (req, res, next) => {
  try {
    let rooms = await RoomType.find({ isActive: true }).lean();
    if (!rooms || rooms.length === 0) {
      rooms = DEFAULT_ROOM_TYPES;
    }

    let settings = HOTEL_DETAILS;
    try {
      const doc = await HotelSetting.findOne({ key: "hotel_config" }).lean();
      if (doc && doc.value) {
        settings = { ...HOTEL_DETAILS, ...doc.value };
      }
    } catch {}

    res.json({
      success: true,
      rooms,
      hotelConfig: {
        name: settings.name,
        checkIn: settings.checkIn,
        checkOut: settings.checkOut,
        checkOutFlaggedNotice: settings.checkOutFlaggedNotice,
        gstRate: settings.defaultGstRate ?? HOTEL_DETAILS.defaultGstRate,
        extraBedPerNight: settings.extraBedPerNight ?? HOTEL_DETAILS.extraBedPerNight,
        extraBedTaxable: settings.extraBedTaxable ?? HOTEL_DETAILS.extraBedTaxable,
        weekendSurchargePercent: settings.weekendSurchargePercent ?? HOTEL_DETAILS.weekendSurchargePercent,
        cancellationPolicyHours: settings.cancellationPolicyHours ?? HOTEL_DETAILS.cancellationPolicyHours,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/rooms/:id - fetch room by code or Mongo ID
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    let room = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      room = await RoomType.findById(id).lean();
    }
    if (!room) {
      room = await RoomType.findOne({ code: id.toUpperCase(), isActive: true }).lean();
    }
    if (!room) {
      room = DEFAULT_ROOM_TYPES.find((r) => r.code === id.toUpperCase());
    }
    if (!room) {
      return res.status(404).json({ error: "Room category not found." });
    }
    res.json({ success: true, room });
  } catch (err) {
    next(err);
  }
});

export default router;
