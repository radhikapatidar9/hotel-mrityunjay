import Customer from "../models/Customer.js";
import { generateToken, hashPassword } from "../utils/crypto.js";
import { CUSTOMER_COOKIE_NAME } from "../middleware/auth.js";

function setCustomerCookie(res, token) {
  res.cookie(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

function formatCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    city: customer.city || "",
    gstNumber: customer.gstNumber || "",
    totalBookings: customer.totalBookings || 0,
  };
}

export async function registerCustomer(req, res, next) {
  try {
    const { name, email, phone, password, city } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: "Name, email, phone, and password are required." });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }
    const cleanPhone = String(phone).replace(/\D/g, "");
    if (cleanPhone.length < 10 || cleanPhone.length > 13) {
      return res.status(400).json({ error: "Please provide a valid 10-digit phone number." });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    let customer = await Customer.findOne({ email: cleanEmail });

    if (customer && customer.isRegistered) {
      return res.status(409).json({ error: "An account with this email already exists. Please log in." });
    }

    const passwordHash = await hashPassword(password);

    if (customer) {
      // Upgrade guest record to registered customer
      customer.name = String(name).trim();
      customer.phone = cleanPhone;
      customer.city = city ? String(city).trim() : customer.city;
      customer.passwordHash = passwordHash;
      customer.isRegistered = true;
      customer.lastLoginAt = new Date();
      await customer.save();
    } else {
      customer = await Customer.create({
        name: String(name).trim(),
        email: cleanEmail,
        phone: cleanPhone,
        city: city ? String(city).trim() : "",
        passwordHash,
        isRegistered: true,
        lastLoginAt: new Date(),
      });
    }

    const token = generateToken({
      type: "customer",
      customerId: customer._id,
      email: customer.email,
    });

    setCustomerCookie(res, token);

    res.status(201).json({
      success: true,
      customer: formatCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
}

export async function loginCustomer(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const customer = await Customer.findOne({ email: cleanEmail, isRegistered: true }).select("+passwordHash");

    if (!customer) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isMatch = await customer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    customer.lastLoginAt = new Date();
    await customer.save();

    const token = generateToken({
      type: "customer",
      customerId: customer._id,
      email: customer.email,
    });

    setCustomerCookie(res, token);

    res.json({
      success: true,
      customer: formatCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutCustomer(req, res) {
  res.clearCookie(CUSTOMER_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  res.json({ success: true, message: "Logged out successfully." });
}

export async function getCustomerMe(req, res) {
  res.json({
    success: true,
    customer: formatCustomer(req.customer),
  });
}

export async function updateCustomerMe(req, res, next) {
  try {
    const { name, phone, city, gstNumber } = req.body;
    const customer = await Customer.findById(req.customer._id);
    if (!customer) {
      return res.status(404).json({ error: "Customer profile not found." });
    }

    if (name) customer.name = String(name).trim();
    if (phone) {
      const cleanPhone = String(phone).replace(/\D/g, "");
      if (cleanPhone.length < 10 || cleanPhone.length > 13) {
        return res.status(400).json({ error: "Invalid phone number." });
      }
      customer.phone = cleanPhone;
    }
    if (city !== undefined) customer.city = String(city).trim();
    if (gstNumber !== undefined) customer.gstNumber = String(gstNumber).trim().toUpperCase();

    await customer.save();
    res.json({ success: true, customer: formatCustomer(customer) });
  } catch (err) {
    next(err);
  }
}
