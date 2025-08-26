const mongoose = require("mongoose");

const thanSchema = new mongoose.Schema({
  greigeYrd: String,
  finishingYrd: { type: String, default: 0 },
  color: { type: String, default: "No Color" },
  pakinglistNo: { type: String, default: 0 },
  Status: String,
  deliveryDate: String,
  deliveryChalanNo: String,
  dateOfFolding: String,
  foldingShift: String,
  dateOfDyeing: String,
  shiftOfDyeing: String,
  machineNo: String,
  batchNo: String,
  originalThanId: { type: mongoose.Schema.Types.ObjectId, ref: "Than" },
});

const lotSchma = new mongoose.Schema({
  partyName: String,
  masterName: String,
  DateofReceived: String,
  lotNumber: Number,
  totalGriege: String,
  totalThan: String,
  fabricType: String,
  fabricQuality: String,
  comments: String,
  thans: [thanSchema],
});

module.exports = new mongoose.model("lot", lotSchma);
