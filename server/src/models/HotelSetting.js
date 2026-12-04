import mongoose from "mongoose";

const hotelSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const HotelSetting = mongoose.models.HotelSetting || mongoose.model("HotelSetting", hotelSettingSchema);
export default HotelSetting;
