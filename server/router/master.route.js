const express = require("express");
const {
  getAllMaster,
  createMaster,
  masterProfile,
} = require("../controller/master.controller");

const router = express.Router();

router.get("/", getAllMaster);
router.get("/profile/:masterName", masterProfile);
router.post("/", createMaster);

module.exports = router;
