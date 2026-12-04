import mongoose from "mongoose";

const roomTypeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    name_hi: {
      type: String,
      trim: true,
    },
    totalRooms: {
      type: Number,
      required: true,
      default: 22, // 22 Deluxe rooms as specified in client requirements
      min: 1,
    },
    basePriceRupees: {
      type: Number,
      required: true,
      default: 3500, // ₹3,500 + GST as specified in client requirements
      min: 0,
    },
    extraBedPriceRupees: {
      type: Number,
      default: 1000, // ₹1,000 extra bed as specified in client requirements
      min: 0,
    },
    baseAdults: {
      type: Number,
      default: 2,
    },
    maxAdults: {
      type: Number,
      default: 3,
    },
    maxChildren: {
      type: Number,
      default: 1,
    },
    sizeSqFt: {
      type: Number,
      default: 220,
    },
    bedType: {
      type: String,
      default: "King Size Bed (Extra Bed on Request)",
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
    },
    description_hi: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const RoomType = mongoose.models.RoomType || mongoose.model("RoomType", roomTypeSchema);
export default RoomType;
