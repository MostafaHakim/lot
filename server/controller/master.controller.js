const Master = require("../model/master.model");
const Lot = require("../model/lot.model");

const createMaster = async (req, res) => {
  try {
    const newMaster = new Master(req.body);
    if (!newMaster) {
      return res.status(401).json({ message: "Party Data not Found" });
    }
    const saveMaster = await newMaster.save();
    return res.status(201).json(saveMaster);
  } catch (error) {
    return res.status(500).json({ message: "Internal Error" });
  }
};

const getAllMaster = async (req, res) => {
  try {
    const getMaster = await Master.find({});
    return res.status(201).json(getMaster);
  } catch (error) {
    return res.status(500).json({ message: "Internal Error" });
  }
};

const masterProfile = async (req, res) => {
  try {
    const { masterName } = req.params;
    const lots = await Lot.find({ masterName: masterName });

    let totalReceived = 0;
    let totalDelivered = 0;

    lots.forEach((lot) => {
      lot.thans.forEach((than) => {
        if (than.Status === "Received") {
          totalReceived += Number(than.greigeYrd || 0);
        }
        if (than.Status === "Delivered") {
          totalDelivered += Number(than.finishingYrd || 0);
        }
      });
    });

    res.json({
      masterName,
      totalLots: lots.length,
      totalReceived,
      totalDelivered,
      lots,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports = { createMaster, getAllMaster, masterProfile };
