import axios from "axios";

const cartApi = axios.create({
    baseURL: "http://192.168.1.64:9000/api/v1/cart",
    headers:{
        "Content-Type": "application/json",
    },
});

cartApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


export default cartApi