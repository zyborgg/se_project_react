import WeatherCard from "../WeatherCard/WeatherCard";
import ItemCard from "../ItemCard/ItemCard";
import "./Main.css";
import "../../vendor/fonts.css";
import { useContext, useEffect, useState } from "react";
import CurrentTemperatureUnitContext from "../../contexts/CurrentTemperatureUnitContext";
import { showcaseOwnerId } from "../../utils/constants";

function Main({
  clothingItems,
  itemsStatus = "ready",
  weatherData,
  handleCardClick,
  onCardLike,
  isLoggedIn,
}) {
  const { currentTemperatureUnit } = useContext(CurrentTemperatureUnitContext);

  // A normal load finishes quickly. If it's still loading after a few
  // seconds, the free-tier server is probably waking up, so say so.
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  useEffect(() => {
    if (itemsStatus !== "loading") return undefined;
    const timer = setTimeout(() => setIsSlowLoad(true), 3000);
    return () => clearTimeout(timer);
  }, [itemsStatus]);

  // Logged-out visitors see the site owner's wardrobe as a showcase.
  const visibleItems =
    isLoggedIn || !showcaseOwnerId
      ? clothingItems
      : clothingItems.filter((item) => item.owner === showcaseOwnerId);

  return (
    <main>
      <WeatherCard weatherData={weatherData} />
      <section className="cards">
        <p className="cards__text">
          Today is {weatherData.temp[currentTemperatureUnit]} °/ You May want to
          wear:
        </p>
        {!isLoggedIn && (
          <p className="cards__note">
            Showing a sample wardrobe. Sign up to build your own.
          </p>
        )}
        {itemsStatus === "loading" && (
          <p className="cards__status" role="status">
            {isSlowLoad
              ? "Waking up the server… It runs on free hosting that sleeps when idle, so the first load can take up to a minute."
              : "Loading the wardrobe…"}
          </p>
        )}
        {itemsStatus === "error" && (
          <p className="cards__status" role="alert">
            Couldn't load the wardrobe. Please refresh the page to try again.
          </p>
        )}
        <ul className="cards__list">
          {visibleItems
            .filter((item) => {
              return item.weather === weatherData.type;
            })
            .map((item) => {
              return (
                <ItemCard
                  key={item._id}
                  item={item}
                  onCardClick={handleCardClick}
                  onCardLike={onCardLike}
                  isLoggedIn={isLoggedIn}
                />
              );
            })}
        </ul>
      </section>
    </main>
  );
}

export default Main;
