import { Routes, Route, useNavigate } from "react-router-dom";
import Profile from "../Profile/Profile";
import { useEffect, useState } from "react";
import "./App.css";
import { apiKey } from "../../utils/constants";
import { getUserCoordinates } from "../../utils/location";
import Header from "../Header/Header";
import Main from "../Main/Main";
import Footer from "../Footer/Footer";
import ItemModal from "../ItemModal/ItemModal";
import { getWeather, filterWeatherData } from "../../utils/weatherApi";
import CurrentTemperatureUnitContext from "../../contexts/CurrentTemperatureUnitContext";
import CurrentUserContext from "../../contexts/CurrentUserContext";
import AddItemModal from "../AddItemModal/AddItemModal";
import {
  addItem,
  getItems,
  removeItem,
  addCardLike,
  removeCardLike,
} from "../../utils/api";
import { DeleteConfirmationModal } from "../DeleteConfirmationModal/DeleteConfirmationModal";
import LoginModal from "../LoginModal/LoginModal";
import { signin } from "../../utils/auth";
import EditProfileModal from "../EditProfileModal/EditProfileModal";
import { updateUser, register, checkToken } from "../../utils/auth";
import RegisterModal from "../RegisterModal/RegisterModal";
import ProtectedRoute from "../ProtectedRoute";

function App() {
  const navigate = useNavigate();
  const [weatherData, setWeatherData] = useState({
    type: "",
    temp: { F: 999, C: 999 },
    city: "",
    condition: "",
    isDay: false,
  });

  const [activeModal, setActiveModal] = useState("");
  const [selectedCard, setSelectedCard] = useState({
    _id: "",
    name: "",
    weather: "",
    imageUrl: "",
  });

  const [clothingItems, setClothingItems] = useState([]);
  // "loading" | "ready" | "error". The API can take 30-50s to wake up on
  // Render's free tier, so Main shows a message while items are loading.
  const [itemsStatus, setItemsStatus] = useState("loading");
  const [currentTemperatureUnit, setCurrentTemperatureUnit] = useState("F");
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleToggleSwitchChange = () => {
    setCurrentTemperatureUnit(currentTemperatureUnit === "F" ? "C" : "F");
  };

  const handleAddClick = () => {
    if (isLoggedIn) {
      setActiveModal("add-garment");
    } else {
      setActiveModal("login");
    }
  };

  const closeActiveModal = () => {
    setActiveModal("");
  };

  const handleCardClick = (card) => {
    setActiveModal("preview");
    setSelectedCard(card);
  };

  const onAddItem = async (inputValues, handleReset) => {
    try {
      const token = localStorage.getItem("jwt");

      const newCardData = {
        name: inputValues.name.trim(),
        imageUrl: inputValues.imageUrl.trim(),
        weather: inputValues.weather,
      };

      const res = await addItem(newCardData, token);

      setClothingItems((prev) => [res.data, ...prev]);

      closeActiveModal();
      handleReset();
    } catch (err) {
      const message = await err.text?.();
      console.error("Add item error:", message || err);
    }
  };

  const openConfirmationModal = (item) => {
    setActiveModal("delete__modal");
    setSelectedCard(item);
  };

  const handleCardDelete = (selectedCard) => {
    const token = localStorage.getItem("jwt");
    removeItem(selectedCard._id, token)
      .then(() => {
        setClothingItems((prev) =>
          prev.filter((item) => item._id !== selectedCard._id),
        );
        closeActiveModal();
      })
      .catch(console.error);
  };

  const handleRegistration = (user) => {
    const { name, avatar, email, password } = user;
    register(user)
      .then((res) => {
        closeActiveModal();
        handleLogin({ email, password });
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const handleLogin = (user) => {
    const { email, password } = user;
    signin({ email, password })
      .then((res) => {
        localStorage.setItem("jwt", res.token);
        return checkToken(res.token);
      })
      .then((user) => {
        setCurrentUser(user.data);
        setIsLoggedIn(true);
        closeActiveModal();
        navigate("/");
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const handleToggle = () => {
    setActiveModal((prev) => (prev === "login" ? "register" : "login"));
  };

  const openLoginModal = () => {
    setActiveModal("login");
  };

  const openRegisterModal = () => {
    setActiveModal("register");
  };

  const handleUpdateUser = (data) => {
    updateUser(data)
      .then((updatedUser) => {
        setCurrentUser(updatedUser.data);
        closeActiveModal();
      })
      .catch((err) => console.error(err));
  };

  const handleCardLike = ({ _id, likes }) => {
    if (!currentUser) return;
    const token = localStorage.getItem("jwt");

    const isLiked = likes.some((likeId) => likeId === currentUser?._id);

    const apiCall = isLiked
      ? removeCardLike(_id, token)
      : addCardLike(_id, token);

    apiCall
      .then((updatedCard) => {
        setClothingItems((cards) =>
          cards.map((item) =>
            item._id === _id
              ? isLiked
                ? updatedCard.data
                : updatedCard
              : item,
          ),
        );
      })
      .catch(console.error);
  };

  const handleSignOut = () => {
    localStorage.removeItem("jwt");
    setCurrentUser(null);
    setIsLoggedIn(false);
    navigate("/");
  };

  useEffect(() => {
    getUserCoordinates()
      .then((coords) => getWeather(coords, apiKey))
      .then((data) => {
        const filteredData = filterWeatherData(data);
        setWeatherData(filteredData);
      })
      .catch(console.error);

    getItems()
      .then(({ data }) => {
        setClothingItems(data);
        setItemsStatus("ready");
      })
      .catch((err) => {
        console.error(err);
        setItemsStatus("error");
      });
  }, []);

  useEffect(() => {
    const handleEscClose = (e) => {
      if (e.key === "Escape") {
        closeActiveModal();
      }
    };

    document.addEventListener("keydown", handleEscClose);

    return () => {
      document.removeEventListener("keydown", handleEscClose);
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) return;

    checkToken(token)
      .then((user) => {
        setCurrentUser(user.data);
        setIsLoggedIn(true);
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

  return (
    <CurrentUserContext.Provider value={currentUser}>
      <CurrentTemperatureUnitContext.Provider
        value={{ currentTemperatureUnit, handleToggleSwitchChange }}
      >
        <div className="app">
          <div className="app__content">
            <Header
              handleAddClick={handleAddClick}
              weatherData={weatherData}
              isLoggedIn={isLoggedIn}
              handleLogin={() => setActiveModal("login")}
              onClick={setActiveModal}
            />
            <Routes>
              <Route
                path="/"
                element={
                  <Main
                    clothingItems={clothingItems}
                    itemsStatus={itemsStatus}
                    weatherData={weatherData}
                    handleCardClick={handleCardClick}
                    onCardLike={handleCardLike}
                    isLoggedIn={isLoggedIn}
                  />
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute isLoggedIn={isLoggedIn}>
                    <Profile
                      handleCardClick={handleCardClick}
                      clothingItems={clothingItems}
                      onAddClick={handleAddClick}
                      setActiveModal={setActiveModal}
                      onCardLike={handleCardLike}
                      isLoggedIn={isLoggedIn}
                      handleSignOut={handleSignOut}
                    />
                  </ProtectedRoute>
                }
              />
            </Routes>
            <Footer />
          </div>
          <RegisterModal
            isOpen={activeModal === "register"}
            onClose={closeActiveModal}
            onSubmit={handleRegistration}
            handleToggle={handleToggle}
          />
          <LoginModal
            isOpen={activeModal === "login"}
            onClose={closeActiveModal}
            onSubmit={handleLogin}
            handleToggle={handleToggle}
          />
          <AddItemModal
            isOpen={activeModal === "add-garment"}
            title="New Garment"
            buttonText="Add Garment"
            name="add-garment"
            onClose={closeActiveModal}
            onAddItem={onAddItem}
          />
          <EditProfileModal
            isOpen={activeModal === "edit-profile"}
            onClose={closeActiveModal}
            onSubmit={handleUpdateUser}
          />
          <ItemModal
            isOpen={activeModal === "preview"}
            card={selectedCard}
            onClose={closeActiveModal}
            onDelete={handleCardDelete}
            openConfirmationModal={openConfirmationModal}
          />
          <DeleteConfirmationModal
            isOpen={activeModal === "delete__modal"}
            onDelete={() => handleCardDelete(selectedCard)}
            onClose={closeActiveModal}
          />
        </div>
      </CurrentTemperatureUnitContext.Provider>
    </CurrentUserContext.Provider>
  );
}

export default App;
