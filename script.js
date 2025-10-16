const apiKey = "cd08318dc2de0243891cb14026f8e872"; 


const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherInfo = document.getElementById("weatherInfo");
const forecastInfo = document.getElementById("forecastInfo");
const dateTime = document.getElementById("dateTime");


function showDateTime() {
  const now = new Date();
  dateTime.textContent = now.toLocaleString();
}
setInterval(showDateTime, 1000);


searchBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (!city) {
    alert("Please enter a city name (e.g. Ahmedabad, Vadodara)");
    return;
  }
  await getWeather(city);
});


async function getWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== 200) {
      alert("City not found! Try again (e.g. Ahmedabad, Surat).");
      weatherInfo.innerHTML = "";
      forecastInfo.innerHTML = "";
      return;
    }

    const { name } = data;
    const { temp, humidity } = data.main;
    const { description, icon } = data.weather[0];
    const { speed } = data.wind;

    weatherInfo.innerHTML = `
      <h2>${name}</h2>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
      <p><strong>${description.toUpperCase()}</strong></p>
      <p>🌡️ Temperature: ${temp}°C</p>
      <p>💧 Humidity: ${humidity}%</p>
      <p>💨 Wind Speed: ${speed} m/s</p>
    `;

    await getForecast(city);
  } catch (error) {
    console.error("Error fetching weather:", error);
    alert("Error fetching weather data. Please try again.");
  }
}


async function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city},IN&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Invalid API key or permissions.");
    const forecastData = await response.json();

   
    const dailyData = {};
    forecastData.list.forEach(item => {
      const date = item.dt_txt.split(" ")[0];
      if (!dailyData[date]) dailyData[date] = [];
      dailyData[date].push(item);
    });

    const forecastDays = Object.keys(dailyData).slice(0, 5);
    let forecastHTML = "<h3>5-Day Forecast</h3><div class='forecast-cards'>";

    forecastDays.forEach(date => {
      const dayData = dailyData[date];
      const avgTemp =
        dayData.reduce((sum, i) => sum + i.main.temp, 0) / dayData.length;
      const desc = dayData[0].weather[0].description;
      const icon = dayData[0].weather[0].icon;
      const dayName = new Date(date).toLocaleDateString("en-IN", {
        weekday: "short",
      });

      forecastHTML += `
        <div class="forecast-card">
          <p><strong>${dayName}</strong></p>
          <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${desc}">
          <p>${avgTemp.toFixed(1)}°C</p>
          <small>${desc}</small>
        </div>
      `;
    });

    forecastHTML += "</div>";
    forecastInfo.innerHTML = forecastHTML;
  } catch (error) {
    console.error("Error fetching forecast:", error);
    forecastInfo.innerHTML = `<p>Could not load forecast data.</p>`;
  }
}