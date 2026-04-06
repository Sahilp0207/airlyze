const { fetchAQI } = require("../services/aqiService");
const { fetchWeather } = require("../services/weatherService");
const supabase = require("../config/db");

const getAQI = async (req, res) => {
  const city = req.query.city || "Mumbai";
  try {
    const aqiData = await fetchAQI(city);
    let temperature = null, humidity = null;
    try {
      const weather = await fetchWeather(city);
      temperature = weather.current.temperature;
      humidity = weather.current.humidity;
    } catch (_) {}

    await supabase.from("air_data").insert([{
      city: aqiData.city,
      aqi: aqiData.aqi,
      pm2_5: aqiData.pm2_5,
      pm10: aqiData.pm10,
      no2: aqiData.no2,
      o3: aqiData.o3,
      co: aqiData.co,
      so2: aqiData.so2,
      temperature,
      humidity,
    }]);

    res.json({ success: true, data: aqiData });
  } catch (error) {
    console.error("AQI Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAQI };