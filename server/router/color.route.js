const express = require("express");
const { getAllColor, createColor } = require("../controller/color.controller");
const router = express.Router();

router.get("/", getAllColor);
router.post("/", createColor);

module.exports = router;
