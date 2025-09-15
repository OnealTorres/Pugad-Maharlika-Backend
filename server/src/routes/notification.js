require("dotenv").config();
var express = require("express");
var router = express.Router();
const pool = require("../database");
var authenticate = require("../middleware/auth"); // MIDDLEWARE FOR AUTHENTICATION
const { body, query, validationResult } = require("express-validator"); // INPUT VALIDATION

// IMPORTING NOTIFICATION SERVICE FUNCTIONS
const {
  addNotification,
  displayNotification,
  displayAdminNotification,
  viewNotification,
  updateNotification,
  deleteNotification,
  deleteAdminNotification,
  searchNotification,
  searchNotificationYear,
  displayType,
} = require("../service/notificationService.js");

const { addLogs } = require("../service/authService");

// ROUTE FOR ADDING/INSERTING NOTIFICATION
router.post(
  "/addnotification",
  authenticate, // MIDDLEWARE TO ENSURE THE USER IS AUTHENTICATED
  body("title", "Title input is required") // VALIDATION FOR TITLE
    .escape()
    .isLength({ min: 1, max: 50 })
    .matches(/^[A-Za-z0-9\s.,.<>\/?]*$/)
    .trim()
    .notEmpty(), // ENSURES THE TITLE IS NOT EMPTY
  body("message", "Message input is required") // VALIDATION FOR MESSAGE
    .escape() // PREVENTS HTML TAGS OR SPECIAL CHARACTERS
    .matches(/^[A-Za-z0-9\s.,!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/)
    .trim()
    .notEmpty(), // ENSURES THE MESSAGE IS NOT EMPTY
  async (req, res) => {
    // CHECKING FOR ANY VALIDATION ERRORS
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      console.log(validate.errors);
      // IF THERE ARE VALIDATION ERRORS, RESPOND WITH A 400 STATUS AND THE ERRORS
      return res.status(400).json({ errors: validate.array() });
    }

    const { title, message } = req.body; // EXTRACTING INPUT FROM REQUEST BODY
    var errors = [];

    // CALL THE addNotification SERVICE FUNCTION
    const createSuccess = await addNotification(title, message);

    addLogs(
      "add",
      "notifications",
      "added notification",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );

    if (createSuccess) {
      // IF SUCCESSFUL, RETURN ACCOUNT INFORMATION AND AN EMPTY ERROR ARRAY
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
    // IF NOTIFICATION CREATION FAILS, RETURN A 400 STATUS AND AN ERROR MESSAGE
    return res.status(400).json({ errors: "Error creating notification" });
  }
);

// ROUTE FUNCTION FOR LIST OF NOTIFICATIONS TO DISPLAY
router.get("/view", authenticate, async (req, res) => {
  // FETCH ALL NOTIFICATIONS FROM THE DATABASE USING displayNotification SERVICE
  var notifications = null;

  if (req.role == "P") {
    notifications = await displayNotification(req.id);
  } else {
    notifications = await displayAdminNotification(req.id);
  }
  return res.status(200).json({
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      role: req.role,
    },
    notifications: notifications, // SEND FETCHED NOTIFICATIONS IN THE RESPONSE
    errors: [],
  });
});

// ROUTE FUNCTION FOR VIEWING A SPECIFIC NOTIFICATION BY note_id
router.get("/view-note", authenticate, async (req, res) => {
  // FETCH A SPECIFIC NOTIFICATION USING THE note_id FROM QUERY PARAMETERS
  const notificationview = await viewNotification(req.query.note_id);
  addLogs(
    "view",
    "notifications",
    "viewed notification",
    (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
    req.id
  );
  return res.status(200).json({
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      role: req.role,
    },
    notification: notificationview, // RETURN THE SPECIFIC NOTIFICATION DATA
    errors: [],
  });
});

// ROUTE FUNCTION FOR EDITING A NOTIFICATION
router.post(
  "/notification-edit",
  authenticate, // MIDDLEWARE TO ENSURE THE USER IS AUTHENTICATED
  body("title", "Title input is required") // VALIDATION FOR TITLE
    .escape() // PREVENTS HTML TAGS OR SPECIAL CHARACTERS
    .isLength({ min: 1, max: 50 }) // LIMITS THE LENGTH OF THE TITLE BETWEEN 1 AND 50 CHARACTERS
    .matches(/^[A-Za-z0-9\s.,.<>\/?]*$/) // Allow letters, digits, spaces, and common special characters

    .trim()
    .notEmpty(), // ENSURES THE TITLE IS NOT EMPTY
  body("message", "Message input is required") // VALIDATION FOR MESSAGE
    .escape() // PREVENTS HTML TAGS OR SPECIAL
    .matches(/^[A-Za-z0-9\s.,!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/)
    .trim()
    .notEmpty(), // ENSURES THE MESSAGE IS NOT EMPTY

  async (req, res) => {
    // CHECKING FOR ANY VALIDATION ERRORS
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      console.log(validate.errors);
      // IF THERE ARE VALIDATION ERRORS, RESPOND WITH A 400 STATUS AND THE ERRORS
      return res.status(400).json({ errors: validate.array() });
    }

    const { note_id, title, message } = req.body; // EXTRACTING INPUT FROM REQUEST BODY

    // CALL THE updateNotification SERVICE FUNCTION TO UPDATE THE NOTIFICATION
    const editnotification = await updateNotification(note_id, title, message);
    addLogs(
      "update",
      "notifications",
      "updated notification",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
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

// ROUTE FOR UPDATE GAME NOTIFICATION (DELETE) PLAYER SIDE
router.put(
  "/delete",
  authenticate,
  body("note_id").escape().trim().notEmpty(),
  async (req, res) => {
    if (req.role == "P") {
      await deleteNotification(req.body.note_id, req.id);
    } else {
      await deleteAdminNotification(req.body.note_id, req.id);
    }
    addLogs(
      "delete",
      "notifications",
      "deleted notification",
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
);

// ROUTE FOR SEARCHING NOTIFICATION BY TITLE
router.get(
  "/search",
  authenticate,
  query("note_title", "Keyword is invalid") // VALIDATION FOR TITLE
    .escape() // PREVENTS HTML TAGS OR SPECIAL CHARACTERS
    .isLength({ min: 1, max: 50 }) // LIMITS THE LENGTH OF THE TITLE BETWEEN 1 AND 50 CHARACTERS
    .notEmpty()
    .trim(),
  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      // IF THERE ARE VALIDATION ERRORS, RESPOND WITH A 400 STATUS AND THE ERRORS
      return res.status(400).json({ errors: validate.array() });
    }

    // FETCH A SEARCHED NOTIFICATION BY ITS TITLE
    const notificationSearch = await searchNotification(req.query.note_title);

    return res.status(200).json({
      account: {
        email: req.email,
        username: req.username,
        id: req.id,
        role: req.role,
      },
      notification: notificationSearch, // RETURN THE SPECIFIC NOTIFICATION DATA
      errors: [],
    });
  }
);

// ROUTE FOR SEARCHING NOTIFICATION BY YEAR
router.get("/search-year", authenticate, async (req, res) => {
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    // IF THERE ARE VALIDATION ERRORS, RESPOND WITH A 400 STATUS AND THE ERRORS
    return res.status(400).json({ errors: validate.array() });
  }

  // FETCH A SEARCHED NOTIFICATION BY ITS TITLE
  const notificationSearchYear = await searchNotificationYear(req.query.date_created, req.id);

  return res.status(200).json({
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      role: req.role,
    },
    notification: notificationSearchYear, // RETURN THE SPECIFIC NOTIFICATION DATA
    errors: [],
  });
});

// ROUTE FOR NOTIFICATION TYPE
router.get("/notification-type", authenticate, async (req, res) => {
  // FETCH A SPECIFIC NOTIFICATION USING THE note_id FROM QUERY PARAMETERS
  const notificationtype = await displayType(req.query.note_type);
  return res.status(200).json({
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      role: req.role,
    },
    notification: notificationtype, // RETURN THE SPECIFIC NOTIFICATION DATA
    errors: [],
  });
});

// ROUTE FOR EXPORTING
module.exports = router;
