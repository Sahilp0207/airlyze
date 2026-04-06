const { fetchWeather } = require("../services/weatherService");

const getWeather = async (req, res) => {
  const city = req.query.city || "Mumbai";
  try {
    const data = await fetchWeather(city);
    res.json({ success: true, data });
  } catch (error) {
    console.error("Weather Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getWeather };