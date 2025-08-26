const mongoose = require("mongoose");

const masterSchema = new mongoose.Schema({
  masterName: String,
  address: String,
});

module.exports = new mongoose.model("master", masterSchema);
