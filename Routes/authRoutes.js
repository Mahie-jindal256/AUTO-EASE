const express = require("express");
const router = express.Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { generateOTP, sendOTPEmail } = require("../services/emailService");
const { sendOtpSms } = require("../services/twilioService");
const passport = require("passport");
const auth = require("../middleware/auth");

// =========================
// SIGNUP
// =========================
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Block super admin email
    const SUPER_ADMIN_EMAIL = "mahie2140.be23@chitkara.edu.in";

    if (email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      return res.status(403).json({
        message:
          "This email is reserved for the Super Administrator account.",
      });
    }

    // Check existing user
    const query = [];

    if (email) query.push({ email });
    if (phone) query.push({ phone });

    if (query.length > 0) {
      const existingUser = await User.findOne({ $or: query });

      if (existingUser) {
        return res.status(400).json({
          message: "An account with this email or phone already exists",
        });
      }
    }

    // Generate OTP
    const otp = generateOTP();

    console.log("=================================");
    console.log("Generated OTP:", otp);
    console.log("Email:", email);
    console.log("=================================");

    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    // Send OTP
    const method = (req.body.method || "email").toLowerCase();

    let sentVia = "email";

    if (method === "sms") {
      if (!phone) {
        return res.status(400).json({
          message: "Phone number required for SMS OTP",
        });
      }

      try {
        await sendOtpSms(phone, otp);
        sentVia = "sms";
      } catch (err) {
        console.warn("SMS OTP failed:", err.message);

        return res.status(500).json({
          message: "Failed to send SMS OTP",
        });
      }
    } else {
      try {
        await sendOTPEmail(email, otp);
        sentVia = "email";
      } catch (err) {
        console.warn("Email OTP failed:", err.message);

        // TEMPORARY:
        // Continue signup even if email fails
      }
    }

    // Create user
    const user = new User({
      name,
      email,
      phone,
      password,
      role: "user",

      // TEMP FIX
      emailVerified: true,

      otp,
      otpExpiry,
    });

    await user.save();

    res.status(201).json({
      message: `Signup successful via ${sentVia}`,
      email,
      phone,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =========================
// VERIFY OTP
// =========================
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, phone, otp } = req.body;

    const query = email ? { email } : phone ? { phone } : null;

    if (!query) {
      return res.status(400).json({
        message: "Provide email or phone",
      });
    }

    const user = await User.findOne(query);

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    if (new Date() > user.otpExpiry) {
      return res.status(400).json({
        message: "OTP expired",
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    user.emailVerified = true;
    user.otp = null;
    user.otpExpiry = null;

    await user.save();

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "24h",
      }
    );

    res.json({
      message: "Verified successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =========================
// LOGIN
// =========================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    // TEMP:
    // Skip email verification during development

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "24h",
      }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =========================
// GET ADMINS
// =========================
router.get("/admins", auth(["superadmin"]), async (req, res) => {
  try {
    const admins = await User.find({
      role: { $in: ["admin", "superadmin"] },
    }).select("-password");

    res.json(admins);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;