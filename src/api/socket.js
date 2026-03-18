import { io } from "socket.io-client";

const API = import.meta.env.VITE_API_BASE;

let socket = null;
export const connectSocket = (token) => {
  if (!socket) {
    socket = io(API, {
      auth: { token },
      transports: ["websocket"],
      secure: true,
    });
  }
  return socket;
};

export const getSocket = () => socket;
