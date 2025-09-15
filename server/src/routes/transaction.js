require("dotenv").config();
var express = require("express");
var router = express.Router();
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");
const {
  getTransaction,
  getTransID,
  getSearchTransID,
  getSearchItemType,
  getTransactionPlayer,
} = require("../service/transactionService");
const { addLogs } = require("../service/authService");

//Routes for transaction history
router.get("/view", authenticate, async (req, res) => {
  var transactionData = [];

  if (req.role == "P") transactionData = await getTransactionPlayer(req.id);
  else transactionData = await getTransaction();

  return res.status(200).json({
    transactionData: transactionData,
    errors: [],
    account: {
      email: req.email,
      username: req.username,
      id: req.id,
      profile: req.profile ? req.profile : null,
      role: req.role,
    },
  });
});

//Routes for viewing the receipt
router.post("/viewreceipt", authenticate, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { his_id } = req.body;

    const transaction = await getSearchTransID(his_id);
    addLogs(
      "view",
      "transactions",
      "viewed transaction",
      (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").replace(/^::ffff:/, ""),
      req.id
    );
    return res.status(200).json({
      transaction: transaction,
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
    console.error("Error fetching joined data: ", error);
    return res.status(400).json({ errors: [{ msg: "Server error" }] });
  }
});

/*Routes for searching the transaction history */
router.get("/search", authenticate, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { his_id } = req.query;

    const transactionSearchID = await getSearchTransID(his_id);

    return res.status(200).json({
      transactionSearchID: transactionSearchID,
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
    console.error("Error fetching joined data: ", error);
    return res.status(400).json({ errors: [{ msg: "Server error" }] });
  }
});

/*Routes for searching the transaction using item type*/
router.get("/search/itemtype", authenticate, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { his_type } = req.query;

    const transactionSearchItemType = await getSearchItemType(his_type);

    return res.status(200).json({
      transactionSearchItemType: transactionSearchItemType,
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
    console.error("Error fetching joined data: ", error);
    return res.status(400).json({ errors: [{ msg: "Server error" }] });
  }
});

module.exports = router;
