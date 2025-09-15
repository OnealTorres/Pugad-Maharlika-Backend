require("dotenv").config();
var express = require("express");
var router = express.Router();
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");
const {
  getProgress,
  updateProgress,
  getNotification,
  readNotification,
  deleteNotification,
  insertFeedback,
  updateBalance,
  getAccount,
  getItemById,
  getItems,
  updateGold,
  addItemHistory,
  updateWin,
  updateLose,
} = require("../service/gameService");

//ROUTE FOR UPDATING GAME DATA
router.put("/progress/update", authenticate, async (req, res) => {
  const progressData = req.body.progressData;

  if (req.body.skin) {
    await addItemHistory(req.id, req.body.skin, req.username);
  }

  if (await updateProgress(progressData, req.id)) {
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

  return res.status(400).json({ errors: "Error updating progress" });
});

//ROUTE FOR GETTING GAME DATA
router.get("/progress", authenticate, async (req, res) => {
  try {
    const progress = await getProgress(req.id);
    if (!progress) {
      return res.status(400).json({ errors: "Progress does not exist" });
    }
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
      gamedata: [progress],
      errors: [],
    });
  } catch (error) {
    console.log("Database Error: ", error);
    return res.status(400).json({ errors: "Error getting progress" });
  }
});

//ROUTE FOR GETTING GAME NOTIFICATION
router.get("/notification", authenticate, async (req, res) => {
  var notifications = [];

  try {
    notifications = await getNotification(req.id);
    if (!notifications) {
      return res.status(400).json({ errors: "Notification does not exist" });
    }
  } catch (error) {
    console.log("Database Error: ", error);
    return res.status(400).json({ errors: "Error getting notification" });
  }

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
    notifications: notifications,
    errors: [],
  });
});

//ROUTE FOR UPDATE GAME NOTIFICATION (DELETE)
router.put(
  "/notification/delete",
  authenticate,
  body("ntf_id").escape().isLength({ min: 6, max: 60 }).trim().notEmpty(),
  async (req, res) => {
    if (!(await deleteNotification(req.body.ntf_id, req.id))) {
      return res.status(400).json({ errors: [{ msg: "Error updating notification" }] });
    }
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
);

//ROUTE FOR UPDATE GAME NOTIFICATION (READ)
router.put(
  "/notification/read",
  authenticate,
  body("ntf_id").escape().isLength({ min: 6, max: 60 }).trim().notEmpty(),
  async (req, res) => {
    if (!(await readNotification(req.body.ntf_id, req.id))) {
      return res.status(400).json({ errors: "Error updating notification" });
    }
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
);

//ROUTE FOR UPDATE GAME BALANCE (PERLAS)
router.put(
  "/perlas/update",
  authenticate,
  body("amount").escape().trim().notEmpty(),
  async (req, res) => {
    if (!(await updateBalance(req.body.amount, req.id))) {
      return res.status(400).json({ errors: "Error updating perlas" });
    }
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
);

//ROUTE FOR UPDATE GAME BALANCE
router.put(
  "/gold/update",
  authenticate,
  body("amount").escape().trim().notEmpty(),
  async (req, res) => {
    if (!(await updateGold(req.body.amount, req.id))) {
      return res.status(400).json({ errors: "Error updating gold" });
    }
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
);

//ROUTE FOR UPDATE GAME BALANCE
router.get("/arcade", authenticate, async (req, res) => {
  const items = await getItems();

  return res.status(200).json({
    items: items ? items : {},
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

//ROUTE FOR UPDATE GAME BALANCE
router.get(
  "/arcade/summary",
  body("is_win", "Invalid value").escape().trim().notEmpty().isBoolean(),
  authenticate,
  async (req, res) => {
    if (!(await updateSummary(req.body.is_win, req.id))) {
      return res.status(400).json({ errors: "Error updating notification" });
    }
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
);

//ROUTE FOR GAME PROFILE
router.get("/profile", authenticate, async (req, res) => {
  const progress = await getProgress(req.id);
  const account = await getAccount(req.id);

  return res.status(200).json({
    account: account,
    progress: progress,
    errors: [],
  });
});

//ROUTE FOR GETTING SUBMITTED FEEDBACK
router.post(
  "/feedback/submit",
  authenticate,
  body("fdbk_type").escape().isLength({ min: 3, max: 30 }).trim().notEmpty(),
  body("fdbk_title").escape().isLength({ min: 3, max: 50 }).trim().notEmpty(),
  body("fdbk_message").escape().isLength({ min: 5, max: 100 }).trim().notEmpty(),
  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    try {
      // Destructure the request body
      const { fdbk_type, fdbk_title, fdbk_message } = req.body;

      // Call the insertFeedback function to insert the data into the database
      const feedbackInserted = await insertFeedback(fdbk_type, fdbk_title, fdbk_message, req.id);

      if (!feedbackInserted) {
        return res.status(400).json({ errors: "Error inserting feedback into the database" });
      }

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
    } catch (error) {
      return res.status(500).json({ errors: "Server error while submitting feedback" });
    }
  }
);

//ROUTE FOR GETING AN ITEM
router.get("/itemdetails", authenticate, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.query;

  try {
    const item = await getItemById(id);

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

//Route for Match Win Update
router.get("/win/update", authenticate, async (req, res) => {
  await updateWin(req.id);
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

//Route for Match Lose Update
router.get("/lose/update", authenticate, async (req, res) => {
  await updateLose(req.id);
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
