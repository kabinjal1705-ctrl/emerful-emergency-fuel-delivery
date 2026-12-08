import axios from "axios";
const api = axios.create({ baseURL: "http://localhost:5000/api" });
// attach the JWT token to every request
api.interceptors.request.use((c) => {
  const t = localStorage.getItem("token");
  if (t) c.headers.Authorization = "Bearer " + t;
  return c;
});
export default api;
