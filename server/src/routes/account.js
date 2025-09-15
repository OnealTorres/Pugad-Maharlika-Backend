require("dotenv").config();
var express = require("express");
var router = express.Router();
var bcrypt = require("bcryptjs");
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");

const {
  isUserExisting,
  registerAdminAccount,
  isAccountExisting,
  deactivateAccount,
  isNameExisting,
  addLogs,
} = require("../service/authService");

const {
  getAdmins,
  getAdmincharts,
  updateAccount,
  getPlayers,
  getPlayerCharts,
  getSearchAdmins,
  getSearchPlayers,
} = require("../service/accountService");
const siteURL = process.env.SITE_URL;

router.get("/admin", authenticate, async (req, res) => {
  const admins = await getAdmins();
  const charts = (await getAdmincharts()).map(Number);

  return res.status(200).json({
    charts: charts,
    admins: admins,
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

router.get("/player", authenticate, async (req, res) => {
  const players = await getPlayers();
  const charts = (await getPlayerCharts()).map(Number);

  return res.status(200).json({
    charts: charts,
    players: players,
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

//Route for Info of Account
router.post("/view", authenticate, async (req, res) => {
  try {
    const { id } = req.body;

    // Fetch the existing item from the database
    const existingAccount = await isAccountExisting(id, true); // Assuming you have a function that fetches the item by ID
    addLogs(
      "view",
      existingAccount.acc_type === "P" ? "players" : "admins",
      "viewed account",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );
    if (!existingAccount) {
      return res.status(404).json({ errors: [{ msg: "Account not found" }] });
    }

    return res.status(200).json({
      account: {
        email: req.email,
        username: req.username,
        id: req.id,
        profile: req.profile ? req.profile : null,
        role: req.role,
      },
      useraccount: existingAccount,
    });
  } catch (error) {
    return res.status(500).json({ errors: [{ msg: "Error updating item" }] });
  }
});

//Route for Info of Account (Unrecorded)
router.post("/view-account", authenticate, async (req, res) => {
  try {
    const { id } = req.body;

    // Fetch the existing item from the database
    const existingAccount = await isAccountExisting(id, true); // Assuming you have a function that fetches the item by ID

    if (!existingAccount) {
      return res.status(404).json({ errors: [{ msg: "Account not found" }] });
    }

    return res.status(200).json({
      account: {
        email: req.email,
        username: req.username,
        id: req.id,
        profile: req.profile ? req.profile : null,
        role: req.role,
      },
      useraccount: existingAccount,
    });
  } catch (error) {
    return res.status(500).json({ errors: [{ msg: "Error updating item" }] });
  }
});

//Route for Edit of Account
router.post("/enabler", authenticate, async (req, res) => {
  try {
    const { id, status, type } = req.body;
    await deactivateAccount(id, status);
    addLogs(
      "update",
      type == "A" ? "admins" : "players",
      status ? "activated account" : "deactivated account",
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
  } catch (error) {
    console.log(error);
    return res.status(500).json({ errors: [{ msg: "Error updating item" }] });
  }
});

//ROUTE TO UPDATE ACCOUNT
router.put("/update", authenticate, async (req, res) => {
  const { id, gold, perlas, type } = req.body;
  await updateAccount(id, gold, perlas);
  addLogs(
    "update",
    type == "A" ? "admins" : "players",
    "updated game balance",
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

router.post("/search", authenticate, async (req, res) => {
  const { search, isAdmins } = req.body;
  var result = [];
  if (isAdmins) {
    result = await getSearchAdmins(search);
  } else {
    result = await getSearchPlayers(search);
  }

  return res.status(200).json({
    users: result,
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

//ROUTE FOR ADD ADMIN ACCOUNT
router.post(
  "/addadmin",
  authenticate,
  body("username", "Invalid username")
    .escape()
    .isAlphanumeric()
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("email", "Invalid email address")
    .escape()
    .isEmail()
    .isLength({ min: 3, max: 100 })
    .trim()
    .notEmpty(),
  body("fname", "Invalid First Name")
    .escape()
    .matches(/^[a-zA-Z\s]+$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("mname", "Invalid Middle Name")
    .escape()
    .matches(/^[a-zA-Z\s]+$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("lname", "Invalid Last Name")
    .escape()
    .matches(/^[a-zA-Z\s]+$/)
    .isLength({ min: 1, max: 50 })
    .trim()
    .notEmpty(),
  body("password", "Invalid password")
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

    //get the fields from the body
    const { username, email, fname, mname, lname, password } = req.body;
    var errors = [];

    //check if the username or email has already existed
    if (await isUserExisting(username)) errors.push({ msg: "Username already exist" });
    if (await isUserExisting(email)) errors.push({ msg: "Email already used" });
    if (await isNameExisting(fname, mname, lname))
      errors.push({ msg: "Name is aleady registered" });
    if (errors.length > 0) return res.status(400).json({ errors: errors });

    //encrypt password
    const hashedPassword = await bcrypt.hash(password, 10);

    //insert the new account
    const accId = await registerAdminAccount(username, email, hashedPassword, fname, mname, lname);
    addLogs(
      "add",
      "admins",
      "added admin",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );
    if (accId) {
      return res.status(200).json({
        errors: errors,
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
        id: accId,
        url: siteURL,
      });
    } else {
      return res.status(400).json({ errors: errors });
    }
  }
);

module.exports = router;
