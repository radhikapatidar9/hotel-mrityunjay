import Enquiry from "../models/Enquiry.js";
import { sanitizeString } from "../utils/helpers.js";
import { sendEnquiryNotification } from "../services/emailService.js";

/**
 * Public endpoint: Submit a customer enquiry from Contact page
 */
export async function submitEnquiry(req, res, next) {
  try {
    const { name, phone, email, subject, message } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your name." });
    }

    if (!phone || !/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(phone.replace(/\s+/g, ""))) {
      return res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number." });
    }

    if (email && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (!message || message.trim().length < 5) {
      return res.status(400).json({ error: "Please enter your message (at least 5 characters)." });
    }

    const enquiry = await Enquiry.create({
      name: sanitizeString(name),
      phone: sanitizeString(phone),
      email: email ? email.trim().toLowerCase() : "",
      subject: sanitizeString(subject) || "Room Booking Enquiry",
      message: sanitizeString(message),
      status: "new",
    });

    // Dispatch admin notification email via Resend asynchronously (does not drop enquiry if email fails)
    sendEnquiryNotification(enquiry).catch((err) => {
      console.error("[Enquiry Email Alert Error]", err.message);
    });

    res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully. Hotel reception will contact you shortly.",
      enquiryId: enquiry._id,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Protected endpoint: Retrieve enquiries for admin dashboard with optional status filter & pagination
 */
export async function getEnquiries(req, res, next) {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, Number(page || 1));
    const limitNum = Math.min(200, Math.max(1, Number(limit || 50)));

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);

    res.json({
      success: true,
      enquiries,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Protected endpoint: Update enquiry status
 */
export async function updateEnquiryStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["new", "contacted", "resolved", "archived"];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${allowed.join(", ")}` });
    }

    const updated = await Enquiry.findByIdAndUpdate(id, { status }, { new: true });

    if (!updated) {
      return res.status(404).json({ error: "Enquiry record not found." });
    }

    res.json({
      success: true,
      enquiry: updated,
    });
  } catch (err) {
    next(err);
  }
}
