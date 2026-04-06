const express = require("express");
const router = express.Router();
const { getAQI } = require("../controllers/aqiController");
const { getWeather } = require("../controllers/weatherController");
const { getHistory } = require("../controllers/historyController");

router.get("/aqi", getAQI);
router.get("/weather", getWeather);
router.get("/history", getHistory);

module.exports = router;