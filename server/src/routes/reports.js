require("dotenv").config();
var express = require("express");
var router = express.Router();
var authenticate = require("../middleware/auth");
const { body, query, validationResult } = require("express-validator");
const {
  getFeedback,
  getUserlog,
  getTopItem,
  getTopOffers,
  getSales,
  getRevenue,
  getFeedbackID,
  getSalesSearch,
  getRevenueSearch,
  getFeedbackType,
  getTopItemByYear,
  getTopOffersByYear,
  getUserlogDate,
} = require("../service/reportsService");

//Router for displaying feedback
router.get("/view/feedback", authenticate, async (req, res) => {
  const feedbackData = await getFeedback();

  return res.status(200).json({
    feedbackData: feedbackData,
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

//Router for getting feedback ID
router.get("/view/feedbackID", authenticate, async (req, res) => {
  const feedbackDataID = await getFeedbackID(req.query.id);

  console.log(feedbackDataID);

  return res.status(200).json({
    feedbackDataID: feedbackDataID,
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

//Router for dispalying user log
router.get("/view/userlog", authenticate, async (req, res) => {
  const userlogData = await getUserlog();

  return res.status(200).json({
    userlogData: userlogData,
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
//Router for dispalying searched user log
router.post("/search/userlog", authenticate, async (req, res) => {
  const { from, to } = req.body;
  const userlogData = await getUserlogDate(from, to);

  return res.status(200).json({
    userlogData: userlogData,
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

//Router for displaying top item
router.get("/view/topitem", authenticate, async (req, res) => {
  const topitemData = await getTopItem();

  return res.status(200).json({
    topitemData: topitemData,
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

//Router forr displaying top offer
router.get("/view/topoffer", authenticate, async (req, res) => {
  const topofferData = await getTopOffers();

  return res.status(200).json({
    topofferData: topofferData,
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

//Router for displaying top item in sales and revenue chart
router.get("/view/topitembyyear", authenticate, async (req, res) => {
  const topitemDataByYear = await getTopItemByYear(req.query.year);

  return res.status(200).json({
    topitemDataByYear: topitemDataByYear,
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

//Router forr displaying top offer in sales and revenue chart
router.get("/view/topofferbyyear", authenticate, async (req, res) => {
  const topofferDataByYear = await getTopOffersByYear(req.query.year);

  return res.status(200).json({
    topofferDataByYear: topofferDataByYear,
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

//Router for displaying the sales
router.get("/view/totalsales", authenticate, async (req, res) => {
  const totalsalesData = await getSales();

  return res.status(200).json({
    totalsalesData: totalsalesData,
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

//Route for displaying the revenue
router.get("/view/totalrevenue", authenticate, async (req, res) => {
  const totalrevenueData = await getRevenue();

  return res.status(200).json({
    totalrevenueData: totalrevenueData,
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

//Route for searching sales
router.get("/view/totalsaleSearch", authenticate, async (req, res) => {
  const totsaleSearch = await getSalesSearch(req.query.year);

  return res.status(200).json({
    totsaleSearch: totsaleSearch,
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

//Route for searching the revenue
router.get("/view/totalrevenueSearch", authenticate, async (req, res) => {
  const totrevenueSearch = await getRevenueSearch(req.query.year);

  return res.status(200).json({
    totrevenueSearch: totrevenueSearch,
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

//Router for getting feedback Type
router.get("/view/feedbackType", authenticate, async (req, res) => {
  const feedbackType = await getFeedbackType(req.query.type);

  console.log(req.query.type);

  return res.status(200).json({
    feedbackType: feedbackType,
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

module.exports = router;
