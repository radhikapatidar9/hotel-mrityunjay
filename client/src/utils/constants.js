// Hotel Mahamrityunjay Frontend Constants & Confirmed Specifications
// NOTE: All images are kept strictly in `client/src/assets` and imported from `../assets`.

export const HOTEL = {
  name: "Hotel Mahamrityunjay",
  tagline: "A Comfortable & Peaceful Stay in the Holy City of Ujjain",
  stars: 3,
  address: "Mahesh Vihar, near Mahamrityunjay Dwar, Vasant Vihar, Ujjain, Madhya Pradesh 456010, India",
  locationLabel: "Ujjain, Madhya Pradesh",
  plusCode: "4QXQ+J3 Ujjain",
  checkIn: "12:00 PM (Noon)",
  checkOut: "Pending Owner Confirmation", // Unusual 10:00 PM in initial brief kept unpublished/pending owner confirmation
  checkOutNotice: "Note: Standard check-in is 12:00 PM (Noon). Check-out timing is subject to final owner confirmation.",
  gstNote: "Taxes applicable as per government regulations; GST rate subject to owner confirmation.",
  
  // Confirmed Hotel Contact Details
  phone: "+91 88158 48325",
  alternatePhone: "+91 73435 96141",
  whatsapp: "918815848325",
  email: "hotelmahamrityunjay.1234@gmail.com",
  
  // Confirmed Owner Details
  ownerName: "Brajesh Sharma",
  ownerPhone: "+91 87706 00929",
  ownerPhoneRaw: "87706-00929",
  ownerEmail: "brajeshsharma.9864@gmail.com",
  
  gstin: "23XXXXXXXXXXXXX",
  fssaiLicense: "Pending owner confirmation",
  mapEmbed: "https://www.google.com/maps?q=4QXQ%2BJ3%20Ujjain%2C%20Madhya%20Pradesh&output=embed",
  mapLink: "https://www.google.com/maps/search/?api=1&query=4QXQ%2BJ3%20Ujjain%2C%20Madhya%20Pradesh",
};

// 22 Deluxe Rooms as mandated by Client Requirements (single room category)
// Pure data only - Images are imported exclusively from assets
export const ROOMS = [
  {
    id: "deluxe",
    code: "DELUXE",
    name: "Deluxe Room",
    name_hi: "डीलक्स रूम",
    price: 3500, // ₹3,500 + GST
    extraBedPrice: 1000, // ₹1,000 extra bed
    totalRooms: 22, // 22 Deluxe rooms in hotel
    inventory: 22,
    baseAdults: 2,
    maxAdults: 3, // 2 base + 1 extra bed
    maxChildren: 1,
    occupancy: "2 Adults + 1 Extra Bed",
    size: "220 sq.ft",
    bed: "King Bed",
    features: [
      "High-Speed Wi-Fi",
      "Air Conditioning",
      "Attached Private Bathroom",
      "24/7 Hot Water",
      "LED Television",
      "Electric Kettle",
      "Room Service",
    ],
    features_hi: [
      "उच्च गति वाई-फ़ाई",
      "वातानुकूलित (एसी)",
      "संलग्न निजी स्नानघर",
      "24 घंटे गर्म पानी",
      "एलईडी टेलीविज़न",
      "इलेक्ट्रिक केतली",
      "रूम सर्विस",
    ],
    desc: "Spacious, well-furnished and designed for a relaxing stay with all essential amenities in peaceful Vasant Vihar, minutes from Mahakaleshwar Jyotirlinga.",
    desc_hi: "महाकालेश्वर ज्योतिर्लिंग के निकट शांत वसंत विहार में स्थित डीलक्स रूम, आरामदायक किंग-साइज़ बेड, एसी, 24 घंटे गर्म पानी, निःशुल्क वाई-फ़ाई और उत्कृष्ट तीर्थ यात्री सत्कार सहित।",
  },
];

// Confirmed Amenities matching reference design and verified hotel facilities
export const AMENITIES = [
  { id: "wifi", title: "High-Speed\nWi-Fi", icon: "wifi" },
  { id: "ac", title: "Air\nConditioning", icon: "snowflake" },
  { id: "tv", title: "Television", icon: "tv" },
  { id: "extrabed", title: "Extra Bed\n(₹1,000)", icon: "bed" },
  { id: "roomservice", title: "Room\nService", icon: "utensils" },
  { id: "parking", title: "Parking\nFacility", icon: "car" },
  { id: "elevator", title: "Elevator\nAccess", icon: "elevator" },
];

// Explore Ujjain Destinations (image assets mapped in assets module)
export const EXPLORE_DESTINATIONS = [
  {
    id: "mahakaleshwar",
    title: "Shri Mahakaleshwar Temple",
    distance: "1.5 km",
    alt: "Shri Mahakaleshwar Temple Jyotirlinga Ujjain",
    description: "One of the 12 sacred Jyotirlingas of Lord Shiva, world-renowned for early morning Bhasma Aarti.",
  },
  {
    id: "ramghat",
    title: "Ram Ghat",
    distance: "2.0 km",
    alt: "Ram Ghat on sacred Shipra River Ujjain",
    description: "Ancient sacred ghat on the holy Shipra River, famous for evening Ganga/Shipra Aarti and Kumbh Mela snan.",
  },
  {
    id: "vedhshala",
    title: "Vedh Shala (Jantar Mantar)",
    distance: "3.5 km",
    alt: "Vedh Shala Jantar Mantar Astronomical Observatory Ujjain",
    description: "Historical astronomical observatory built in 1719 by Maharaja Sawai Jai Singh II.",
  },
];

export const TEMPLE_DISTANCES = [
  { name: "Shri Mahakaleshwar Temple", name_hi: "श्री महाकालेश्वर ज्योतिर्लिंग", distance: "1.5 km", time: "6 mins", icon: "temple" },
  { name: "Ram Ghat (Shipra River)", name_hi: "राम घाट (शिप्रा नदी)", distance: "2.0 km", time: "8 mins", icon: "pin" },
  { name: "Vedh Shala (Jantar Mantar)", name_hi: "वेध शाला (जंतर मंतर)", distance: "3.5 km", time: "10 mins", icon: "compass" },
  { name: "Harsiddhi Mata Temple", name_hi: "हरसिद्धि माता मंदिर", distance: "2.2 km", time: "8 mins", icon: "temple" },
  { name: "Kal Bhairav Temple", name_hi: "काल भैरव मंदिर", distance: "5.5 km", time: "15 mins", icon: "temple" },
  { name: "Ujjain Junction Railway Station", name_hi: "उज्जैन जंक्शन रेलवे स्टेशन", distance: "3.2 km", time: "9 mins", icon: "train" },
];

export const OFFERS = [
  {
    code: "DARSHAN10",
    title: "Mahakal Darshan Special",
    title_hi: "महाकाल दर्शन विशेष",
    off: 0.1,
    desc: "10% instant discount on direct online room reservation.",
    desc_hi: "वेबसाइट से सीधी बुकिंग पर 10% की तत्काल छूट।",
  },
  {
    code: "DIRECT5",
    title: "Direct Booking Privilege",
    title_hi: "सीधी बुकिंग विशेषाधिकार",
    off: 0.05,
    desc: "5% savings on all stays booked directly.",
    desc_hi: "सीधी बुकिंग पर 5% की बचत।",
  },
];
