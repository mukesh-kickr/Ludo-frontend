import axios from "axios";

const API = import.meta.env.VITE_API_BASE;

export const signup = async ({ username, email, password }) => {
  const res = await axios.post(`${API}/api/auth/register`, {
    username,
    email,
    password,
  });
  return res.data;
};

export const login = async ({ email, password }) => {
  const res = await axios.post(`${API}/api/auth/login`, {
    email,
    password,
  });

  console.log(res.data);
  
  return res.data;
};
