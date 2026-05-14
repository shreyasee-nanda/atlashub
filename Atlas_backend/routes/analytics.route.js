const express = require("express");
const router = express.Router();
const {
  getStats,
  trackVisit,
  trackResourceClick,
  trackDonateClick
} = require("../controllers/analytics.controller");

// Get analytics stats
router.get("/stats", getStats);

// Track a site visit
router.post("/visit", trackVisit);

// Track a resource click
router.post("/resource-click", trackResourceClick);

// Track a donate button click
router.post("/donate-click", trackDonateClick);

module.exports = router;
