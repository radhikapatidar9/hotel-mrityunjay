import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { DEFAULT_ROOM_TYPES, HOTEL_DETAILS, USER_ROLES } from "./constants.js";

let isConnected = false;
let replicaSetSupported = false;

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = uri || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is required to connect to MongoDB.");
  }

  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 8000,
  });

  isConnected = true;

  try {
    const hello = await conn.connection.db.admin().command({ hello: 1 });
    replicaSetSupported = Boolean(hello?.setName);
  } catch {
    replicaSetSupported = false;
  }

  console.log(
    `[MongoDB] Connected to database: ${conn.connection.name} @ ${conn.connection.host} (Topology: ${
      replicaSetSupported ? "Replica Set — ACID Transactions Enabled" : "Standalone — Atomic Conditional Locks Enabled"
    })`
  );

  await seedInitialData();

  return conn;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function isReplicaSetSupported() {
  return replicaSetSupported;
}

/**
 * Executes work inside a MongoDB ACID transaction when running on a replica set / Atlas.
 * On standalone MongoDB instances, runs the callback directly (caller uses atomic conditional updates + compensation).
 */
export async function runWithTransaction(workFn) {
  if (!replicaSetSupported) {
    return workFn(null);
  }

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await workFn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    replicaSetSupported = false;
  }
}

async function seedInitialData() {
  const RoomType = mongoose.models.RoomType || (await import("../models/RoomType.js")).default;
  const Admin = mongoose.models.Admin || mongoose.models.User || (await import("../models/Admin.js")).default;
  const Coupon = mongoose.models.Coupon || (await import("../models/Coupon.js")).default;
  const HotelSetting = mongoose.models.HotelSetting || (await import("../models/HotelSetting.js")).default;

  // 1. Seed 22 Deluxe Rooms catalog if empty
  const existingRoomCount = await RoomType.countDocuments();
  if (existingRoomCount === 0) {
    console.log("[Seed] Initializing 22 Deluxe rooms catalog...");
    for (const rt of DEFAULT_ROOM_TYPES) {
      await RoomType.create(rt);
    }
  }

  // 2. Seed initial Owner Administrator only if none exists and env vars are configured
  const existingAdmins = await Admin.countDocuments();
  if (existingAdmins === 0) {
    const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.INITIAL_ADMIN_PASSWORD;
    const name = process.env.INITIAL_ADMIN_NAME || "Hotel Owner";

    if (email && password) {
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(password, salt);

      await Admin.create({
        email,
        passwordHash,
        fullName: name,
        role: USER_ROLES.OWNER,
        isActive: true,
      });
      console.log(`[Seed] Initial owner administrator created: ${email}`);
    } else {
      console.log(
        "[Seed] No admin user found. Run 'npm run seed:admin' with INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD."
      );
    }
  }

  // 3. Seed default promotional coupons if empty
  const existingCoupons = await Coupon.countDocuments();
  if (existingCoupons === 0) {
    await Coupon.create([
      {
        code: "MAHAKAL10",
        title: "Pilgrim Special Discount (10% Off)",
        discountPercent: 10,
        isActive: true,
      },
      {
        code: "WELCOME5",
        title: "Direct Website Booking Discount (5% Off)",
        discountPercent: 5,
        isActive: true,
      },
      {
        code: "DARSHAN15",
        title: "Temple Darshan Season Special (15% Off)",
        discountPercent: 15,
        isActive: true,
      },
    ]);
    console.log("[Seed] Initial promotional coupons seeded.");
  }

  // 4. Seed Hotel Settings if empty
  const existingSettings = await HotelSetting.countDocuments();
  if (existingSettings === 0) {
    await HotelSetting.create({
      key: "hotel_config",
      value: HOTEL_DETAILS,
    });
    console.log("[Seed] Initial hotel settings saved.");
  }
}
