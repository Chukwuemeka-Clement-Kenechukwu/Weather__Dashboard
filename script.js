const degreeChange = document.getElementById("units");
const searchInput = document.getElementById("search");
const searchBtn = document.querySelector(".hero__button");
const currentCity = document.querySelector(".current__city");
const currentTemp = document.querySelector(".current__temp span");
const humidity = document.getElementById("humidity");
const feelsLike = document.getElementById("feelsLike");
const wind = document.getElementById("wind");
const currentDate = document.querySelector(".current__date");
const precipitation = document.getElementById("precipitation");
const recentCities = document.querySelector(".recent__cities");
const apiKey = "43f4ce83c66bafd975c833983259a30b";

let degree = "metric";

let currentSearchCity = "Awka";

let search = JSON.parse(localStorage.getItem("store")) || [];

degreeChange.addEventListener("change", (event) => {
  degree = event.target.value;

  //   const city = searchInput.value || "Awka";
  getWeatherData(currentSearchCity);
  forecastData(currentSearchCity);
});

const getWeatherData = (city) => {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${degree}`;

  fetch(apiUrl)
    .then((response) => response.json())
    .then((data) => {
      console.log(data);
      currentCity.textContent = `${data.name}, ${data.sys.country}`;
      currentTemp.textContent = data.main.temp.toFixed();
      feelsLike.textContent = `${data.main.feels_like.toFixed()}°`;
      humidity.textContent = `${data.main.humidity}%`;

      // CONVERTING WIND FROM M/S TO KM/H

      if (degree === "metric") {
        wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
      } else {
        wind.textContent = `${Math.round(data.wind.speed)} mph`;
      }

      //   DATE FORMATTING
      const date = new Date(data.dt * 1000);
      const formatDate = date.toLocaleDateString("en-us", {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      currentDate.textContent = formatDate;

      precipitation.textContent = 0;
    })
    .catch((err) => {
      console.error("weather error", err);
    });
};

// GET FORECAST
const forecastData = (city) => {
  const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${degree}`;

  fetch(apiUrl)
    .then((response) => response.json())
    .then((data) => {
      console.log(data);

      //   FILTER TIME
      const forcastTimes = data.list.filter((forecastTime) =>
        forecastTime.dt_txt.includes("12:00:00"),
      );

      //   GET MY DAILY CONTAINER

      const dailyForcastDiv = document.querySelector(".daily__forecast");

      dailyForcastDiv.innerHTML = "";

      //   LOOP THROUGH EACH FORECAST DATA
      forcastTimes.forEach((day) => {
        // CREATING CARD
        const forecastCard = document.createElement("div");

        // ADDING CLASSES
        forecastCard.classList.add("daily__day", "card");

        // GET WEATHER ICON
        const weatherIcon = day.weather[0].icon;

        //  CONVERTING DATE
        const date = new Date(day.dt_txt);
        const dayName = date.toLocaleDateString("en-US", {
          weekday: "short",
        });

        // INSERTING HTML INSIDE CARD
        forecastCard.innerHTML = `
        <p class = "daily__day-title">
        ${dayName}
        </p>
        
        <img src="https://openweathermap.org/img/wn/${weatherIcon}.png" class="daily__day-image" alt="weather icon" />
        
        <div class="daily__day-temps">
        <p class="daily__day-high">
            ${Math.round(day.main.temp)}°
        </p>
        <p class="daily__day-low">
            ${Math.round(day.main.temp_min)}°
        </p>
        </div>
        `;
        dailyForcastDiv.appendChild(forecastCard);
      });

      console.log(forcastTimes);
    });
};
getWeatherData("Awka");
forecastData("Awka");

const renderRecentSearches = () => {
  recentCities.innerHTML = "";

  search.forEach((city) => {
    const button = document.createElement("button");

    button.textContent = city;

    button.classList.add("recent__btn");

    // CLICK RECENT SEARCH
    button.addEventListener("click", () => {
      getWeatherData(city);
      forecastData(city);
    });
    recentCities.appendChild(button);
  });
};

searchBtn.addEventListener("click", () => {
  const city = searchInput.value.trim();

  if (!city) return;

  if (!search.includes(city)) {
    search.unshift(city);

    // LIMIT TO 5 SEARCH
    search = search.slice(0, 5);

    localStorage.setItem("store", JSON.stringify(search));

    renderRecentSearches();
  }
  currentSearchCity = city;
  getWeatherData(city);
  forecastData(city);
});

// ENETER KEY
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

renderRecentSearches();
