require("dotenv").config();
var express = require("express");
var router = express.Router();
var bcrypt = require("bcryptjs");
var authenticate = require("../middleware/auth");
const pool = require("../database");
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");
const {
  isUsernameExisting,
  updatePassword,
  updateUsername,
  disableAccount,
  updateProfile,
} = require("../service/profileService");

const { addLogs } = require("../service/authService");

//ROUTE FOR UPDATING PROFILE PICTURE
router.put("/update-profile", authenticate, async (req, res) => {
  if (await updateProfile(req.body.url, req.id)) {
    addLogs(
      "update",
      "profile",
      "updated avatar",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );

    return res.status(200).json({
      account: {
        id: req.id,
        email: req.email,
        username: req.username,
        profile: req.body.url ? req.body.url : null,
        enabled: req.enabled,
        balance: req.balance,
        gold: req.gold,
        role: req.role,
        dateCreated: req.dateCreated,
      },
      errors: [],
    });
  }
  return res.status(400).json({ errors: [{ msg: "Error updating profile" }] });
});

//ROUTE FOR UPDATING USERNAME
router.put(
  "/update-username",
  authenticate,
  body("username", "Invalid username")
    .escape()
    .isAlphanumeric()
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  async (req, res) => {
    const validate = validationResult(req);

    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }
    const username = req.body.username;

    if (await isUsernameExisting(username))
      return res.status(400).json({ errors: [{ msg: "Username already exist" }] });

    if (await updateUsername(username, req.id)) {
      addLogs(
        "update",
        "profile",
        "updated username",
        (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
        req.id
      );
      return res.status(200).json({
        account: {
          id: req.id,
          email: req.email,
          username: username,
          profile: req.profile,
          enabled: req.enabled,
          balance: req.balance,
          gold: req.gold,
          role: req.role,
          dateCreated: req.dateCreated,
        },
        errors: [],
      });
    }
    return res.status(400).json({ errors: [{ msg: "Error updating username" }] });
  }
);

//ROUTE FOR UPDATING PASSWORD
router.put(
  "/update-password",
  authenticate,
  body("currentpassword", "Invalid password")
    .escape()
    .isLength({ min: 8, max: 60 })
    .trim()
    .notEmpty()
    .matches(/^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,60}$/, "g"),
  body("newpassword", "Invalid password")
    .escape()
    .isLength({ min: 8, max: 60 })
    .trim()
    .notEmpty()
    .matches(/^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,60}$/, "g"),
  async (req, res) => {
    const validate = validationResult(req);

    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }
    const currentpass = req.body.currentpassword;
    const newpass = req.body.newpassword;

    const isMatch = await bcrypt.compare(currentpass, req.password);
    if (!isMatch) {
      return res.status(403).json({ errors: [{ msg: "Incorrect password. Please try again" }] });
    }
    const hashedPassword = await bcrypt.hash(newpass, 10);

    if (await updatePassword(hashedPassword, req.id)) {
      addLogs(
        "update",
        "profile",
        "updated password",
        (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
        req.id
      );
      return res.status(200).json({
        account: {
          id: req.id,
          email: req.email,
          username: req.username,
          profile: req.profile,
          enabled: req.enabled,
          balance: req.balance,
          gold: req.gold,
          role: req.role,
          dateCreated: req.dateCreated,
        },
        errors: [],
      });
    }
    return res.status(402).json({ errors: [{ msg: "Error updating password" }] });
  }
);

//ROUTE FOR DISABLING THE ACCOUNT
router.put("/disable-account", authenticate, async (req, res) => {
  if (await disableAccount(req.id)) {
    addLogs(
      "update",
      "profile",
      "disabled account",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );
    return res.status(200).json({
      account: {
        id: req.id,
        email: req.email,
        username: req.username,
        profile: req.profile,
        enabled: false,
        balance: req.balance,
        gold: req.gold,
        role: req.role,
        dateCreated: req.dateCreated,
      },
      errors: [],
    });
  }
  return res.status(402).json({ errors: [{ msg: "Error disabling account" }] });
});

module.exports = router;
