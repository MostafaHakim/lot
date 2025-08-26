const Color = require("../model/color.model");

const createColor = async (req, res) => {
  try {
    const newColor = new Color(req.body);
    if (!newColor) {
      return res.status(401).json({ message: "Party Data not Found" });
    }
    const saveColor = await newColor.save();
    return res.status(201).json(saveColor);
  } catch (error) {
    return res.status(500).json({ message: "Internal Error" });
  }
};

const getAllColor = async (req, res) => {
  try {
    const getColor = await Color.find({});
    return res.status(201).json(getColor);
  } catch (error) {
    return res.status(500).json({ message: "Internal Error" });
  }
};
module.exports = { createColor, getAllColor };
