import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Runs before every request: adds the token if the user is logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Runs after every response: a 401 with a stored token means the session is over.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("cart");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) => {
  return error.response?.data?.message || "Serveur inaccessible";
};

export default api;
