import axios from "axios";

const orderApi = axios.create({
    baseURL: "http://192.168.1.64:9000/api/v1/order",
    headers:{
        "Content-Type": "application/json",
    },
});

orderApi.interceptors.request.use(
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


export default orderApi