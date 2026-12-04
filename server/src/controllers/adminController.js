import crypto from "crypto";
import Booking from "../models/Booking.js";
import RoomType from "../models/RoomType.js";
import RoomInventory from "../models/RoomInventory.js";
import InventoryBlock from "../models/InventoryBlock.js";
import Coupon from "../models/Coupon.js";
import Admin from "../models/Admin.js";
import EmailLog from "../models/EmailLog.js";
import Enquiry from "../models/Enquiry.js";
import Customer from "../models/Customer.js";
import Payment from "../models/Payment.js";
import HotelSetting from "../models/HotelSetting.js";
import AuditLog from "../models/AuditLog.js";
import {
  setDateBlockStatus,
  setDateMaintenanceCount,
  confirmBookingInventory,
  releaseBookingHold,
  releaseConfirmedBookingInventory,
  reserveConfirmedBookingAtomic,
  createInventoryBlockRecord,
  removeInventoryBlockRecord,
} from "../services/inventoryService.js";
import { retryEmail, sendBookingCancellation } from "../services/emailService.js";
import { hashPassword, generateBookingReference } from "../utils/crypto.js";
import { BOOKING_STATUS, PAYMENT_STATUS, HOTEL_DETAILS, USER_ROLES } from "../config/constants.js";
import { getDateArray, getNightsBetween } from "../utils/helpers.js";

async function recordAudit(req, action, resource, resourceId, details = {}) {
  try {
    await AuditLog.create({
      actor: req.user?._id && String(req.user._id).match(/^[0-9a-fA-F]{24}$/) ? req.user._id : undefined,
      actorEmail: req.user?.email || "system",
      actorRole: req.user?.role || "owner",
      action,
      resource,
      resourceId: resourceId ? String(resourceId) : undefined,
      details,
      ipAddress: req.ip,
    });
  } catch (err) {
    console.error("[AuditLog Error]", err.message);
  }
}

/**
 * 1. Bookings Management (Search, Filters, Pagination)
 */
export async function getBookings(req, res, next) {
  try {
    const { status, date, checkIn, checkOut, paymentStatus, search, source, page = 1, limit = 100 } = req.query;
    const filter = {};

    if (status) {
      filter.status = String(status).toLowerCase();
    }
    if (source) {
      filter.source = source;
    }
    if (paymentStatus) {
      filter.paymentStatus = String(paymentStatus).toLowerCase();
    }
    if (checkIn) {
      filter.checkInDate = checkIn;
    }
    if (checkOut) {
      filter.checkOutDate = checkOut;
    }
    if (date) {
      filter.$and = [{ checkInDate: { $lte: date } }, { checkOutDate: { $gt: date } }];
    }
    if (search) {
      filter.$or = [
        { bookingReference: { $regex: search, $options: "i" } },
        { guestName: { $regex: search, $options: "i" } },
        { guestPhone: { $regex: search, $options: "i" } },
        { guestEmail: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, Number(page || 1));
    const limitNum = Math.min(250, Math.max(1, Number(limit || 100)));

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("roomType", "name code")
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    const bookingIds = bookings.map((b) => b._id);
    const refs = bookings.map((b) => b.bookingReference);

    const [payments, emailLogs] = await Promise.all([
      Payment.find({ booking: { $in: bookingIds } }).sort({ createdAt: -1 }).lean(),
      EmailLog.find({ bookingReference: { $in: refs }, type: "booking_confirmation" })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const paymentByBooking = {};
    payments.forEach((p) => {
      if (!paymentByBooking[String(p.booking)]) {
        paymentByBooking[String(p.booking)] = p;
      }
    });
    const emailByRef = {};
    emailLogs.forEach((e) => {
      if (!emailByRef[e.bookingReference]) emailByRef[e.bookingReference] = e;
    });

    const formatted = bookings.map((b) => {
      const pay = paymentByBooking[String(b._id)];
      const em = emailByRef[b.bookingReference];
      return {
        id: b.bookingReference,
        mongoId: b._id,
        booking_reference: b.bookingReference,
        created_at: b.createdAt,
        check_in_date: b.checkInDate,
        check_out_date: b.checkOutDate,
        nights: b.nights,
        room_quantity: b.roomQuantity || 1,
        adults: b.adults,
        children: b.children,
        extra_beds: b.extraBeds || 0,
        roomId: b.roomTypeCode ? b.roomTypeCode.toLowerCase() : "deluxe",
        room_name: b.roomType?.name || "Deluxe Room",
        guest_name: b.guestName,
        guest_phone: b.guestPhone,
        guest_email: b.guestEmail,
        guest_city: b.guestCity || "",
        special_requests: b.specialRequests || "",
        total_amount_paise: b.pricing?.totalAmountPaise || 0,
        base_amount_paise: b.pricing?.baseAmountPaise || 0,
        weekend_surcharge_paise: b.pricing?.weekendSurchargePaise || 0,
        extra_bed_amount_paise: b.pricing?.extraBedAmountPaise || 0,
        discount_paise: b.pricing?.discountPaise || 0,
        gst_paise: b.pricing?.gstPaise || 0,
        advance_paid_paise: b.pricing?.advancePaidPaise || 0,
        remaining_amount_paise: b.pricing?.remainingAmountPaise || 0,
        status: b.status,
        payment_status: pay?.status || b.paymentStatus || "pending",
        razorpay_order_id: pay?.razorpayOrderId || b.razorpayOrderId || null,
        razorpay_payment_id: pay?.razorpayPaymentId || b.razorpayPaymentId || null,
        email_status: em?.status || "not_sent",
        source: b.source || "Website",
      };
    });

    res.json({
      success: true,
      bookings: formatted,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getBookingById(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await Booking.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingReference: id.toUpperCase() }],
    }).populate("roomType", "name code");

    if (!booking) {
      return res.status(404).json({ error: "Booking record not found." });
    }

    const [payments, emailLogs] = await Promise.all([
      Payment.find({ booking: booking._id }).sort({ createdAt: -1 }).lean(),
      EmailLog.find({ bookingReference: booking.bookingReference }).sort({ createdAt: -1 }).lean(),
    ]);

    res.json({ success: true, booking, payment: payments[0] || null, payments, emailLogs });
  } catch (err) {
    next(err);
  }
}

async function applyBookingStatusTransition(req, booking, nextStatusRaw, cancellationReason) {
  const prevStatus = booking.status;
  const nextStatus = String(nextStatusRaw).toLowerCase();

  if (!Object.values(BOOKING_STATUS).includes(nextStatus)) {
    const err = new Error(`Invalid booking status: ${nextStatusRaw}`);
    err.status = 400;
    throw err;
  }

  if (prevStatus === nextStatus) {
    return booking;
  }

  if ((prevStatus === BOOKING_STATUS.HOLD || prevStatus === BOOKING_STATUS.PENDING) && nextStatus === BOOKING_STATUS.CONFIRMED) {
    await confirmBookingInventory(booking);
  } else if (nextStatus === BOOKING_STATUS.CANCELLED && (prevStatus === BOOKING_STATUS.HOLD || prevStatus === BOOKING_STATUS.PENDING)) {
    await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
  } else if (
    nextStatus === BOOKING_STATUS.CANCELLED &&
    (prevStatus === BOOKING_STATUS.CONFIRMED || prevStatus === BOOKING_STATUS.CHECKED_IN)
  ) {
    await releaseConfirmedBookingInventory(booking);
    booking.cancelledAt = new Date();
    booking.cancelledBy = `admin:${req.user?.email || "staff"}`;
    if (cancellationReason) booking.cancellationReason = cancellationReason;
    sendBookingCancellation(booking, cancellationReason || "Cancelled by hotel administration").catch(() => {});
  }

  booking.status = nextStatus;
  await booking.save();

  await recordAudit(req, "BOOKING_STATUS_CHANGED", "Booking", booking.bookingReference, {
    prevStatus,
    newStatus: booking.status,
  });

  return booking;
}

export async function patchBookingById(req, res, next) {
  try {
    const { id } = req.params;
    const { status, guestName, guestPhone, eta, specialRequests, cancellationReason } = req.body;

    const booking = await Booking.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingReference: id.toUpperCase() }],
    });

    if (!booking) {
      return res.status(404).json({ error: "Booking record not found." });
    }

    if (guestName) booking.guestName = guestName;
    if (guestPhone) booking.guestPhone = guestPhone;
    if (eta !== undefined) booking.eta = eta;
    if (specialRequests !== undefined) booking.specialRequests = specialRequests;

    if (status) {
      await applyBookingStatusTransition(req, booking, status, cancellationReason);
    } else {
      await booking.save();
      await recordAudit(req, "BOOKING_UPDATED", "Booking", booking.bookingReference, {
        guestName,
        guestPhone,
      });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const { action, bookingId, status, newBooking } = req.body;

    if (action === "update_status" && bookingId && status) {
      const booking = await Booking.findOne({
        $or: [{ _id: bookingId.match(/^[0-9a-fA-F]{24}$/) ? bookingId : null }, { bookingReference: bookingId }],
      });

      if (!booking) {
        return res.status(404).json({ error: "Booking record not found." });
      }

      await applyBookingStatusTransition(req, booking, status);
      return res.json({ success: true, message: `Booking status updated to ${status}` });
    }

    if (action === "create_manual" && newBooking) {
      const room = await RoomType.findOne({ code: (newBooking.roomId || "deluxe").toUpperCase() });
      const nights = Math.max(1, getNightsBetween(newBooking.checkIn, newBooking.checkOut));
      const qty = Math.max(1, Number(newBooking.roomQuantity || 1));
      const bookingReference = generateBookingReference();

      await reserveConfirmedBookingAtomic({
        roomTypeCode: room?.code || "DELUXE",
        checkInDate: newBooking.checkIn,
        checkOutDate: newBooking.checkOut,
        roomQuantity: qty,
      });

      const basePaise = (room?.basePriceRupees || 3500) * 100 * nights * qty;
      const gstPaise = Math.round(basePaise * 0.05);
      const totalPaise = basePaise + gstPaise;
      const isPaid = newBooking.payment === "Paid";

      const created = await Booking.create({
        bookingReference,
        roomType: room?._id,
        roomTypeCode: room?.code || "DELUXE",
        roomQuantity: qty,
        checkInDate: newBooking.checkIn,
        checkOutDate: newBooking.checkOut,
        nights,
        adults: newBooking.adults || 2,
        guestName: newBooking.name,
        guestPhone: newBooking.phone,
        guestEmail: (newBooking.email || "walkin@hotelmahamrityunjay.com").toLowerCase(),
        status: BOOKING_STATUS.CONFIRMED,
        paymentStatus: isPaid ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.PENDING,
        paymentVerified: isPaid,
        paymentVerifiedAt: isPaid ? new Date() : undefined,
        pricing: {
          roomQuantity: qty,
          pricePerRoomPerNightPaise: (room?.basePriceRupees || 3500) * 100,
          baseAmountPaise: basePaise,
          gstPaise,
          totalAmountPaise: totalPaise,
          advancePaidPaise: isPaid ? totalPaise : 0,
          remainingAmountPaise: isPaid ? 0 : totalPaise,
        },
        source: newBooking.source || "Walk-in",
      });

      await Customer.findOneAndUpdate(
        { email: created.guestEmail },
        {
          name: created.guestName,
          phone: created.guestPhone,
          $inc: { totalBookings: 1 },
          lastBookingDate: new Date(),
        },
        { upsert: true }
      );

      await recordAudit(req, "MANUAL_BOOKING_CREATED", "Booking", bookingReference, {
        source: newBooking.source || "Walk-in",
        roomQuantity: qty,
      });

      return res.status(201).json({ success: true, booking: created });
    }

    res.status(400).json({ error: "Invalid booking management action." });
  } catch (err) {
    next(err);
  }
}

/**
 * 2. Inventory Matrix, Date-wise Availability & Overlapping Reservations
 */
export async function getInventoryMatrix(req, res, next) {
  try {
    const startDate = req.query.startDate || new Date().toISOString().slice(0, 10);
    const days = Math.min(60, Math.max(1, Number(req.query.days || 14)));
    const dates = getDateArray(startDate, days);

    const room = await RoomType.findOne({ code: "DELUXE" }).lean();
    const totalRooms = room?.totalRooms || 22;
    const blockedDatesMap = {};
    const invMap = {};

    const [invs, activeBlocks, overlappingBookings] = await Promise.all([
      room ? RoomInventory.find({ roomType: room._id, date: { $in: dates } }).lean() : [],
      InventoryBlock.find({ isActive: true, endDate: { $gte: dates[0] } }).sort({ startDate: 1 }).lean(),
      Booking.find({
        status: { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN, BOOKING_STATUS.HOLD] },
        checkInDate: { $lte: dates[dates.length - 1] },
        checkOutDate: { $gt: dates[0] },
      })
        .select("bookingReference guestName checkInDate checkOutDate roomQuantity status")
        .lean(),
    ]);

    invs.forEach((inv) => {
      invMap[inv.date] = inv;
      if (inv.isBlocked) {
        blockedDatesMap[`deluxe_${inv.date}`] = true;
      }
    });

    const matrix = dates.map((d) => {
      const inv = invMap[d];
      const occupiedRooms = inv?.bookedCount || 0;
      const heldRooms = inv?.heldCount || 0;
      const blockedRooms = inv?.isBlocked ? totalRooms : inv?.blockedCount || 0;
      const isBlocked = Boolean(inv?.isBlocked);
      const availableRooms = isBlocked
        ? 0
        : Math.max(0, totalRooms - occupiedRooms - heldRooms - blockedRooms);

      const overlapping = overlappingBookings.filter((b) => b.checkInDate <= d && b.checkOutDate > d);

      return {
        date: d,
        totalRooms,
        bookedCount: occupiedRooms,
        occupiedRooms,
        heldCount: heldRooms,
        heldRooms,
        blockedCount: blockedRooms,
        blockedRooms,
        isBlocked,
        blockReason: inv?.blockReason || "",
        availableRooms,
        overlappingCount: overlapping.length,
        overlappingBookings: overlapping.map((b) => ({
          bookingReference: b.bookingReference,
          guestName: b.guestName,
          roomQuantity: b.roomQuantity,
          status: b.status,
        })),
      };
    });

    res.json({
      success: true,
      totalRooms,
      blockedDates: blockedDatesMap,
      matrix,
      blocks: activeBlocks,
    });
  } catch (err) {
    next(err);
  }
}

export async function setInventoryBlock(req, res, next) {
  try {
    const { roomCode = "deluxe", date, isBlocked, blockedCount, note } = req.body;

    if (!date) {
      return res.status(400).json({ error: "date (YYYY-MM-DD) is required." });
    }

    if (blockedCount !== undefined) {
      const updated = await setDateMaintenanceCount({
        roomTypeCode: roomCode,
        date,
        blockedCount: Number(blockedCount),
        blockReason: note,
        userId: req.user?._id,
      });
      await recordAudit(req, "INVENTORY_MAINTENANCE_UPDATED", "RoomInventory", date, {
        blockedCount: Number(blockedCount),
        note,
      });
      return res.json({
        success: true,
        message: `Updated blocked/maintenance rooms for ${date} to ${updated.blockedCount}.`,
        inventory: updated,
      });
    }

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({ error: "Provide isBlocked (boolean) or blockedCount (number)." });
    }

    const updated = await setDateBlockStatus({
      roomTypeCode: roomCode,
      date,
      isBlocked,
      blockReason: note,
      userId: req.user?._id,
    });

    await recordAudit(req, isBlocked ? "INVENTORY_DATE_BLOCKED" : "INVENTORY_DATE_UNBLOCKED", "RoomInventory", date, {
      note,
    });

    res.json({
      success: true,
      message: `Date ${date} ${isBlocked ? "blocked" : "unblocked"} successfully.`,
      inventory: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function createInventoryBlock(req, res, next) {
  try {
    const { roomCode = "DELUXE", startDate, endDate, date, blockedRooms = 1, fullDayBlock = false, reason } = req.body;
    const sDate = startDate || date;
    const eDate = endDate || sDate;

    if (!sDate) {
      return res.status(400).json({ error: "startDate (YYYY-MM-DD) is required." });
    }

    const block = await createInventoryBlockRecord({
      roomTypeCode: roomCode,
      startDate: sDate,
      endDate: eDate,
      blockedRooms: Number(blockedRooms),
      fullDayBlock: Boolean(fullDayBlock),
      reason: reason || "Maintenance block",
      userId: req.user?._id,
    });

    await recordAudit(req, "INVENTORY_BLOCK_CREATED", "InventoryBlock", block._id, {
      startDate: sDate,
      endDate: eDate,
      blockedRooms,
      fullDayBlock,
    });

    res.status(201).json({ success: true, block });
  } catch (err) {
    next(err);
  }
}

export async function deleteInventoryBlock(req, res, next) {
  try {
    const block = await removeInventoryBlockRecord(req.params.id);
    await recordAudit(req, "INVENTORY_BLOCK_REMOVED", "InventoryBlock", block._id, {
      startDate: block.startDate,
      endDate: block.endDate,
    });
    res.json({ success: true, message: "Inventory block removed.", block });
  } catch (err) {
    next(err);
  }
}

/**
 * 3. Dynamic Pricing Management
 */
export async function getPricing(req, res, next) {
  try {
    const [rooms, settingDoc] = await Promise.all([
      RoomType.find({ isActive: true }).lean(),
      HotelSetting.findOne({ key: "hotel_config" }).lean(),
    ]);

    const settingsVal = settingDoc?.value || {};
    const deluxeRoom = rooms.find((r) => r.code?.toUpperCase() === "DELUXE");

    const rates = {
      deluxe: deluxeRoom?.basePriceRupees || settingsVal.basePriceRupees || 3500,
      extraBed: deluxeRoom?.extraBedPriceRupees || settingsVal.extraBedPriceRupees || 1000,
      weekendUplift: settingsVal.weekendSurchargePercent !== undefined ? settingsVal.weekendSurchargePercent : 10,
    };

    res.json({ success: true, rates });
  } catch (err) {
    next(err);
  }
}

export async function updatePricing(req, res, next) {
  try {
    const { roomCode, basePriceRupees, date, customRatePaise, action, rates } = req.body;

    if (action === "update_base_rates" || rates) {
      const deluxePrice = rates?.deluxe !== undefined ? Number(rates.deluxe) : Number(basePriceRupees || 3500);
      const extraBedPrice = rates?.extraBed !== undefined ? Number(rates.extraBed) : undefined;
      const weekendUplift = rates?.weekendUplift !== undefined ? Number(rates.weekendUplift) : undefined;

      const roomUpdate = { basePriceRupees: deluxePrice };
      if (extraBedPrice !== undefined) roomUpdate.extraBedPriceRupees = extraBedPrice;

      await RoomType.findOneAndUpdate({ code: "DELUXE" }, roomUpdate, { upsert: true, new: true });

      const existingSetting = await HotelSetting.findOne({ key: "hotel_config" });
      const currentVal = existingSetting?.value || { ...HOTEL_DETAILS };
      const updatedVal = {
        ...currentVal,
        basePriceRupees: deluxePrice,
        ...(extraBedPrice !== undefined ? { extraBedPriceRupees: extraBedPrice } : {}),
        ...(weekendUplift !== undefined ? { weekendSurchargePercent: weekendUplift } : {}),
      };

      await HotelSetting.findOneAndUpdate({ key: "hotel_config" }, { value: updatedVal }, { upsert: true, new: true });

      await recordAudit(req, "PRICING_UPDATED", "RoomType", "DELUXE", { rates: updatedVal });

      return res.json({
        success: true,
        rates: {
          deluxe: deluxePrice,
          extraBed: updatedVal.extraBedPriceRupees,
          weekendUplift: updatedVal.weekendSurchargePercent,
        },
        message: "Room tariffs and surcharges saved successfully.",
      });
    }

    if (roomCode && basePriceRupees) {
      const updated = await RoomType.findOneAndUpdate(
        { code: roomCode.toUpperCase() },
        { basePriceRupees: Number(basePriceRupees) },
        { new: true }
      );
      await HotelSetting.findOneAndUpdate(
        { key: "hotel_config" },
        { $set: { "value.basePriceRupees": Number(basePriceRupees) } },
        { upsert: true }
      );
      await recordAudit(req, "ROOM_PRICE_UPDATED", "RoomType", roomCode, { basePriceRupees });
      return res.json({ success: true, roomType: updated });
    }

    if (date && customRatePaise) {
      const room = await RoomType.findOne({ code: (roomCode || "deluxe").toUpperCase() });
      await RoomInventory.findOneAndUpdate(
        { roomType: room?._id, date },
        { customRatePaise: Number(customRatePaise) },
        { upsert: true }
      );
      await recordAudit(req, "SEASONAL_RATE_SAVED", "RoomInventory", date, { customRatePaise });
      return res.json({ success: true, message: `Seasonal rate saved for ${date}` });
    }

    res.status(400).json({ error: "Provide roomCode and basePriceRupees, rates object, or date and customRatePaise." });
  } catch (err) {
    next(err);
  }
}

/**
 * 4. Coupons & Offers CRUD
 */
export async function getCoupons(req, res, next) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
}

export async function createCoupon(req, res, next) {
  try {
    const { code, title, discountPercent, validFrom, validUntil, maxUses } = req.body;

    if (!code || !title || !discountPercent) {
      return res.status(400).json({ error: "code, title, and discountPercent are required." });
    }

    const cleanCode = code.trim().toUpperCase();
    const existing = await Coupon.findOne({ code: cleanCode });
    if (existing) {
      return res.status(409).json({ error: `Coupon '${cleanCode}' already exists.` });
    }

    const coupon = await Coupon.create({
      code: cleanCode,
      title: title.trim(),
      discountPercent: Number(discountPercent),
      validFrom: validFrom ? new Date(validFrom) : null,
      validUntil: validUntil ? new Date(validUntil) : null,
      maxUses: maxUses ? Number(maxUses) : undefined,
      isActive: true,
    });

    await recordAudit(req, "COUPON_CREATED", "Coupon", cleanCode, { discountPercent });

    res.status(201).json({ success: true, coupon });
  } catch (err) {
    next(err);
  }
}

export async function toggleCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const coupon = await Coupon.findByIdAndUpdate(id, { isActive }, { new: true });
    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found." });
    }
    await recordAudit(req, "COUPON_TOGGLED", "Coupon", coupon.code, { isActive });
    res.json({ success: true, coupon });
  } catch (err) {
    next(err);
  }
}

export async function deleteCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await Coupon.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Coupon not found." });
    }
    await recordAudit(req, "COUPON_DELETED", "Coupon", deleted.code);
    res.json({ success: true, message: "Coupon deleted successfully." });
  } catch (err) {
    next(err);
  }
}

/**
 * 5. Staff Accounts & RBAC
 */
export async function getStaff(req, res, next) {
  try {
    const staff = await Admin.find().select("-passwordHash -refreshTokenHash").sort({ createdAt: -1 }).lean();
    res.json({ success: true, staff });
  } catch (err) {
    next(err);
  }
}

export async function createStaff(req, res, next) {
  try {
    const { email, password, fullName, role } = req.body;

    if (!email || !fullName) {
      return res.status(400).json({ error: "email and fullName are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await Admin.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: "Staff account with this email already exists." });
    }

    const rawPassword = password || crypto.randomBytes(12).toString("base64url");
    if (String(rawPassword).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long." });
    }

    const passwordHash = await hashPassword(rawPassword);
    const admin = await Admin.create({
      email: cleanEmail,
      passwordHash,
      fullName: fullName.trim(),
      role: role || USER_ROLES.FRONT_DESK,
      isActive: true,
    });

    await recordAudit(req, "STAFF_CREATED", "Admin", cleanEmail, { role: admin.role });

    res.status(201).json({
      success: true,
      staff: {
        id: admin._id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        isActive: admin.isActive,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 6. Customer Management (Aggregated from MongoDB)
 */
export async function getCustomers(req, res, next) {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, Number(page || 1));
    const limitNum = Math.min(200, Math.max(1, Number(limit || 50)));

    const [customers, total] = await Promise.all([
      Customer.find(filter)
        .select("-passwordHash")
        .sort({ updatedAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Customer.countDocuments(filter),
    ]);

    const emails = customers.map((c) => c.email.toLowerCase());
    const bookings = await Booking.find({ guestEmail: { $in: emails } })
      .sort({ createdAt: -1 })
      .lean();

    const statsByEmail = {};
    bookings.forEach((b) => {
      const em = b.guestEmail.toLowerCase();
      if (!statsByEmail[em]) {
        statsByEmail[em] = {
          totalBookings: 0,
          confirmedBookings: 0,
          cancelledBookings: 0,
          totalSpentPaise: 0,
          latestBooking: b,
        };
      }
      statsByEmail[em].totalBookings += 1;
      if ([BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN, BOOKING_STATUS.CHECKED_OUT, BOOKING_STATUS.COMPLETED].includes(b.status)) {
        statsByEmail[em].confirmedBookings += 1;
        statsByEmail[em].totalSpentPaise += b.pricing?.advancePaidPaise || (b.paymentVerified ? b.pricing?.totalAmountPaise || 0 : 0);
      } else if (b.status === BOOKING_STATUS.CANCELLED) {
        statsByEmail[em].cancelledBookings += 1;
      }
    });

    const enriched = customers.map((c) => {
      const s = statsByEmail[c.email.toLowerCase()] || {
        totalBookings: c.totalBookings || 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
        totalSpentPaise: 0,
        latestBooking: null,
      };
      return {
        ...c,
        totalBookings: s.totalBookings,
        confirmedBookings: s.confirmedBookings,
        cancelledBookings: s.cancelledBookings,
        totalSpentPaise: s.totalSpentPaise,
        totalSpentRupees: Math.round(s.totalSpentPaise / 100),
        latestBooking: s.latestBooking
          ? {
              bookingReference: s.latestBooking.bookingReference,
              checkInDate: s.latestBooking.checkInDate,
              checkOutDate: s.latestBooking.checkOutDate,
              status: s.latestBooking.status,
            }
          : null,
      };
    });

    res.json({
      success: true,
      customers: enriched,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomerById(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id).select("-passwordHash").lean();
    if (!customer) {
      return res.status(404).json({ error: "Customer not found." });
    }

    const bookings = await Booking.find({
      $or: [{ customer: customer._id }, { guestEmail: customer.email.toLowerCase() }],
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, customer, bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * 7. Payments History (Admin)
 */
export async function getPayments(req, res, next) {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { bookingReference: { $regex: search, $options: "i" } },
        { razorpayOrderId: { $regex: search, $options: "i" } },
        { razorpayPaymentId: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, Number(page || 1));
    const limitNum = Math.min(200, Math.max(1, Number(limit || 50)));

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("booking", "guestName guestEmail guestPhone checkInDate checkOutDate status")
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Payment.countDocuments(filter),
    ]);

    res.json({
      success: true,
      payments,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 8. Email Logs & Retry Outbox
 */
export async function getEmailLogs(req, res, next) {
  try {
    const logs = await EmailLog.find().select("-htmlContent").sort({ lastAttemptAt: -1 }).limit(100).lean();
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
}

export async function retryEmailDispatch(req, res, next) {
  try {
    const logId = req.params.id || req.body?.logId;
    if (!logId) {
      return res.status(400).json({ error: "logId is required for re-dispatch." });
    }

    const updated = await retryEmail(logId);
    res.json({ success: true, message: "Email retry attempted.", log: updated });
  } catch (err) {
    next(err);
  }
}

/**
 * 9. Overview Dashboard Stats, Revenue & Occupancy Reports (100% Real MongoDB Queries)
 */
export async function getDashboardStats(req, res, next) {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const next14 = getDateArray(today, 14);

    const [
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      completedBookings,
      expiredBookings,
      activeGuests,
      totalCustomers,
      todaysArrivals,
      todaysDepartures,
      upcomingBookings,
      pendingEnquiries,
      room,
      todayInv,
      inv14Days,
      capturedPaymentsAgg,
      pendingPaymentsCount,
      successfulPaymentsCount,
      avgNightsAgg,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN] } }),
      Booking.countDocuments({ status: { $in: [BOOKING_STATUS.HOLD, BOOKING_STATUS.PENDING] } }),
      Booking.countDocuments({ status: BOOKING_STATUS.CANCELLED }),
      Booking.countDocuments({ status: { $in: [BOOKING_STATUS.CHECKED_OUT, BOOKING_STATUS.COMPLETED] } }),
      Booking.countDocuments({ status: BOOKING_STATUS.EXPIRED }),
      Booking.countDocuments({ status: BOOKING_STATUS.CHECKED_IN }),
      Customer.countDocuments(),
      Booking.countDocuments({
        checkInDate: today,
        status: { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN] },
      }),
      Booking.countDocuments({
        checkOutDate: today,
        status: { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN] },
      }),
      Booking.countDocuments({
        checkInDate: { $gt: today },
        status: BOOKING_STATUS.CONFIRMED,
      }),
      Enquiry.countDocuments({ status: "new" }),
      RoomType.findOne({ code: "DELUXE" }).lean(),
      RoomInventory.findOne({ date: today }).lean(),
      RoomInventory.find({ date: { $in: next14 } }).lean(),
      Payment.aggregate([
        { $match: { status: { $in: [PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.PAID] } } },
        { $group: { _id: null, total: { $sum: "$amountPaise" } } },
      ]),
      Payment.countDocuments({ status: { $in: [PAYMENT_STATUS.CREATED, PAYMENT_STATUS.PENDING] } }),
      Payment.countDocuments({ status: { $in: [PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.PAID] } }),
      Booking.aggregate([
        { $match: { status: { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN, BOOKING_STATUS.CHECKED_OUT, BOOKING_STATUS.COMPLETED] } } },
        { $group: { _id: null, avgNights: { $avg: "$nights" } } },
      ]),
    ]);

    const totalRooms = room?.totalRooms || 22;
    const occupiedRoomsToday = todayInv?.bookedCount || 0;
    const heldRoomsToday = todayInv?.heldCount || 0;
    const blockedRoomsToday = todayInv?.isBlocked ? totalRooms : todayInv?.blockedCount || 0;
    const availableRoomsToday = Math.max(0, totalRooms - occupiedRoomsToday - heldRoomsToday - blockedRoomsToday);

    const collectedRevenuePaise = capturedPaymentsAgg.length > 0 ? capturedPaymentsAgg[0].total : 0;
    const averageStayNights = avgNightsAgg.length > 0 ? Number(avgNightsAgg[0].avgNights.toFixed(1)) : 0;

    const invByDate = {};
    inv14Days.forEach((item) => {
      invByDate[item.date] = item;
    });

    const occupancyOutlook14Days = next14.map((d) => {
      const inv = invByDate[d];
      const occupied = inv?.bookedCount || 0;
      const percent = totalRooms > 0 ? Math.min(100, Math.round((occupied / totalRooms) * 100)) : 0;
      return {
        date: d,
        occupiedRooms: occupied,
        heldRooms: inv?.heldCount || 0,
        blockedRooms: inv?.isBlocked ? totalRooms : inv?.blockedCount || 0,
        totalRooms,
        occupancyPercent: percent,
      };
    });

    res.json({
      success: true,
      stats: {
        totalBookings,
        confirmedBookings,
        pendingBookings,
        pendingPayments: pendingBookings,
        cancelledBookings,
        completedBookings,
        expiredBookings,
        activeGuests,
        totalCustomers,
        todaysArrivals,
        todaysDepartures,
        upcomingBookings,
        pendingEnquiries,
        occupiedRoomsToday,
        heldRoomsToday,
        blockedRoomsToday,
        availableRoomsToday,
        totalRooms,
        pendingPaymentsCount,
        successfulPaymentsCount,
        totalRevenuePaise: collectedRevenuePaise,
        totalRevenueRupees: Math.round(collectedRevenuePaise / 100),
        averageStayNights,
        occupancyOutlook14Days,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getRevenueReport(req, res, next) {
  try {
    const [dailyRevenue, monthlyRevenue, paymentSummary] = await Promise.all([
      Payment.aggregate([
        { $match: { status: { $in: [PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.PAID] } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            amountPaise: { $sum: "$amountPaise" },
            transactions: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 30 },
      ]),
      Payment.aggregate([
        { $match: { status: { $in: [PAYMENT_STATUS.CAPTURED, PAYMENT_STATUS.PAID] } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            amountPaise: { $sum: "$amountPaise" },
            transactions: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 12 },
      ]),
      Payment.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            amountPaise: { $sum: "$amountPaise" },
          },
        },
      ]),
    ]);

    res.json({
      success: true,
      dailyRevenue: dailyRevenue.map((d) => ({
        date: d._id,
        amountPaise: d.amountPaise,
        amountRupees: Math.round(d.amountPaise / 100),
        transactions: d.transactions,
      })),
      monthlyRevenue: monthlyRevenue.map((m) => ({
        month: m._id,
        amountPaise: m.amountPaise,
        amountRupees: Math.round(m.amountPaise / 100),
        transactions: m.transactions,
      })),
      paymentSummary,
    });
  } catch (err) {
    next(err);
  }
}

export async function getOccupancyReport(req, res, next) {
  try {
    const startDate = req.query.startDate || new Date().toISOString().slice(0, 10);
    const days = Math.min(31, Math.max(1, Number(req.query.days || 14)));
    const dates = getDateArray(startDate, days);

    const room = await RoomType.findOne({ code: "DELUXE" }).lean();
    const totalRooms = room?.totalRooms || 22;
    const invs = room ? await RoomInventory.find({ roomType: room._id, date: { $in: dates } }).lean() : [];
    const invMap = {};
    invs.forEach((i) => {
      invMap[i.date] = i;
    });

    const occupancy = dates.map((d) => {
      const inv = invMap[d];
      const occupied = inv?.bookedCount || 0;
      const held = inv?.heldCount || 0;
      const blocked = inv?.isBlocked ? totalRooms : inv?.blockedCount || 0;
      const available = inv?.isBlocked ? 0 : Math.max(0, totalRooms - occupied - held - blocked);
      return {
        date: d,
        totalRooms,
        occupiedRooms: occupied,
        heldRooms: held,
        blockedRooms: blocked,
        availableRooms: available,
        occupancyPercent: totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0,
      };
    });

    res.json({ success: true, totalRooms, occupancy });
  } catch (err) {
    next(err);
  }
}

/**
 * 10. Hotel Settings & Pricing Configuration
 */
export async function getHotelSettings(req, res, next) {
  try {
    const [settingDoc, room] = await Promise.all([
      HotelSetting.findOne({ key: "hotel_config" }).lean(),
      RoomType.findOne({ code: "DELUXE" }).lean(),
    ]);

    const merged = {
      ...HOTEL_DETAILS,
      ...(settingDoc?.value || {}),
      deluxePriceRupees: room?.basePriceRupees || settingDoc?.value?.basePriceRupees || 3500,
      extraBedPriceRupees: room?.extraBedPriceRupees || settingDoc?.value?.extraBedPriceRupees || 1000,
      totalRooms: room?.totalRooms || settingDoc?.value?.totalRooms || 22,
      maxAdults: room?.maxAdults || settingDoc?.value?.maxAdultsPerRoom || 3,
      maxChildren: room?.maxChildren || settingDoc?.value?.maxChildrenPerRoom || 1,
    };

    res.json({ success: true, settings: merged });
  } catch (err) {
    next(err);
  }
}

export async function updateHotelSettings(req, res, next) {
  try {
    const {
      deluxePriceRupees,
      basePriceRupees,
      extraBedPriceRupees,
      defaultGstRate,
      gstRatePercent,
      weekendSurchargePercent,
      extraBedPerNight,
      extraBedTaxable,
      checkIn,
      checkInTime,
      checkOut,
      checkOutTime,
      maxAdults,
      maxChildren,
      totalRooms,
      cancellationPolicyHours,
    } = req.body;

    const effectiveRoomPrice = deluxePriceRupees !== undefined ? deluxePriceRupees : basePriceRupees;
    const effectiveGstRate =
      defaultGstRate !== undefined
        ? Number(defaultGstRate)
        : gstRatePercent !== undefined
        ? Number(gstRatePercent) / 100
        : undefined;
    const effectiveCheckIn = checkIn !== undefined ? checkIn : checkInTime;
    const effectiveCheckOut = checkOut !== undefined ? checkOut : checkOutTime;

    if (effectiveRoomPrice !== undefined && (Number(effectiveRoomPrice) < 100 || Number(effectiveRoomPrice) > 100000)) {
      return res.status(400).json({ error: "Deluxe room price must be between ₹100 and ₹1,00,000." });
    }
    if (effectiveGstRate !== undefined && (effectiveGstRate < 0 || effectiveGstRate > 0.28)) {
      return res.status(400).json({ error: "GST rate must be between 0% and 28%." });
    }
    if (totalRooms !== undefined && (Number(totalRooms) < 1 || Number(totalRooms) > 100)) {
      return res.status(400).json({ error: "Total room inventory must be between 1 and 100." });
    }

    const existing = await HotelSetting.findOne({ key: "hotel_config" });
    const currentVal = existing?.value || { ...HOTEL_DETAILS };

    const updatedVal = {
      ...currentVal,
      ...(effectiveRoomPrice !== undefined ? { basePriceRupees: Number(effectiveRoomPrice) } : {}),
      ...(extraBedPriceRupees !== undefined ? { extraBedPriceRupees: Number(extraBedPriceRupees) } : {}),
      ...(effectiveGstRate !== undefined ? { defaultGstRate: effectiveGstRate } : {}),
      ...(weekendSurchargePercent !== undefined ? { weekendSurchargePercent: Number(weekendSurchargePercent) } : {}),
      ...(extraBedPerNight !== undefined ? { extraBedPerNight: Boolean(extraBedPerNight) } : {}),
      ...(extraBedTaxable !== undefined ? { extraBedTaxable: Boolean(extraBedTaxable) } : {}),
      ...(effectiveCheckIn !== undefined ? { checkIn: String(effectiveCheckIn) } : {}),
      ...(effectiveCheckOut !== undefined ? { checkOut: String(effectiveCheckOut) } : {}),
      ...(maxAdults !== undefined ? { maxAdultsPerRoom: Number(maxAdults) } : {}),
      ...(maxChildren !== undefined ? { maxChildrenPerRoom: Number(maxChildren) } : {}),
      ...(totalRooms !== undefined ? { totalRooms: Number(totalRooms) } : {}),
      ...(cancellationPolicyHours !== undefined ? { cancellationPolicyHours: Number(cancellationPolicyHours) } : {}),
    };

    await HotelSetting.findOneAndUpdate({ key: "hotel_config" }, { value: updatedVal }, { upsert: true, new: true });

    const roomUpdate = {};
    if (effectiveRoomPrice !== undefined) roomUpdate.basePriceRupees = Number(effectiveRoomPrice);
    if (extraBedPriceRupees !== undefined) roomUpdate.extraBedPriceRupees = Number(extraBedPriceRupees);
    if (maxAdults !== undefined) roomUpdate.maxAdults = Number(maxAdults);
    if (maxChildren !== undefined) roomUpdate.maxChildren = Number(maxChildren);
    if (totalRooms !== undefined) roomUpdate.totalRooms = Number(totalRooms);

    if (Object.keys(roomUpdate).length > 0) {
      await RoomType.findOneAndUpdate({ code: "DELUXE" }, roomUpdate);
    }

    await recordAudit(req, "HOTEL_SETTINGS_UPDATED", "HotelSetting", "hotel_config", updatedVal);

    res.json({ success: true, settings: updatedVal, message: "Hotel settings updated successfully." });
  } catch (err) {
    next(err);
  }
}

/**
 * 11. Admin Audit Logs
 */
export async function getAuditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
}
