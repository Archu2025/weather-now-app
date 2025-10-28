import React, { useState } from "react";
import "./style.css";

interface WeatherData {
  name: string;
  country: string;
  temp: number;
  wind: number;
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState("");

  const getWeather = async () => {
    setError("");
    setWeather(null);
    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found. Try another one.");
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        name,
        country,
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
      });
    } catch (err) {
      setError("Error fetching data. Try again later.");
    }
  };

  return (
    <div className="min-h-screen bg-blue-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4 text-blue-600">🌤 Weather Now</h1>

        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border p-2 rounded-lg w-full mb-4"
        />
        <button
          onClick={getWeather}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Get Weather
        </button>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        {weather && (
          <div className="mt-6 text-lg">
            <p className="font-semibold">
              {weather.name}, {weather.country}
            </p>
            <p>🌡 Temperature: {weather.temp} °C</p>
            <p>💨 Wind Speed: {weather.wind} km/h</p>
          </div>
        )}
      </div>
      <p className="mt-6 text-gray-600 text-sm">
        Built using Open-Meteo API and React ⚛️
      </p>
    </div>
  );
}
