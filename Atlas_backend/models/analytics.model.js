const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
  {
    totalVisits: {
      type: Number,
      default: 0
    },
    totalResourceClicks: {
      type: Number,
      default: 0
    },
    resourceClickDetails: [
      {
        resourceId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Resource"
        },
        clicks: {
          type: Number,
          default: 0
        },
        lastClicked: {
          type: Date
        }
      }
    ],
    totalDonateClicks: {
      type: Number,
      default: 0
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Analytics", analyticsSchema);
