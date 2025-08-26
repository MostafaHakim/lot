const express = require("express");
const {
  getAllParty,
  createParty,
  searchParty,
  partyProfile,
  updateParty,
  getSinglePartyForUpdate,
} = require("../controller/party.controller");

const router = express.Router();

router.get("/", getAllParty);
router.post("/", createParty);
router.get("/search", searchParty);
router.put("/:id", updateParty);
router.get("/:id", getSinglePartyForUpdate);
router.get("/profile/:partyName", partyProfile);

module.exports = router;
