import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

export const fetchAQI = (city) => axios.get(`${BASE_URL}/aqi?city=${city}`);
export const fetchWeather = (city) => axios.get(`${BASE_URL}/weather?city=${city}`);
export const fetchHistory = () => axios.get(`${BASE_URL}/history`);