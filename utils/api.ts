// utils/api.ts
const API_KEY = "c68cc9d15c92bc88862f6d2234bd8d5d"; // ganti pake API key OpenWeather
const BASE_URL = "https://api.openweathermap.org/data/2.5";

export const getWeatherByCoords = async (lat: number, lon: number) => {
  const res = await fetch(
    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}&lang=id`
  );
  return res.json();
};

export const getWeatherByCity = async (city: string) => {
  const res = await fetch(
    `${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}&lang=id`
  );
  return res.json();
};

// 🔥 prakiraan 5 hari
export const getForecastByCity = async (city: string) => {
  const res = await fetch(
    `${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}&lang=id`
  );
  return res.json();
};

export const getForecastByCoords = async (lat: number, lon: number) => {
  const res = await fetch(
    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}&lang=id`
  );
  return res.json();
};
