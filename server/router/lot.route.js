const express = require("express");
const {
  getAllLotData,
  createLot,
  maxLotNumber,
  singleLotStatus,
  thanupdate,
  lot,
  challan,
  lotByParty,
  maxChalanNumber,
  pakingList,
  splitThan,
} = require("../controller/lot.controller");

const router = express.Router();

router.get("/", getAllLotData);
router.post("/", createLot);
router.get("/byparty", lotByParty);
router.post("/splitthan", splitThan);
router.get("/packinglists", pakingList);
router.put("/thanupdate", thanupdate);
router.get("/maxlot", maxLotNumber);
router.get("/chalan/maxchalan", maxChalanNumber);
router.get("/lotstatus", singleLotStatus);
router.get("/chalan/:challanNo", challan);
router.get("/:lotNumber", lot);

module.exports = router;
