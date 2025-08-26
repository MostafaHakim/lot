const Lot = require("../model/lot.model");

const createLot = async (req, res) => {
  try {
    const newLot = new Lot(req.body);
    if (!newLot) {
      return res.status(404).json({ message: "Lot Data Not Found To Add" });
    }
    const saveLot = await newLot.save();
    return res.status(201).json(saveLot);
  } catch (error) {
    return res.status(500).json({ message: "Internal Server error" });
  }
};

const getAllLotData = async (req, res) => {
  try {
    const lotData = await Lot.find({});
    return res.status(200).json(lotData);
  } catch (error) {
    return res.status(500).json({ message: "Internal Server error" });
  }
};

// Example route to get max lot number
const maxLotNumber = async (req, res) => {
  try {
    const maxLot = await Lot.findOne().sort({ lotNumber: -1 }).limit(1);
    const nextLotNumber = maxLot ? maxLot.lotNumber + 1 : 1;
    res.json({ nextLotNumber });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const singleLotStatus = async (req, res) => {
  const { lotNumber } = req.query;

  if (!lotNumber) {
    return res.status(400).json({ message: "Lot number is required" });
  }

  try {
    const lot = await Lot.findOne({ lotNumber: parseFloat(lotNumber) });

    if (!lot) {
      return res.status(404).json({ message: "Lot not found" });
    }

    res.json(lot);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /api/lots/update-thans

const thanupdate = async (req, res) => {
  try {
    let { lotNumber, lotNumbers, thanIds, updates, thanUpdates } = req.body;

    // Normalize lotNumbers to always be an array
    if (lotNumber && !lotNumbers) {
      lotNumbers = [lotNumber];
    }
    if (!Array.isArray(lotNumbers)) lotNumbers = [];

    if (!lotNumbers.length || !thanIds?.length) {
      return res
        .status(400)
        .json({ message: "Lot numbers and Than IDs are required" });
    }

    // Prepare safe updates
    const safeUpdates = {};
    Object.keys(updates || {}).forEach((key) => {
      if (typeof updates[key] === "object" && updates[key] !== null) {
        safeUpdates[`thans.$.${key}`] = updates[key].value ?? "";
      } else {
        safeUpdates[`thans.$.${key}`] = updates[key];
      }
    });

    // Loop through each lot
    for (const lotNo of lotNumbers) {
      for (const thanId of thanIds) {
        let setFields = { ...safeUpdates };

        // If there are per-than updates (e.g., finishingYrd)
        if (thanUpdates?.[thanId]) {
          Object.keys(thanUpdates[thanId]).forEach((key) => {
            setFields[`thans.$.${key}`] = thanUpdates[thanId][key];
          });
        }

        await Lot.updateOne(
          { lotNumber: lotNo, "thans._id": thanId },
          { $set: setFields }
        );
      }
    }

    res.json({ message: "Thans updated successfully" });
  } catch (error) {
    console.error("Than update error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const lot = async (req, res) => {
  const lot = await Lot.findOne({ lotNumber: req.params.lotNumber });
  if (!lot) return res.status(404).send("Lot not found");
  res.json(lot);
};

const challan = async (req, res) => {
  try {
    const challanNo = req.params.challanNo;
    const lots = await Lot.find({ "thans.deliveryChalanNo": challanNo });
    res.json(lots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const lotByParty = async (req, res) => {
  const { partyName } = req.query;
  const lots = await Lot.find({ partyName }).select("lotNumber");
  res.json(lots);
};

const maxChalanNumber = async (req, res) => {
  const lot = await Lot.aggregate([
    { $unwind: "$thans" },
    { $match: { "thans.deliveryChalanNo": { $ne: null, $ne: "" } } },
    { $sort: { "thans.deliveryChalanNo": -1 } },
    { $limit: 1 },
  ]);
  const maxChalan = lot.length ? Number(lot[0].thans.deliveryChalanNo) : 0;
  res.json({ nextChalan: maxChalan });
};

const pakingList = async (req, res) => {
  try {
    const { partyName } = req.query;
    if (!partyName) {
      return res.status(400).json({ error: "partyName is required" });
    }

    // Find lots where at least 1 than has pakinglistNo and not Delivered
    const lots = await Lot.find({
      partyName: partyName,
      thans: {
        $elemMatch: {
          pakinglistNo: { $exists: true, $ne: "", $ne: "0" },
          Status: { $ne: "Delivered" },
        },
      },
    }).lean();

    // Filter thans inside each lot
    const filteredLots = lots.map((lot) => ({
      ...lot,
      thans: lot.thans.filter(
        (than) =>
          than.pakinglistNo &&
          than.pakinglistNo !== "0" &&
          than.Status !== "Delivered"
      ),
    }));

    res.json(filteredLots);
  } catch (err) {
    console.error("Error fetching packing lists:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const splitThan = async (req, res) => {
  try {
    const { lotNumber, originalThanId, splitParts } = req.body;

    const lot = await Lot.findOne({ lotNumber });
    const originalThan = lot.thans.find(
      (t) => t._id.toString() === originalThanId
    );

    // Mark original than as splited (without changing greigeYrd)
    originalThan.Status = "Splited";

    // Add new split parts with reference
    const newThans = splitParts.map((part) => ({
      ...part,
      originalThanId: originalThan._id,
    }));

    lot.thans.push(...newThans);
    await lot.save();

    res.status(200).send(lot);
  } catch (err) {
    res.status(500).send(err);
  }
};
module.exports = {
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
};
