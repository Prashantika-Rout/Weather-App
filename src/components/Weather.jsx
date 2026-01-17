import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Weather.css";

const defaultCities = ["New York", "London", "Tokyo", "Sydney", "Mumbai", "Paris", "Dubai"];

const Weather = () => {
  const [city, setCity] = useState("");
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [defaultWeather, setDefaultWeather] = useState([]);

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  // 🔹 Load default cities weather
  useEffect(() => {
    const fetchDefaults = async () => {
      const results = await Promise.all(
        defaultCities.map(async (c) => {
          const res = await fetch(
            `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${c}`
          );
          return res.json();
        })
      );
      setDefaultWeather(results);
    };

    fetchDefaults();
  }, []);

  // 🔹 Search weather
  const getWeather = async () => {
    if (!city) return;

    try {
      const res = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=5`
      );
      const data = await res.json();

      if (data.error) {
        setError(data.error.message);
        setCurrent(null);
        setForecast([]);
        return;
      }

      setCurrent(data.current);
      setForecast(data.forecast.forecastday);
      setError("");
    } catch {
      setError("Something went wrong");
    }
  };

  return (
    <div className="weather-app min-vh-100 py-5 px-3">
      <h1 className="title text-center mb-4">🌦 Weather App</h1>

      {/* Search */}
      <div className="search-box mx-auto mb-5">
        <input
          type="text"
          placeholder="Search city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={getWeather}>Search</button>
      </div>

      {error && <p className="text-danger text-center">{error}</p>}

      {/* 🔹 DEFAULT CITIES */}
      {!current && (
        <div className="container">
          <h4 className="text-center mb-4 text-muted">
            Popular Cities Weather
          </h4>
          <div className="row g-4 justify-content-center">
            {defaultWeather.map((item, i) => (
              <div key={i} className="col-6 col-md-3 col-lg-2">
                <div className="card default-card text-center p-3 shadow-sm">
                  <h5>{item.location?.name}</h5>
                  <img src={item.current?.condition.icon} alt="icon" />
                  <h4>{item.current?.temp_c}°C</h4>
                  <p className="small">{item.current?.condition.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🔹 SEARCH RESULT */}
      {current && (
        <>
          <div className="current-box mx-auto text-center shadow-lg p-4 mb-5">
            <h2>{city}</h2>
            <img src={current.condition.icon} alt="icon" />
            <h1>{current.temp_c}°C</h1>
            <p>{current.condition.text}</p>
          </div>

          <div className="container">
            <div className="row g-3 justify-content-center">
              {forecast.map((day, i) => (
                <div key={i} className="col-6 col-md-2">
                  <div className="card forecast-card p-3 text-center">
                    <p className="fw-bold">
                      {new Date(day.date).toLocaleDateString("en-US", {
                        weekday: "short",
                      })}
                    </p>
                    <img src={day.day.condition.icon} alt="icon" />
                    <p>{day.day.avgtemp_c}°C</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;
