import Admin from "../models/Admin.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashPassword,
  hashToken,
} from "../utils/crypto.js";
import { ADMIN_COOKIE_NAME, ADMIN_REFRESH_COOKIE_NAME } from "../middleware/auth.js";
import { adminLoginSchema, changePasswordSchema } from "../validators/bookingValidator.js";

function setAdminAuthCookies(res, accessToken, refreshToken) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(ADMIN_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    path: "/",
  });
  res.cookie(ADMIN_REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/api/admin/auth",
  });
}

export async function login(req, res, next) {
  try {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      const msg = parsed.error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({ error: msg });
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const { password } = parsed.data;

    const admin = await Admin.findOne({ email: cleanEmail });
    if (!admin) {
      return res.status(401).json({ error: "Invalid administrative email or password." });
    }

    if (!admin.isActive) {
      return res.status(403).json({ error: "Account has been deactivated. Contact owner." });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid administrative email or password." });
    }

    const tokenPayload = {
      userId: admin._id,
      email: admin.email,
      role: admin.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    admin.lastLoginAt = new Date();
    admin.refreshTokenHash = hashToken(refreshToken);
    await admin.save();

    setAdminAuthCookies(res, accessToken, refreshToken);

    res.json({
      success: true,
      token: accessToken,
      user: {
        id: admin._id,
        email: admin.email,
        name: admin.fullName,
        role: admin.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawRefresh = req.cookies?.[ADMIN_REFRESH_COOKIE_NAME] || req.body?.refreshToken;
    if (!rawRefresh) {
      return res.status(401).json({ error: "Refresh token missing." });
    }

    const decoded = verifyRefreshToken(rawRefresh);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: "Invalid or expired refresh token." });
    }

    const admin = await Admin.findById(decoded.userId).select("+refreshTokenHash");
    if (!admin || !admin.isActive || !admin.refreshTokenHash) {
      return res.status(401).json({ error: "Session revoked or admin inactive." });
    }

    if (admin.refreshTokenHash !== hashToken(rawRefresh)) {
      return res.status(401).json({ error: "Refresh token mismatch. Please log in again." });
    }

    const tokenPayload = {
      userId: admin._id,
      email: admin.email,
      role: admin.role,
    };
    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    admin.refreshTokenHash = hashToken(newRefreshToken);
    await admin.save();

    setAdminAuthCookies(res, newAccessToken, newRefreshToken);

    res.json({
      success: true,
      token: newAccessToken,
      user: {
        id: admin._id,
        email: admin.email,
        name: admin.fullName,
        role: admin.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawRefresh = req.cookies?.[ADMIN_REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      const decoded = verifyRefreshToken(rawRefresh);
      if (decoded?.userId) {
        await Admin.updateOne({ _id: decoded.userId }, { $unset: { refreshTokenHash: 1 } });
      }
    }

    const isProd = process.env.NODE_ENV === "production";
    res.clearCookie(ADMIN_COOKIE_NAME, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
    });
    res.clearCookie(ADMIN_REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/api/admin/auth",
    });

    res.json({ success: true, message: "Logged out successfully." });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    res.json({
      success: true,
      user: {
        id: req.user._id,
        email: req.user.email,
        name: req.user.fullName,
        role: req.user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const msg = parsed.error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({ error: msg });
    }

    const admin = await Admin.findById(req.user._id);
    if (!admin) {
      return res.status(404).json({ error: "Admin account not found." });
    }

    const isValid = await admin.comparePassword(parsed.data.currentPassword);
    if (!isValid) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    admin.passwordHash = await hashPassword(parsed.data.newPassword);
    admin.refreshTokenHash = undefined;
    await admin.save();

    res.json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
}
