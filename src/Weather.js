import React, { useEffect, useState } from "react";
import WeatherInfo from "./WeatherInfo";
import WeatherForecast from "./WeatherForecast";
import axios from "axios";

import "./Weather.css";

export default function Weather(props) {
  let [city, setCity] = useState(() => {
    return localStorage.getItem("savedCity") || props.defaultCity || "New York";
  });

  let [keyword, setKeyword] = useState("");
  let [weatherData, setWeatherData] = useState({ ready: false });

  function handleResponse(response) {
    if (!response.data || !response.data.condition) {
      console.error("API structure unexpected:", response.data);
      alert("City data unavailable. Resetting to default.");
      localStorage.setItem("savedCity", props.defaultCity);
      return;
    }

    // Success - save to storage
    localStorage.setItem("savedCity", response.data.city);

    setWeatherData({
      ready: true,
      city: response.data.city,
      coordinates: response.data.coordinates,
      date: new Date(response.data.time * 1000),
      description: response.data.condition.description,
      humidity: response.data.temperature.humidity,
      temperature: response.data.temperature.current,
      wind: response.data.wind.speed,
      icon: response.data.condition.icon,
    });
  }

  function search(targetCity) {
    if (!targetCity || targetCity.trim() === "") return;
    /* city */
    let apiKey = "3f3b4696cb6569teb708ec8264d1ad5o";
    let units = "metric";
    let apiUrl = `https://api.shecodes.io/weather/v1/current?query=${targetCity}&key=${apiKey}&units=${units}`;

    axios
      .get(apiUrl)
      .then(handleResponse)
      .catch((err) => {
        console.error("Error fetching weather data:", err);
        alert("Could not find that city. Please try again!");
      });
  }

  // Run the initial search exactly once when the component mounts
  useEffect(() => {
    search(city);
  }, []); // Empty array: Only run when the app first opens

  function handleSubmit(event) {
    event.preventDefault();

    if (keyword.trim() === "") return; // Don't search if the input is empty

    search(keyword);
    setCity(keyword);
    setKeyword("");
  }

  function handleCityChange(event) {
    setKeyword(event.target.value);
  }

  if (!weatherData.ready) {
    return <div className="loading-screen">Loading weather details...</div>;
  }

  <input
    type="text"
    placeholder="Enter a city..."
    className="form-control"
    autoFocus="on"
    value={keyword}
    onChange={handleCityChange}
  />;

  return (
    <div className="Weather">
      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-9">
            <input
              type="text"
              placeholder="Enter a city..."
              className="form-control"
              autoFocus="on"
              onChange={handleCityChange}
            ></input>
          </div>
          <div className="col-3">
            <input
              type="submit"
              value="Search"
              className="btn-color w-100"
            ></input>
          </div>
        </div>
      </form>
      <WeatherInfo data={weatherData} />
      <hr />
      <WeatherForecast coordinates={weatherData.coordinates} />
    </div>
  );
}
