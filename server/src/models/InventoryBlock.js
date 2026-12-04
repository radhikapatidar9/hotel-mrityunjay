import mongoose from "mongoose";

const inventoryBlockSchema = new mongoose.Schema(
  {
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
      index: true,
    },
    roomTypeCode: {
      type: String,
      default: "DELUXE",
      uppercase: true,
    },
    startDate: {
      type: String, // YYYY-MM-DD (inclusive)
      required: true,
      index: true,
    },
    endDate: {
      type: String, // YYYY-MM-DD (inclusive)
      required: true,
      index: true,
    },
    blockedRooms: {
      type: Number,
      default: 22,
      min: 1,
    },
    fullDayBlock: {
      type: Boolean,
      default: false,
    },
    reason: {
      type: String,
      trim: true,
      default: "Maintenance / Front desk block",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  {
    timestamps: true,
  }
);

inventoryBlockSchema.index({ roomType: 1, startDate: 1, endDate: 1, isActive: 1 });

const InventoryBlock = mongoose.models.InventoryBlock || mongoose.model("InventoryBlock", inventoryBlockSchema);
export default InventoryBlock;
