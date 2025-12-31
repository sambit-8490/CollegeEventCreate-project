const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connection } = require("./db");
const { userRouter } = require("./routes/user.route");
const { eventRouter } = require("./routes/event.route");

const port = process.env.PORT || 5000;

const app = express();

app.use(express.json());
app.use(cors());

app.use("/user", userRouter);
app.use("/event", eventRouter);

app.get("/", (req, res) => {
  res.send("Hi my name is khan.");
});

app.listen(port, async () => {
  try {
    await connection;
    console.log("Connected to the DB");
    console.log(`Server is running on port ${port}`);
  } catch (error) {
    console.error("DB connection failed:", error);
  }
});
