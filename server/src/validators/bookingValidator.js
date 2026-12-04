import { z } from "zod";

export const createBookingOrderSchema = z
  .object({
    roomId: z.string().min(1, "Room category is required").default("DELUXE"),
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Check-in date must be YYYY-MM-DD"),
    checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Check-out date must be YYYY-MM-DD"),
    adults: z.number().int().min(1).max(66).default(2),
    children: z.number().int().min(0).max(44).default(0),
    roomQuantity: z.number().int().min(1).max(22).default(1),
    extraBeds: z.number().int().min(0).max(22).optional().default(0),
    guest: z.object({
      name: z.string().trim().min(2, "Full name must be at least 2 characters"),
      phone: z
        .string()
        .trim()
        .regex(/^(\+?91[\s-]?)?[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number"),
      email: z.string().trim().email("Please enter a valid email address"),
      city: z.string().optional().default(""),
      eta: z.string().optional().default(""),
      gst: z.string().optional().default(""),
      req: z.string().optional().default(""),
    }),
    couponCode: z.string().optional().default(""),
  })
  .refine((d) => d.checkOut > d.checkIn, {
    message: "Check-out date must be strictly after check-in date",
    path: ["checkOut"],
  });

export const verifyPaymentSchema = z.object({
  bookingReference: z.string().min(1, "Booking reference is required"),
  orderId: z.string().min(1, "Razorpay Order ID is required"),
  paymentId: z.string().min(1, "Razorpay Payment ID is required"),
  signature: z.string().min(1, "Razorpay Signature is required"),
  paymentMethod: z.string().optional(),
});

export const paymentFailureSchema = z.object({
  bookingReference: z.string().min(1, "Booking reference is required"),
  orderId: z.string().optional(),
  reason: z.string().max(300).optional(),
  releaseHold: z.boolean().optional().default(false),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters long"),
});
