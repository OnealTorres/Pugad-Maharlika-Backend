require("dotenv").config();
var express = require("express");
var router = express.Router();
var jwt = require("jsonwebtoken");
var bcrypt = require("bcryptjs");
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");
const {
  setRefreshToken,
  setAccountPassword,
  isAccountExisting,
  isUserExisting,
  isIdExisting,
  registerAccount,
  isResetTokenExisting,
  hasResetToken,
  createResetToken,
  activateAccount,
  generateCode,
  logoutAccount,
  getLeaderboard,
  getDashboardCounter,
  getMonthlyRegistration,
  getRecentTransactions,
  getRecentRegistrations,
  addLogs,
  addDeviceId,
} = require("../service/authService");

const siteURL = process.env.SITE_URL;
const clientURL = process.env.CLIENT_URL;
const jwtExp = process.env.JWT_EXP;

//ROUTE FOR LOGIN
router.post(
  "/login",
  body("email", "Invalid email address")
    .escape()
    .isEmail()
    .isLength({ min: 3, max: 100 })
    .trim()
    .notEmpty(),
  body("password", "Invalid password").escape().isLength({ min: 6, max: 60 }).trim().notEmpty(),
  async (req, res) => {
    const validate = validationResult(req);

    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    const { email, password, ipaddress } = req.body;
    const account = await isAccountExisting(email);

    if (!account.acc_device_id && req.body.deviceId) {
      await addDeviceId(account.acc_id, req.body.deviceId);
    }

    if (!account) {
      return res.status(400).json({ errors: [{ msg: "Account does not exist" }] });
    } else if (!account.acc_enabled) {
      return res.status(400).json({ errors: [{ msg: "Account is disabled" }] });
    } else if (!account.acc_activated) {
      return res.status(400).json({ errors: [{ msg: "Account is not activated" }] });
    } else if (
      req.body.deviceId &&
      account.acc_device_id &&
      account.acc_device_id != req.body.deviceId
    ) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Account is currently logged on another device" }] });
    }

    const isMatch = await bcrypt.compare(password, account.acc_password);
    if (!isMatch) {
      return res.status(403).json({ errors: [{ msg: "Incorrect password. Please try again" }] });
    }

    const user = {
      id: account.acc_id,
      email: account.acc_email,
      username: account.acc_username,
      role: account.acc_type,
    };
    // Create and sign JWT token
    const token = jwt.sign(user, process.env.JWT_TOKEN_SECRET, {
      expiresIn: jwtExp,
    });

    // Create and sign JWT refresh token
    const refreshToken = jwt.sign(user, process.env.JWT_REFRESH_SECRET);
    await setRefreshToken(account.acc_id, refreshToken);

    addLogs(
      "login",
      "landing",
      "logged in",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      account.acc_id
    );

    // Send token to client
    return res.status(200).json({
      token: token,
      refreshToken: refreshToken,

      account: {
        id: account.acc_id,
        email: account.acc_email,
        username: account.acc_username,
        profile: account.acc_profile ? account.acc_profile : null,
        enabled: account.acc_enabled,
        balance: account.acc_balance,
        progress: account.acc_progress,
        gold: account.acc_gold,
        role: account.acc_type,
        dateCreated: account.date_created,
        win: account.acc_win,
        lose: account.acc_lose,
      },
      errors: [],
    });
  }
);

//ROUTE FOR LOGGING OUT
router.put("/logout", authenticate, async (req, res) => {
  if (await logoutAccount(req.id)) {
    addLogs(
      "logout",
      "main",
      "logged out",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );
    return res.status(200).json({});
  }
  return res.status(400).json({});
});

//ROUTE FOR ACCOUNT ACTIVATION
router.get(
  "/activate",
  query("id", "Invalid id").escape().trim().notEmpty().isNumeric(),
  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      return res.send("Error 404: The page you're trying to access isn't available");
    }

    var accId = req.query.id;

    if (await isIdExisting(accId)) {
      await activateAccount(accId);
      return res.redirect(clientURL);
    } else {
      return res.send("Error 404: The page you're trying to access isn't available.");
    }
  }
);

//ROUTE FOR REGISTRATION
router.post(
  "/register",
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
  body("password", "Invalid password")
    .escape()
    .isLength({ min: 8, max: 60 })
    .trim()
    .notEmpty()
    .matches(/^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,60}$/, "g"),

  async (req, res) => {
    const validate = validationResult(req);

    if (!validate.isEmpty()) {
      console.log(validate.array());
      return res.status(400).json({ errors: validate.array() });
    }

    //get the fields from the body
    const { username, email, password } = req.body;
    var errors = [];

    //check if the username or email has already existed
    if (await isUserExisting(username)) errors.push({ msg: "Username already exist" });
    if (await isUserExisting(email)) errors.push({ msg: "Email already used" });
    if (errors.length > 0) return res.status(400).json({ errors: errors });

    //encrypt password
    const hashedPassword = await bcrypt.hash(password, 10);

    //insert the new account
    const accId = await registerAccount(username, email, hashedPassword);

    if (accId) {
      return res.status(200).json({ errors: errors, id: accId, url: siteURL });
    } else {
      return res.status(404).json({ errors: errors });
    }
  }
);

//ROUTE TO VERIFY AUTH TOKEN
router.post("/verify", authenticate, async (req, res) => {
  const account = await isAccountExisting(req.email);
  return res.status(200).json({
    token: req.query.token,
    msg: "token is valid",
    account: {
      id: account.acc_id,
      email: account.acc_email,
      username: account.acc_username,
      profile: account.acc_profile ? account.acc_profile : null,
      enabled: account.acc_enabled,
      balance: account.acc_balance,
      progress: account.acc_progress,
      gold: account.acc_gold,
      role: account.acc_type,
      dateCreated: account.date_created,
      win: account.acc_win,
      lose: account.acc_lose,
    },
    is_valid: true,
  });
});

//ROUTE TO CREATE RESET TOKEN
router.get(
  "/reset-code",
  query("email", "Invalid email address")
    .escape()
    .isEmail()
    .isLength({ min: 3, max: 100 })
    .trim()
    .notEmpty(),
  async (req, res) => {
    const validate = validationResult(req);
    const email = req.query.email;
    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    if (await hasResetToken(email)) {
      return res.status(400).json({
        errors: [{ msg: "Verification code has already been sent!" }],
      });
    }
    if (!(await isUserExisting(email))) {
      return res.status(400).json({ errors: [{ msg: "Account does not exist" }] });
    }
    const token = generateCode(); //creates 5 character token/code
    await createResetToken(email, token);
    return res.status(200).json({ errors: [], code: token });
  }
);

//ROUTE TO VERIFY RESET TOKEN & RESET PASSWORD
router.put(
  "/reset-password",
  body("email", "Invalid email address")
    .escape()
    .isEmail()
    .isLength({ min: 3, max: 100 })
    .trim()
    .notEmpty(),
  body("password", "Invalid password")
    .escape()
    .isLength({ min: 8, max: 60 })
    .trim()
    .notEmpty()
    .matches(/^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,60}$/, "g"),
  body("code", "Invalid code").escape().isLength({ min: 5, max: 5 }).trim().notEmpty(),
  async (req, res) => {
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
      return res.status(400).json({ errors: validate.array() });
    }

    const email = req.body.email;
    const password = req.body.password;
    const token = req.body.code;

    if (!(await isUserExisting(email))) {
      return res.status(400).json({ errors: [{ msg: "Account does not exist" }] });
    }
    if (await isResetTokenExisting(token, email)) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await setAccountPassword(email, hashedPassword);
      return res.status(200).json({ errors: [] });
    }
    return res.status(400).json({ errors: [{ msg: "Email or code does not exist" }] });
  }
);

router.post("/dashboard", authenticate, async (req, res) => {
  if (req.role == "P") {
    const account = await isAccountExisting(req.email);
    const leaderboard = await getLeaderboard();

    const winrate =
      account.acc_win && account.acc_lose
        ? (account.acc_win / (account.acc_win + account.acc_lose)) * 100
        : 0;

    const date = new Date(account.date_created);

    const formattedDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return res.status(200).json({
      token: req.query.token,
      account: {
        id: account.acc_id,
        email: account.acc_email,
        username: account.acc_username,
        profile: account.acc_profile ? account.acc_profile : null,
        enabled: account.acc_enabled,
        balance: account.acc_balance,
        progress: account.acc_progress,
        gold: account.acc_gold,
        role: account.acc_type,
        winrate: winrate ? winrate : 0,
        dateCreated: formattedDate,
      },
      leaderboard: leaderboard,
    });
  } else {
    const counter = await getDashboardCounter();
    const monthly = await getMonthlyRegistration();
    const transactions = await getRecentTransactions();
    const registrations = await getRecentRegistrations();
    const account = await isAccountExisting(req.email);
    return res.status(200).json({
      token: req.query.token,
      counter: counter,
      monthly: monthly,
      transactions: transactions,
      registrations: registrations,
      account: {
        id: account.acc_id,
        email: account.acc_email,
        username: account.acc_username,
        profile: account.acc_profile ? account.acc_profile : null,
        enabled: account.acc_enabled,
        balance: account.acc_balance,
        progress: account.acc_progress,
        gold: account.acc_gold,
        role: account.acc_type,
        dateCreated: account.date_created,
      },
    });
  }
});

module.exports = router;
