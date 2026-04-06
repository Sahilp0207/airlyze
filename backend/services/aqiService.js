const axios = require("axios");

const getCoordinates = async (city) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const url = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
  const res = await axios.get(url);
  if (!res.data || res.data.length === 0) throw new Error(`City "${city}" not found`);
  const { lat, lon, name } = res.data[0];
  return { lat, lon, name };
};

const fetchAQI = async (city) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const { lat, lon, name } = await getCoordinates(city);
  const url = `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
  const res = await axios.get(url);
  const data = res.data.list[0];
  const aqi = data.main.aqi;
  const components = data.components;
  const aqiLabels = { 1: "Good", 2: "Fair", 3: "Moderate", 4: "Poor", 5: "Very Poor" };
  return {
    city: name,
    aqi,
    aqiLabel: aqiLabels[aqi] || "Unknown",
    pm2_5: components.pm2_5,
    pm10: components.pm10,
    no2: components.no2,
    o3: components.o3,
    co: components.co,
    so2: components.so2,
  };
};

module.exports = { fetchAQI, getCoordinates };