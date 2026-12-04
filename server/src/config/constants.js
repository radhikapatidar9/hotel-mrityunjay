// Hotel Mahamrityunjay Centralized Configuration & Business Rules

export const HOTEL_DETAILS = {
  name: "Hotel Mahamrityunjay",
  stars: 3,
  address: "Mahesh Vihar, near Mahamrityunjay Dwar, Vasant Vihar, Ujjain, Madhya Pradesh 456010",
  plusCode: "4QXQ+J3 Ujjain",
  mapEmbed: "https://www.google.com/maps?q=4QXQ%2BJ3%20Ujjain%2C%20Madhya%20Pradesh&output=embed",
  mapLink: "https://www.google.com/maps/search/?api=1&query=4QXQ%2BJ3%20Ujjain%2C%20Madhya%20Pradesh",
  checkIn: "12:00 PM (Noon)",
  checkOut: "10:00 PM",
  checkOutFlaggedNotice:
    "Note: Check-out time 10:00 PM is retained as provided in client requirements; please confirm with hotel owner if 10:00 AM or 11:00 AM is preferred for turnover.",
  defaultGstRate: 0.05,
  totalRooms: 22,
  basePriceRupees: 3500,
  extraBedPriceRupees: 1000,
  extraBedPerNight: true,
  extraBedTaxable: true,
  weekendSurchargePercent: 10,
  maxAdultsPerRoom: 3,
  maxChildrenPerRoom: 1,
  cancellationPolicyHours: 24,
  phone: process.env.HOTEL_PHONE || "+91 88158 48325",
  alternatePhone: process.env.HOTEL_ALTERNATE_PHONE || process.env.HOTEL_ALT_PHONE || "+91 73435 96141",
  whatsapp: process.env.HOTEL_WHATSAPP || "918815848325",
  email: process.env.HOTEL_EMAIL || "hotelmahamrityunjay.1234@gmail.com",
  ownerName: process.env.HOTEL_OWNER_NAME || "Brajesh Sharma",
  ownerPhone: "87706-00929",
  ownerEmail: process.env.HOTEL_OWNER_EMAIL || "brajeshsharma.9864@gmail.com",
  gstin: "23XXXXXXXXXXXXX",
  fssaiLicense: "Pending owner confirmation",
};

export const DEFAULT_ROOM_TYPES = [
  {
    code: "DELUXE",
    name: "Deluxe Room",
    name_hi: "डीलक्स रूम",
    totalRooms: 22,
    basePriceRupees: 3500,
    extraBedPriceRupees: 1000,
    baseAdults: 2,
    maxAdults: 3,
    maxChildren: 1,
    sizeSqFt: 220,
    bedType: "King Size Bed (Extra Bed on Request)",
    amenities: [
      "Air Conditioning",
      "Attached Private Bathroom",
      "High-speed Wi-Fi",
      "LED Flat-screen TV",
      "Geyser / 24-hr Hot Water",
      "Electric Kettle & Tea Setup",
      "Intercom to 24/7 Front Desk",
      "Daily Housekeeping",
      "Temple Darshan Assistance",
      "Room Service (Pure Veg)",
    ],
    images: [
      "/assets/img/room-king.jpg",
      "/assets/img/room-king2.jpg",
      "/assets/img/thumb-room2.jpg",
      "/assets/img/lounge.jpg",
    ],
    description:
      "Spacious air-conditioned Deluxe room equipped with premium bedding, modern ensuite bathroom, high-speed Wi-Fi, and 24-hour hot water, located in peaceful Vasant Vihar just minutes from Mahakaleshwar Jyotirlinga.",
    description_hi:
      "महाकालेश्वर ज्योतिर्लिंग के निकट शांत वसंत विहार में स्थित डीलक्स रूम, आरामदायक किंग-साइज़ बेड, एसी, 24 घंटे गर्म पानी, निःशुल्क वाई-फ़ाई और उत्कृष्ट तीर्थ यात्री सत्कार सहित।",
    isActive: true,
  },
];

export const HOLD_DURATION_MINUTES = 15;

export const USER_ROLES = {
  OWNER: "owner",
  ADMIN: "admin",
  MANAGER: "manager",
  FRONT_DESK: "front_desk",
  RECEPTION: "reception",
  HOUSEKEEPING: "housekeeping",
};

export const BOOKING_STATUS = {
  HOLD: "hold",
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CHECKED_IN: "checked_in",
  CHECKED_OUT: "checked_out",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  EXPIRED: "expired",
};

export const PAYMENT_STATUS = {
  CREATED: "created",
  PENDING: "pending",
  AUTHORIZED: "authorized",
  CAPTURED: "captured",
  PAID: "paid",
  FAILED: "failed",
  PARTIALLY_PAID: "partially_paid",
  REFUNDED: "refunded",
};
