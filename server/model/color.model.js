const mongoose = require("mongoose");

const colorSchema = new mongoose.Schema({
  colorName: String,
});

module.exports = new mongoose.model("color", colorSchema);
