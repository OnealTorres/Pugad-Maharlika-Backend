require("dotenv").config();
var express = require("express");
var router = express.Router();
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");
const {
  addItem,
  getItems,
  getItemById,
  updateItem,
  unreleaseItem,
  releaseItem,
} = require("../service/itemService");
const { addLogs } = require("../service/authService");

router.get("/view", authenticate, async (req, res) => {
  const items = await getItems();

  return res.status(200).json({
    items: items,
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      profile: req.profile ? req.profile : null,
      role: req.role,
    },
    errors: [],
  });
});

// Endpoint to add a new item
router.post(
  "/add",
  authenticate,
  body("value", "Invalid Value")
    .escape()
    .isNumeric()
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("itemType", "Invalid Item Type")
    .escape()
    .isAlpha()
    .isLength({ min: 1, max: 1 })
    .trim()
    .notEmpty(),
  body("details", "Invalid Details")
    .escape()
    .matches(/^[A-Za-z0-9\s.,!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/)
    .trim()
    .notEmpty(),
  body("itemholder", "Invalid Item Holder")
    .escape()
    .matches(/^[A-Za-z\s]+$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("name", "Invalid Name")
    .escape()
    .matches(/^[A-Za-z0-9\s.,<>\/?-]*$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    try {
      const { url, name, value, itemType, details, itemholder } = req.body;
      // Simple validation
      if (!name || !value || !itemType || !url || !itemholder) {
        return res.status(400).json({ errors: [{ msg: "Input all fields" }] });
      }

      // Call service to add the item (this can be a database function)
      await addItem(url, name, value, itemType, details, itemholder);
      addLogs(
        "add",
        "items",
        "added item",
        (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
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
      return res.status(500).json({ errors: [{ msg: "Error adding item" }] });
    }
  }
);

//Service function for updating an item
router.put(
  "/update",
  authenticate,
  body("value", "Invalid Value")
    .escape()
    .isNumeric()
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty()
    .optional(),
  body("itemType", "Invalid Item Type")
    .escape()
    .isAlpha()
    .isLength({ min: 1, max: 1 })
    .trim()
    .notEmpty()
    .optional(),
  body("details", "Invalid Details")
    .escape()
    .matches(/^[A-Za-z0-9\s.,!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/)
    .trim()
    .notEmpty()
    .optional(),
  body("itemholder", "Invalid Item Holder")
    .escape()
    .matches(/^[A-Za-z\s]+$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty()
    .optional(),
  body("name", "Invalid Name")
    .escape()
    .matches(/^[A-Za-z0-9\s.,.<>\/?]*$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty()
    .optional(),
  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    try {
      const { id, name, value, itemType, details, itemholder, url } = req.body;

      // Fetch the existing item from the database
      const existingItem = await getItemById(id); // Assuming you have a function that fetches the item by ID

      if (!existingItem) {
        return res.status(404).json({ errors: [{ msg: "Item not found" }] });
      }

      // Call service to update the item (this can be a database function)
      await updateItem(id, name, value, itemType, details, itemholder, url);
      addLogs(
        "update",
        "items",
        "updated item",
        (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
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
      return res.status(500).json({ errors: [{ msg: "Error updating item" }] });
    }
  }
);

//Service function for displaying
router.get("/itemdetails", authenticate, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.query;

  try {
    const item = await getItemById(id);
    addLogs(
      "view",
      "items",
      "viewed item",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );
    if (!item) {
      return res.status(404).json({ errors: [{ msg: "Item not found" }] });
    }

    return res.status(200).json({
      item: item,
      errors: [],
      account: {
        email: req.email,
        username: req.username,
        id: req.id,
        profile: req.profile ? req.profile : null,
        role: req.role,
      },
    });
  } catch (error) {
    console.error("Error fetching item: ", error);
    return res.status(500).json({ errors: [{ msg: "Server error" }] });
  }
});

//Route Function for unrelease item
router.put("/release", authenticate, async (req, res) => {
  await releaseItem(req.body.id, req.body.reeleaseItem);
  addLogs(
    "updated",
    "items",
    req.body.reeleaseItem ? "release item" : "unrelease item",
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
});

module.exports = router;
