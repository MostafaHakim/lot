require("dotenv").config();
const { default: mongoose } = require("mongoose");
const app = require("./app");
const MONGODB_URI = process.env.MONGODB_URI;
const PORT = process.env.PORT;

mongoose.connect(MONGODB_URI).then(() => {
  console.log("dbconnect");
});

app.listen(PORT, () => {
  console.log(`server is running at the port of ${PORT}`);
});
