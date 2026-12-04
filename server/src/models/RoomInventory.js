import mongoose from "mongoose";

const roomInventorySchema = new mongoose.Schema(
  {
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD format
      required: true,
      trim: true,
      index: true,
    },
    totalRooms: {
      type: Number,
      default: 22,
      min: 0,
    },
    bookedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    heldCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    blockedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    blockReason: {
      type: String,
      trim: true,
    },
    blockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    customRatePaise: {
      type: Number, // Optional seasonal override in paise
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index ensuring 1 record per roomType and date
roomInventorySchema.index({ roomType: 1, date: 1 }, { unique: true });

roomInventorySchema.virtual("availableRooms").get(function () {
  if (this.isBlocked) return 0;
  return Math.max(0, this.totalRooms - this.bookedCount - this.heldCount - (this.blockedCount || 0));
});

const RoomInventory = mongoose.models.RoomInventory || mongoose.model("RoomInventory", roomInventorySchema);
export default RoomInventory;
