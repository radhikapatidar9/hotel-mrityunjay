import RoomType from "../models/RoomType.js";
import RoomInventory from "../models/RoomInventory.js";
import InventoryBlock from "../models/InventoryBlock.js";
import Booking from "../models/Booking.js";
import { isDbConnected, runWithTransaction } from "../config/db.js";
import { HOLD_DURATION_MINUTES, BOOKING_STATUS, PAYMENT_STATUS } from "../config/constants.js";
import { getDateArray, getNightsBetween } from "../utils/helpers.js";

function assertDatabaseReady() {
  if (!isDbConnected()) {
    const err = new Error("Database connection unavailable.");
    err.status = 503;
    err.code = "DATABASE_UNAVAILABLE";
    throw err;
  }
}

/**
 * Ensures a RoomInventory record exists for the given roomType and date.
 */
async function getOrCreateInventory(roomTypeId, dateStr, defaultTotal = 22, session = null) {
  let inv = await RoomInventory.findOne({ roomType: roomTypeId, date: dateStr }).session(session);
  if (!inv) {
    try {
      const created = await RoomInventory.create(
        [
          {
            roomType: roomTypeId,
            date: dateStr,
            totalRooms: defaultTotal,
            bookedCount: 0,
            heldCount: 0,
            blockedCount: 0,
            isBlocked: false,
          },
        ],
        session ? { session } : {}
      );
      inv = created[0];
    } catch {
      inv = await RoomInventory.findOne({ roomType: roomTypeId, date: dateStr }).session(session);
    }
  }
  return inv;
}

/**
 * Checks available room count for a specific category across a date range.
 * Availability is computed strictly from MongoDB RoomInventory (confirmed bookings, active holds, and blocked rooms).
 */
export async function checkAvailability({
  roomTypeCode = "DELUXE",
  checkInDate,
  checkOutDate,
  roomQuantity = 1,
}) {
  assertDatabaseReady();

  const room = await RoomType.findOne({ code: roomTypeCode.toUpperCase(), isActive: true }).lean();
  if (!room) {
    const err = new Error(`Room type ${roomTypeCode} not found.`);
    err.status = 404;
    throw err;
  }

  const nights = getNightsBetween(checkInDate, checkOutDate);
  if (nights < 1) {
    const err = new Error("Check-out must be after check-in.");
    err.status = 400;
    throw err;
  }
  const dates = getDateArray(checkInDate, nights);

  const totalCapacity = room.totalRooms || 22;
  let minAvailable = totalCapacity;
  const nightDetails = [];

  for (const dateStr of dates) {
    const inv = await getOrCreateInventory(room._id, dateStr, totalCapacity);
    const availableForDate = inv.isBlocked
      ? 0
      : Math.max(0, inv.totalRooms - inv.bookedCount - inv.heldCount - (inv.blockedCount || 0));

    if (availableForDate < minAvailable) {
      minAvailable = availableForDate;
    }

    nightDetails.push({
      date: dateStr,
      total: inv.totalRooms,
      occupied: inv.bookedCount,
      held: inv.heldCount,
      blocked: inv.isBlocked ? inv.totalRooms : inv.blockedCount || 0,
      isBlocked: Boolean(inv.isBlocked),
      available: availableForDate,
    });
  }

  return {
    roomTypeCode: room.code,
    roomName: room.name,
    totalCapacity,
    minAvailable,
    isAvailable: minAvailable >= Number(roomQuantity),
    nightDetails,
  };
}

/**
 * ATOMIC BOOKING HOLD:
 * Locks inventory for 15 minutes across all requested dates using MongoDB transaction (on replica sets)
 * or atomic conditional $inc + deterministic rollback (on standalone instances).
 */
export async function acquireBookingHoldAtomic({
  bookingReference,
  roomTypeCode = "DELUXE",
  checkInDate,
  checkOutDate,
  roomQuantity = 1,
  customerId = null,
  guest,
  pricing,
  source = "Website",
}) {
  assertDatabaseReady();

  const room = await RoomType.findOne({ code: roomTypeCode.toUpperCase(), isActive: true });
  if (!room) {
    const err = new Error(`Room category ${roomTypeCode} not found.`);
    err.status = 404;
    throw err;
  }

  const nights = getNightsBetween(checkInDate, checkOutDate);
  if (nights < 1) {
    const err = new Error("Check-out date must be after check-in date.");
    err.status = 400;
    throw err;
  }

  const dates = getDateArray(checkInDate, nights);
  const qty = Number(roomQuantity || 1);
  const successfullyHeldDates = [];

  try {
    const result = await runWithTransaction(async (session) => {
      for (const dateStr of dates) {
        await getOrCreateInventory(room._id, dateStr, room.totalRooms, session);

        const updated = await RoomInventory.findOneAndUpdate(
          {
            roomType: room._id,
            date: dateStr,
            isBlocked: { $ne: true },
            $expr: {
              $gte: [
                {
                  $subtract: [
                    "$totalRooms",
                    { $add: ["$bookedCount", "$heldCount", { $ifNull: ["$blockedCount", 0] }] },
                  ],
                },
                qty,
              ],
            },
          },
          { $inc: { heldCount: qty } },
          { new: true, session }
        );

        if (!updated) {
          throw new Error("NO_ROOMS_AVAILABLE");
        }

        if (!session) {
          successfullyHeldDates.push(dateStr);
        }
      }

      const holdExpiresAt = new Date(Date.now() + HOLD_DURATION_MINUTES * 60 * 1000);

      const created = await Booking.create(
        [
          {
            bookingReference,
            customer: customerId || undefined,
            roomType: room._id,
            roomTypeCode: room.code,
            roomQuantity: qty,
            checkInDate,
            checkOutDate,
            nights,
            adults: pricing.adults || 2,
            children: pricing.children || 0,
            extraBeds: pricing.extraBeds || 0,
            guestName: guest.name.trim(),
            guestPhone: guest.phone.trim(),
            guestEmail: guest.email.trim().toLowerCase(),
            guestCity: guest.city || "",
            eta: guest.eta || "",
            gstNumber: guest.gstNumber || "",
            specialRequests: guest.specialRequests || "",
            status: BOOKING_STATUS.HOLD,
            paymentStatus: PAYMENT_STATUS.PENDING,
            holdExpiresAt,
            pricing: {
              ...pricing,
              advancePaidPaise: 0,
              remainingAmountPaise: pricing.totalAmountPaise,
            },
            source,
          },
        ],
        session ? { session } : {}
      );

      return {
        success: true,
        booking: created[0],
        holdExpiresAt,
      };
    });

    return result;
  } catch (err) {
    // Compensating rollback for standalone MongoDB
    for (const dateStr of successfullyHeldDates) {
      await RoomInventory.updateOne(
        { roomType: room._id, date: dateStr, heldCount: { $gte: qty } },
        { $inc: { heldCount: -qty } }
      );
    }

    if (err.message === "NO_ROOMS_AVAILABLE") {
      const error = new Error("No rooms available for the selected dates. Another guest may have reserved the room.");
      error.code = "NO_ROOMS_AVAILABLE";
      error.status = 409;
      throw error;
    }

    throw err;
  }
}

/**
 * Confirms a paid booking: moves heldCount to bookedCount across all booking dates.
 */
export async function confirmBookingInventory(booking, session = null) {
  const dates = getDateArray(booking.checkInDate, booking.nights);
  const qty = booking.roomQuantity || 1;

  for (const dateStr of dates) {
    await RoomInventory.updateOne(
      { roomType: booking.roomType, date: dateStr, heldCount: { $gte: qty } },
      {
        $inc: {
          heldCount: -qty,
          bookedCount: qty,
        },
      },
      session ? { session } : {}
    );
  }
}

/**
 * Releases held inventory for a cancelled, failed, or expired hold booking.
 */
export async function releaseBookingHold(booking, nextStatus = BOOKING_STATUS.CANCELLED, session = null) {
  if (booking.status !== BOOKING_STATUS.HOLD && booking.status !== BOOKING_STATUS.PENDING) {
    return;
  }

  const dates = getDateArray(booking.checkInDate, booking.nights);
  const qty = booking.roomQuantity || 1;

  for (const dateStr of dates) {
    await RoomInventory.updateOne(
      { roomType: booking.roomType, date: dateStr, heldCount: { $gte: qty } },
      { $inc: { heldCount: -qty } },
      session ? { session } : {}
    );
  }

  booking.status = nextStatus;
  if (session) {
    await booking.save({ session });
  } else {
    await booking.save();
  }
}

/**
 * Background worker task: sweeps all expired holds (> 15 minutes) and restores inventory.
 */
export async function cleanupExpiredHolds() {
  if (!isDbConnected()) return { releasedCount: 0 };

  const now = new Date();
  const expiredBookings = await Booking.find({
    status: { $in: [BOOKING_STATUS.HOLD, BOOKING_STATUS.PENDING] },
    holdExpiresAt: { $lt: now },
  });

  let releasedCount = 0;
  for (const b of expiredBookings) {
    await releaseBookingHold(b, BOOKING_STATUS.EXPIRED);
    releasedCount++;
  }

  return { releasedCount };
}

/**
 * Date blocking functionality for the 14-day admin calendar.
 */
export async function setDateBlockStatus({
  roomTypeCode = "DELUXE",
  date,
  isBlocked,
  blockReason = "",
  userId = null,
}) {
  assertDatabaseReady();

  const room = await RoomType.findOne({ code: roomTypeCode.toUpperCase() });
  if (!room) throw new Error(`Room type ${roomTypeCode} not found.`);

  if (isBlocked) {
    const activeBooking = await Booking.findOne({
      roomType: room._id,
      checkInDate: { $lte: date },
      checkOutDate: { $gt: date },
      status: { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN] },
    });

    if (activeBooking) {
      const err = new Error(`Cannot block ${date}: Confirmed booking (${activeBooking.bookingReference}) already exists.`);
      err.status = 400;
      throw err;
    }
  }

  const inv = await getOrCreateInventory(room._id, date, room.totalRooms);
  inv.isBlocked = Boolean(isBlocked);
  inv.blockReason = blockReason || "";
  if (userId && String(userId).match(/^[0-9a-fA-F]{24}$/)) {
    inv.blockedBy = userId;
  }
  await inv.save();

  return inv;
}

/**
 * Releases bookedCount when a confirmed booking is cancelled.
 */
export async function releaseConfirmedBookingInventory(booking, session = null) {
  const dates = getDateArray(booking.checkInDate, booking.nights);
  const qty = booking.roomQuantity || 1;

  for (const dateStr of dates) {
    await RoomInventory.updateOne(
      { roomType: booking.roomType, date: dateStr, bookedCount: { $gte: qty } },
      { $inc: { bookedCount: -qty } },
      session ? { session } : {}
    );
  }
}

/**
 * Atomically reserves confirmed inventory (used for admin walk-in/phone bookings).
 */
export async function reserveConfirmedBookingAtomic({
  roomTypeCode = "DELUXE",
  checkInDate,
  checkOutDate,
  roomQuantity = 1,
}) {
  assertDatabaseReady();

  const room = await RoomType.findOne({ code: roomTypeCode.toUpperCase() });
  if (!room) throw new Error(`Room category ${roomTypeCode} not found.`);

  const nights = getNightsBetween(checkInDate, checkOutDate);
  if (nights < 1) throw new Error("Check-out must be after check-in.");

  const dates = getDateArray(checkInDate, nights);
  const qty = Number(roomQuantity || 1);
  const reservedDates = [];

  try {
    for (const dateStr of dates) {
      await getOrCreateInventory(room._id, dateStr, room.totalRooms);
      const updated = await RoomInventory.findOneAndUpdate(
        {
          roomType: room._id,
          date: dateStr,
          isBlocked: { $ne: true },
          $expr: {
            $gte: [
              {
                $subtract: [
                  "$totalRooms",
                  { $add: ["$bookedCount", "$heldCount", { $ifNull: ["$blockedCount", 0] }] },
                ],
              },
              qty,
            ],
          },
        },
        { $inc: { bookedCount: qty } },
        { new: true }
      );
      if (!updated) throw new Error("NO_ROOMS_AVAILABLE");
      reservedDates.push(dateStr);
    }
    return true;
  } catch (err) {
    for (const dateStr of reservedDates) {
      await RoomInventory.updateOne(
        { roomType: room._id, date: dateStr, bookedCount: { $gte: qty } },
        { $inc: { bookedCount: -qty } }
      );
    }
    if (err.message === "NO_ROOMS_AVAILABLE") {
      const error = new Error("Insufficient room inventory for the selected dates.");
      error.status = 409;
      throw error;
    }
    throw err;
  }
}

/**
 * Sets maintenance / partial blocked room count for a specific date.
 */
export async function setDateMaintenanceCount({
  roomTypeCode = "DELUXE",
  date,
  blockedCount = 0,
  blockReason = "",
  userId = null,
}) {
  assertDatabaseReady();

  const room = await RoomType.findOne({ code: roomTypeCode.toUpperCase() });
  if (!room) throw new Error(`Room type ${roomTypeCode} not found.`);

  const inv = await getOrCreateInventory(room._id, date, room.totalRooms);
  const count = Math.max(0, Math.min(inv.totalRooms, Number(blockedCount || 0)));

  if (count > inv.totalRooms - inv.bookedCount - inv.heldCount) {
    const err = new Error(
      `Cannot block ${count} rooms on ${date}: only ${inv.totalRooms - inv.bookedCount - inv.heldCount} unbooked rooms remain.`
    );
    err.status = 400;
    throw err;
  }

  inv.blockedCount = count;
  inv.blockReason = blockReason || "";
  if (userId && String(userId).match(/^[0-9a-fA-F]{24}$/)) {
    inv.blockedBy = userId;
  }
  await inv.save();
  return inv;
}

/**
 * Creates an InventoryBlock record across a date range and updates RoomInventory.
 */
export async function createInventoryBlockRecord({
  roomTypeCode = "DELUXE",
  startDate,
  endDate,
  blockedRooms,
  fullDayBlock = false,
  reason = "Maintenance",
  userId = null,
}) {
  assertDatabaseReady();
  const room = await RoomType.findOne({ code: roomTypeCode.toUpperCase() });
  if (!room) throw new Error(`Room type ${roomTypeCode} not found.`);

  const nights = Math.max(1, getNightsBetween(startDate, endDate) + 1);
  const dates = getDateArray(startDate, nights);
  const roomsToBlock = fullDayBlock ? room.totalRooms : Math.max(1, Number(blockedRooms || 1));

  for (const d of dates) {
    if (fullDayBlock) {
      await setDateBlockStatus({
        roomTypeCode: room.code,
        date: d,
        isBlocked: true,
        blockReason: reason,
        userId,
      });
    } else {
      await setDateMaintenanceCount({
        roomTypeCode: room.code,
        date: d,
        blockedCount: roomsToBlock,
        blockReason: reason,
        userId,
      });
    }
  }

  return InventoryBlock.create({
    roomType: room._id,
    roomTypeCode: room.code,
    startDate,
    endDate,
    blockedRooms: roomsToBlock,
    fullDayBlock,
    reason,
    isActive: true,
    ...(userId && String(userId).match(/^[0-9a-fA-F]{24}$/) ? { createdBy: userId } : {}),
  });
}

export async function removeInventoryBlockRecord(blockId) {
  assertDatabaseReady();
  const block = await InventoryBlock.findById(blockId);
  if (!block) {
    const err = new Error("Inventory block record not found.");
    err.status = 404;
    throw err;
  }

  const nights = Math.max(1, getNightsBetween(block.startDate, block.endDate) + 1);
  const dates = getDateArray(block.startDate, nights);

  for (const d of dates) {
    if (block.fullDayBlock) {
      await setDateBlockStatus({
        roomTypeCode: block.roomTypeCode,
        date: d,
        isBlocked: false,
        blockReason: "",
      });
    } else {
      await RoomInventory.updateOne(
        { roomType: block.roomType, date: d },
        { $set: { blockedCount: 0, blockReason: "" } }
      );
    }
  }

  block.isActive = false;
  await block.save();
  return block;
}
