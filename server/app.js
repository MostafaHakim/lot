const express = require("express");
const app = express();
const cors = require("cors");

const lotRouter = require("./router/lot.route");
const partyRouter = require("./router/party.route");
const colorRouter = require("./router/color.route");
const masterRouter = require("./router/master.route");
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Welcome");
});

app.use("/lot", lotRouter);
app.use("/party", partyRouter);
app.use("/master", masterRouter);
app.use("/color", colorRouter);
module.exports = app;
