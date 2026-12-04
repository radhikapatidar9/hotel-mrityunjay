// Authoritative genuine assets registry for Hotel Mahamrityunjay
// All images are imported directly from client/src/assets/img/

import hotelExterior from "./img/hotel_exterior.png";
import hotelLogo from "./img/logo.jpeg";
import receptionLobby from "./img/reception.png";
import mandirShrine from "./img/mandir.jpeg";
import bathroomDetail from "./img/washroom.jpeg";
import deluxeBedFront from "./img/bedroom.jpeg";
import deluxeRoomSide from "./img/bedroom1.jpeg";
import deluxeRoomWide from "./img/deluxe_room_wide_view.jpeg";
import deluxeRoomAlt from "./img/bedroom2.jpeg";
import deluxeBedDetail from "./img/bedroom3.jpeg";
import deluxeRoomTv from "./img/bedroom_side_view.jpeg";
import exploreMahakal from "./img/explore-mahakal.jpg";
import exploreRamghat from "./img/explore-ramghat.jpg";
import exploreVedhshala from "./img/explore-vedhshala.jpg";
import hotelVideo from "./img/hotel_supplied_video.mp4";

// Export individual genuine image assets
export {
  hotelExterior,
  hotelLogo,
  receptionLobby,
  mandirShrine,
  bathroomDetail,
  deluxeBedFront,
  deluxeRoomSide,
  deluxeRoomWide,
  deluxeRoomAlt,
  deluxeBedDetail,
  deluxeRoomTv,
  exploreMahakal,
  exploreRamghat,
  exploreVedhshala,
  hotelVideo,
};

// Deluxe Room images array for sliders and thumbnail strips
export const DELUXE_ROOM_IMAGES = [
  deluxeBedFront,
  deluxeRoomWide,
  deluxeRoomSide,
  deluxeRoomAlt,
  deluxeBedDetail,
  deluxeRoomTv,
  bathroomDetail,
  receptionLobby,
  mandirShrine,
];

// Curated Deluxe room gallery with metadata and captions
export const DELUXE_GALLERY = [
  {
    id: "bed-front",
    src: deluxeBedFront,
    alt: "Deluxe Room King Bed with Swan Towel Art and Teal Accents",
    caption: "King Bed with Decorative Swan Towels & Teal Accents",
    badge: "Master Bed",
  },
  {
    id: "wide-view",
    src: deluxeRoomWide,
    alt: "Deluxe Room Wide Angle Perspective with Ambient Recessed Lighting",
    caption: "Spacious Deluxe Bedroom Layout with Warm Ambient Ceiling Lighting",
    badge: "Wide View",
  },
  {
    id: "room-side",
    src: deluxeRoomSide,
    alt: "Deluxe Room Side View with Wall-Mounted TV and Split AC",
    caption: "Wall-Mounted TV, Air Conditioner & Window Curtains",
    badge: "Room Angle",
  },
  {
    id: "wardrobe",
    src: deluxeRoomAlt,
    alt: "Deluxe Room Solid Wood Open Wardrobe and Dressing Counter",
    caption: "Solid Wood Open Wardrobe & Luggage Bench",
    badge: "Wardrobe",
  },
  {
    id: "bed-detail",
    src: deluxeBedDetail,
    alt: "Deluxe Bed Comfort Detail with Pristine White Linen",
    caption: "Plush Mattress, Pillows and Swan Towel Welcome Art",
    badge: "Bed Detail",
  },
  {
    id: "tv-view",
    src: deluxeRoomTv,
    alt: "Deluxe Room Entertainment Console and Window View",
    caption: "Wall-Mounted LED TV and Quiet Split Air Conditioner",
    badge: "Entertainment",
  },
  {
    id: "bathroom",
    src: bathroomDetail,
    alt: "Attached Deluxe Bathroom with Modern Rain Shower and Vanity",
    caption: "Attached Modern Bathroom with Rain Shower & Marble Tile Finish",
    badge: "Bathroom",
  },
  {
    id: "reception",
    src: receptionLobby,
    alt: "Hotel Mahamrityunjay Reception Desk, Lobby and Elevator",
    caption: "24/7 Reception Front Desk and Elevator Access to All Floors",
    badge: "Lobby & Lift",
  },
  {
    id: "mandir",
    src: mandirShrine,
    alt: "Hotel Mahamrityunjay In-House Ganesha Temple Mandir",
    caption: "In-House Sacred Shrine for Darshan and Morning Blessings",
    badge: "Temple Mandir",
  },
];

// Hotel-wide public showcase gallery
export const HOTEL_GALLERY = [
  {
    src: hotelExterior,
    title: "Hotel Facade at Night",
    caption: "Glowing architectural facade & signage in peaceful Vasant Vihar",
  },
  {
    src: deluxeBedFront,
    title: "Deluxe King Bed",
    caption: "Plush king-size mattress with swan towel art",
  },
  {
    src: deluxeRoomWide,
    title: "Spacious Room Layout",
    caption: "220 sq.ft well-appointed deluxe room interior",
  },
  {
    src: deluxeRoomSide,
    title: "Entertainment & AC",
    caption: "Wall-mounted LED TV and powerful split AC",
  },
  {
    src: bathroomDetail,
    title: "Modern Attached Bath",
    caption: "Marble tile finish with 24/7 hot water rain shower",
  },
  {
    src: receptionLobby,
    title: "Reception & Elevator",
    caption: "24/7 guest welcoming desk and elevator to all floors",
  },
  {
    src: mandirShrine,
    title: "In-House Temple Mandir",
    caption: "Sacred shrine for prayer and divine blessings",
  },
  {
    src: deluxeRoomAlt,
    title: "Solid Wood Wardrobe",
    caption: "Open storage, hanging space, and luggage bench",
  },
];

// Explore Ujjain destination mapping
export const EXPLORE_DESTINATION_IMAGES = {
  mahakaleshwar: exploreMahakal,
  ramghat: exploreRamghat,
  vedhshala: exploreVedhshala,
};

export default {
  hotelExterior,
  hotelLogo,
  receptionLobby,
  mandirShrine,
  bathroomDetail,
  deluxeBedFront,
  deluxeRoomSide,
  deluxeRoomWide,
  deluxeRoomAlt,
  deluxeBedDetail,
  deluxeRoomTv,
  exploreMahakal,
  exploreRamghat,
  exploreVedhshala,
  hotelVideo,
  DELUXE_ROOM_IMAGES,
  DELUXE_GALLERY,
  HOTEL_GALLERY,
  EXPLORE_DESTINATION_IMAGES,
};
