const mongoose = require("mongoose");

const personSchema = mongoose.Schema({
  personName: String,
  personDesignation: String,
  personMobileNumber: String,
});

const partySchema = new mongoose.Schema({
  partyName: { type: String, required: true, unique: true },
  partyMasterName: { type: String, default: "" },
  address: String,
  personnel: [personSchema],
  ownerMobileNumber: String,
  managerMobileNumber: String,
});

module.exports = mongoose.model("Party", partySchema);
