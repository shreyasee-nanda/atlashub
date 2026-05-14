const Analytics = require("../models/analytics.model");

// Get analytics statistics
exports.getStats = async (req, res) => {
  try {
    let analytics = await Analytics.findOne();
    
    // Create default analytics document if none exists
    if (!analytics) {
      analytics = new Analytics({
        totalVisits: 0,
        totalResourceClicks: 0,
        resourceClickDetails: []
      });
      await analytics.save();
    }

    res.json({
      totalVisits: analytics.totalVisits,
      totalResourceClicks: analytics.totalResourceClicks,
      totalDonateClicks: analytics.totalDonateClicks || 0,
      resourceClickDetails: analytics.resourceClickDetails
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
};

// Track a site visit
exports.trackVisit = async (req, res) => {
  try {
    let analytics = await Analytics.findOne();
    
    // Create default analytics document if none exists
    if (!analytics) {
      analytics = new Analytics({
        totalVisits: 1,
        totalResourceClicks: 0,
        resourceClickDetails: []
      });
    } else {
      analytics.totalVisits += 1;
    }

    analytics.lastUpdated = new Date();
    await analytics.save();

    res.json({
      message: "Visit tracked",
      totalVisits: analytics.totalVisits
    });
  } catch (error) {
    console.error("Error tracking visit:", error);
    res.status(500).json({ message: "Error tracking visit" });
  }
};

exports.trackDonateClick = async (req, res) => {
  try {
    let analytics = await Analytics.findOne();
    if (!analytics) {
      analytics = new Analytics({ totalDonateClicks: 1 });
    } else {
      analytics.totalDonateClicks = (analytics.totalDonateClicks || 0) + 1;
    }
    analytics.lastUpdated = new Date();
    await analytics.save();
    res.json({ message: "Donate click tracked", totalDonateClicks: analytics.totalDonateClicks });
  } catch (error) {
    console.error("Error tracking donate click:", error);
    res.status(500).json({ message: "Error tracking donate click" });
  }
};

// Track a resource link click
exports.trackResourceClick = async (req, res) => {
  try {
    const { resourceId } = req.body;

    if (!resourceId) {
      return res.status(400).json({ message: "resourceId is required" });
    }

    let analytics = await Analytics.findOne();
    
    // Create default analytics document if none exists
    if (!analytics) {
      analytics = new Analytics({
        totalVisits: 0,
        totalResourceClicks: 1,
        resourceClickDetails: [
          {
            resourceId: resourceId,
            clicks: 1,
            lastClicked: new Date()
          }
        ]
      });
    } else {
      // Update total clicks
      analytics.totalResourceClicks += 1;

      // Find or create resource click detail
      const resourceDetail = analytics.resourceClickDetails.find(
        (detail) => detail.resourceId.toString() === resourceId.toString()
      );

      if (resourceDetail) {
        resourceDetail.clicks += 1;
        resourceDetail.lastClicked = new Date();
      } else {
        analytics.resourceClickDetails.push({
          resourceId: resourceId,
          clicks: 1,
          lastClicked: new Date()
        });
      }
    }

    analytics.lastUpdated = new Date();
    await analytics.save();

    res.json({
      message: "Resource click tracked",
      totalResourceClicks: analytics.totalResourceClicks
    });
  } catch (error) {
    console.error("Error tracking resource click:", error);
    res.status(500).json({ message: "Error tracking resource click" });
  }
};
