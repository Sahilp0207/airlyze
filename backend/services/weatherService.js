const axios = require("axios");
const { getCoordinates } = require("./aqiService");

const fetchWeather = async (city) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const { lat, lon, name } = await getCoordinates(city);
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
  const res = await axios.get(url);
  const list = res.data.list;
  const current = list[0];
  const forecast = list.slice(0, 8).map((entry) => ({
    time: entry.dt_txt,
    temperature: Math.round(entry.main.temp),
    feelsLike: Math.round(entry.main.feels_like),
    description: entry.weather[0].description,
    icon: entry.weather[0].icon,
    humidity: entry.main.humidity,
    windSpeed: entry.wind.speed,
  }));
  return {
    city: name,
    current: {
      temperature: Math.round(current.main.temp),
      feelsLike: Math.round(current.main.feels_like),
      humidity: current.main.humidity,
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      windSpeed: current.wind.speed,
      pressure: current.main.pressure,
    },
    forecast,
  };
};

module.exports = { fetchWeather };