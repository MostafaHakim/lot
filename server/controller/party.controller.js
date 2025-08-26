const Party = require("../model/party.model");
const Lot = require("../model/lot.model");

const createParty = async (req, res) => {
  try {
    const { partyName, partyMasterName, address } = req.body;

    if (!partyName) {
      return res.status(400).json({ message: "partyName is required" });
    }

    const newParty = new Party({
      partyName,
      partyMasterName: partyMasterName || "", // 👈 এখানে আলাদা করে ধরলাম
      address: address || "",
    });

    const savedParty = await newParty.save();
    return res.status(201).json(savedParty);
  } catch (error) {
    console.error("Error creating party:", error);
    return res.status(500).json({ message: "Internal Error" });
  }
};

const getAllParty = async (req, res) => {
  try {
    const getParty = await Party.find({});
    return res.status(201).json(getParty);
  } catch (error) {
    return res.status(500).json({ message: "Internal Error" });
  }
};

const searchParty = async (req, res) => {
  const { party } = req.query;
  const parties = await Party.find({
    partyName: { $regex: party, $options: "i" },
  }).limit(10);
  res.json(parties);
};

const partyProfile = async (req, res) => {
  try {
    const { partyName } = req.params;
    const lots = await Lot.find({ partyName: partyName });
    const party = await Party.findOne({ partyName });

    if (!party) {
      return res.status(404).json({ message: "Party not found" });
    }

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
      id: party._id,
      partyName,
      address: party.address,
      partyMaster: party.partyMasterName,
      personnel: party.personnel || [], // 👈 এখানে এখন পুরো personnel অ্যারে যাবে
      totalLots: lots.length,
      totalReceived,
      totalDelivered,
      lots,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSinglePartyForUpdate = async (req, res) => {
  try {
    const party = await Party.findById(req.params.id);
    if (!party) {
      return res.status(404).json({ message: "Party not found" });
    }
    res.json(party);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateParty = async (req, res) => {
  try {
    const { partyName, partyMasterName, address, personnel } = req.body;

    const updatedParty = await Party.findByIdAndUpdate(
      req.params.id,
      {
        partyName,
        partyMasterName,
        address,
        personnel, // 👈 একাধিক person আপডেট হবে
      },
      { new: true, runValidators: true }
    );

    if (!updatedParty) {
      return res.status(404).json({ message: "Party not found" });
    }

    res.json(updatedParty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllParty,
  createParty,
  searchParty,
  partyProfile,
  updateParty,
  getSinglePartyForUpdate,
};
