import axios from "axios";
import { getAuth } from "firebase/auth";

export function axiosConfig() {
  axios.interceptors.request.use(async (config) => {
    if (!getAuth().currentUser || !getAuth().currentUser.getIdToken) {
      return config;
    }

    const token = await getAuth().currentUser.getIdToken(true);
    return Object.assign(config, {
      headers: {
        ...config.headers,
        token,
      },
    });
  });
  axios.defaults.baseURL = process.env.API_URL;
}

export function createRecord(record) {
  return axios.post("/records", record);
}

export function reportRecord(filter) {
  return axios.get("/records/report/docx", { params: filter });
}
