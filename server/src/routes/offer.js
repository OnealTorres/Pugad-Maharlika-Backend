require("dotenv").config();
var express = require("express");
var router = express.Router();
const pool = require("../database");
var authenticate = require("../middleware/auth"); // MIDDLEWARE FOR AUTHENTICATION
const { body, query, validationResult } = require("express-validator"); // INPUT VALIDATION

// IMPORTING OFFER SERVICE FUNCTIONS
const {
  addOffer,
  displayOffer,
  displayAdmiOffer,
  viewOffer,
  updateOffer,
  unreleaseOffer,
  releasedOffer,
  purchasedOffer,
} = require("../service/offerService.js");

const { addLogs } = require("../service/authService");

// ADD OFFER
router.post(
  "/addOffer",
  authenticate,
  body("value", "Invalid Value")
    .escape()
    .isNumeric()
    .isLength({ min: 3, max: 12 })
    .trim()
    .notEmpty(),
  body("price", "Invalid Price")
    .escape()
    .isNumeric()
    .isLength({ min: 3, max: 12 })
    .trim()
    .notEmpty(),
  body("description", "Invalid Description")
    .escape()
    .matches(/^[A-Za-z0-9\s.,!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("name", "Invalid Name")
    .escape()
    .matches(/^[A-Za-z0-9\s.,.<>\/?]*$/) // Allow letters, digits, spaces, and common special characters
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("url", "Invalid Url").trim().notEmpty(),

  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    try {
      const { url, name, value, price, description, type } = req.body;

      // CALL SERVICE TO ADD THE ITEM (THIS CAN BE A DATABASE FUNCTION)
      await addOffer(url, name, value, price, description, type);
      addLogs(
        "add",
        "offer",
        "added offer",
        (
          req.headers["x-forwarded-for"] ||
          req.socket.remoteAddress ||
          ""
        ).replace(/^::ffff:/, ""),
        req.id
      );

      return res.status(200).json({
        account: {
          email: req.email,
          username: req.username,
          id: req.id,
          profile: req.profile ? req.profile : null,
          role: req.role,
        },
        errors: [],
      });
    } catch (error) {
      return res.status(500).json({ errors: [{ msg: "Error adding offer" }] });
    }
  }
);

// ROUTE FUNCTION TO VIEW ALL THE OFFERS
router.get("/displayOffer", authenticate, async (req, res) => {
  // FETCH ALL OFFERS USING THE displayOffer SERVICE
  var offers = null;

  if (req.role == "P") {
    offers = await displayOffer(req.id);
  } else {
    offers = await displayAdmiOffer(req.id);
  }

  return res.status(200).json({
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      role: req.role,
    },
    offers: offers, // THIS WILL SEND FETCHED NOTIFICATIONS IN THE RESPONSE
    errors: [],
  });
});

// ROUTE TO VIEW SPECIFIC OFFER
router.get("/viewOffer", authenticate, async (req, res) => {
  const offerview = await viewOffer(req.query.ofr_id);
  addLogs(
    "view",
    "offer",
    "viewed offer",
    (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(
      /^::ffff:/,
      ""
    ),
    req.id
  );
  return res.status(200).json({
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      role: req.role,
    },
    offerview: offerview,
    errors: [],
  });
});

// ROUTE FOR UPDATING OFFERS
router.put(
  "/updateOffer",
  authenticate,
  body("value", "Invalid Value")
    .escape()
    .isNumeric()
    .isLength({ min: 3, max: 12 })
    .trim()
    .notEmpty(),
  body("price", "Invalid Price")
    .escape()
    .isNumeric()
    .isLength({ min: 3, max: 12 })
    .trim()
    .notEmpty(),
  body("desc", "Invalid Description")
    .escape()
    .matches(/^[A-Za-z0-9\s.,!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/) // Allow letters, digits, spaces, and common special characters
    .trim()
    .notEmpty(),
  body("name", "Invalid Name")
    .escape()
    .matches(/^[A-Za-z0-9\s.,.<>\/?]*$/) // Allow letters, digits, spaces, and common special characters
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("url", "Invalid Url").trim().notEmpty(),

  async (req, res) => {
    const validate = validationResult(req);

    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    const { id, name, value, price, desc, type, url } = req.body;

    // CALL SERVICE TO UPDATE THE OFFER (THIS CAN BE A DATABASE FUNCTION)
    await updateOffer(id, name, value, price, desc, type, url);
    addLogs(
      "update",
      "offer",
      "updated offer",
      (
        req.headers["x-forwarded-for"] ||
        req.socket.remoteAddress ||
        ""
      ).replace(/^::ffff:/, ""),
      req.id
    );
    return res.status(200).json({
      account: {
        email: req.email,
        username: req.username,
        id: req.id,
        role: req.role,
      },
      errors: [],
    });
  }
);

// ROUTE FOR UPDATE OFFER UNRELEASING
router.put("/unrelease", authenticate, async (req, res) => {
  await unreleaseOffer(req.body.ofr_id, req.id);
  addLogs(
    "update",
    "offer",
    "unrelease offer",
    (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(
      /^::ffff:/,
      ""
    ),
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
});

// ROUTE FOR UPDATE OFFER RELEASE
router.put("/release", authenticate, async (req, res) => {
  await releasedOffer(req.body.ofr_id, req.id);
  addLogs(
    "update",
    "offer",
    "unrelease offer",
    (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(
      /^::ffff:/,
      ""
    ),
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
});

// ROUTE FOR PURHASE OFFER
router.put("/purchaseOffer", authenticate, async (req, res) => {
  await purchasedOffer(req.body.offer.ofr_id, req.id);
  addLogs(
    "update",
    "offer",
    "purchased offer",
    (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(
      /^::ffff:/,
      ""
    ),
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
});

module.exports = router;
