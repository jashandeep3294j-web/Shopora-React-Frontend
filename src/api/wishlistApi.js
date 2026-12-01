import axios from "axios";

const wishlistApi = axios.create({
  baseURL: "http://192.168.1.64:9000/api/v1/wishlist",
  headers: {
    "Content-Type": "application/json",
  },
});

wishlistApi.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default wishlistApi;