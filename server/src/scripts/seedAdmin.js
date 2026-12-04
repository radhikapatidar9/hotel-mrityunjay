import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import RoomType from "../models/RoomType.js";
import HotelSetting from "../models/HotelSetting.js";
import { DEFAULT_ROOM_TYPES, HOTEL_DETAILS, USER_ROLES } from "../config/constants.js";

/**
 * Initial Owner Administrator & Baseline Seed Script
 * Usage:
 *   npm run seed:admin
 *
 * Security rule: Never overwrites an existing administrator's password unless --force-reset is passed explicitly.
 */
async function provisionAdmin() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const fullName = process.env.INITIAL_ADMIN_NAME || "Hotel Owner";
  const forceReset = process.argv.includes("--force-reset");

  if (!email || !password) {
    console.error("ERROR: INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD environment variables are required.");
    process.exit(1);
  }

  if (password.length < 10) {
    console.error("ERROR: INITIAL_ADMIN_PASSWORD must be at least 10 characters long.");
    process.exit(1);
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("ERROR: MONGODB_URI environment variable is required.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });

  // Ensure baseline 22 Deluxe rooms exist
  const roomCount = await RoomType.countDocuments();
  if (roomCount === 0) {
    for (const rt of DEFAULT_ROOM_TYPES) {
      await RoomType.create(rt);
    }
    console.log("[Seed] Created baseline 22 Deluxe rooms catalog.");
  }

  // Ensure HotelSetting exists
  const settingExists = await HotelSetting.findOne({ key: "hotel_config" });
  if (!settingExists) {
    await HotelSetting.create({ key: "hotel_config", value: HOTEL_DETAILS });
    console.log("[Seed] Created baseline HotelSetting.");
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    if (forceReset) {
      const salt = await bcrypt.genSalt(12);
      existing.passwordHash = await bcrypt.hash(password, salt);
      existing.fullName = fullName;
      existing.role = USER_ROLES.OWNER;
      existing.isActive = true;
      await existing.save();
      console.log(`[Provision] Force-reset password for owner-admin account: ${email}`);
    } else {
      console.log(`[Provision] Owner-admin account already exists (${email}). Password left unchanged.`);
    }
  } else {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);
    await Admin.create({
      email,
      passwordHash,
      fullName,
      role: USER_ROLES.OWNER,
      isActive: true,
    });
    console.log(`[Provision] Created initial owner-admin account: ${email}`);
  }

  await mongoose.disconnect();
}

provisionAdmin().catch((err) => {
  console.error("[Provision Error]", err.message);
  process.exit(1);
});
