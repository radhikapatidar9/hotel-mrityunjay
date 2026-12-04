import { checkAvailability } from "../services/inventoryService.js";
import RoomType from "../models/RoomType.js";

export async function getAvailability(req, res, next) {
  try {
    const { ci, co, room, rooms = 1 } = req.query;

    if (!ci || !co) {
      return res.status(400).json({
        error: "check-in (ci) and check-out (co) query parameters (YYYY-MM-DD) are required.",
      });
    }

    if (co <= ci) {
      return res.status(400).json({
        error: "Check-out date must be strictly after check-in date.",
      });
    }

    let roomCodes = [];
    if (room) {
      roomCodes = [String(room).toUpperCase()];
    } else {
      const types = await RoomType.find({ isActive: true }).select("code").lean();
      roomCodes = types.map((t) => t.code);
    }

    const availabilityResults = {};

    for (const code of roomCodes) {
      const result = await checkAvailability({
        roomTypeCode: code,
        checkInDate: ci,
        checkOutDate: co,
        roomQuantity: Number(rooms || 1),
      });

      availabilityResults[code.toLowerCase()] = {
        total: result.totalCapacity,
        available: result.minAvailable,
        isAvailable: result.isAvailable,
        nightDetails: result.nightDetails,
      };
    }

    res.json({
      success: true,
      checkIn: ci,
      checkOut: co,
      availability: availabilityResults,
    });
  } catch (err) {
    next(err);
  }
}
