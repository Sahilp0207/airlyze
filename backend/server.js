require("dotenv").config();
const express = require("express");
const cors = require("cors");
const apiRoutes = require("./routes/index");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    "http://localhost:5173",
    /\.vercel\.app$/
  ],
  methods: ["GET", "POST"],
  credentials: true
}));
app.use(express.json());
app.use("/api", apiRoutes);

app.get("/", (req, res) => {
  res.json({ message: "🌿 Airlyze API is running" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});