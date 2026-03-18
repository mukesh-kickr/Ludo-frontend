import { useState, useEffect } from "react";
import { io } from "socket.io-client"; // 1. Import socket.io-client
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LudoGame from "./components/GamePage";
import { PeerProvider } from "./context/WebRTCContext";
const API = import.meta.env.VITE_API_BASE;
import { connectSocket } from "./api/socket.js";
export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [userId, setUserId] = useState(localStorage.getItem("userId"));
  const [socket, setSocket] = useState(null); // 2. State to hold the socket
  console.log("User ID:", userId);

  const path = window.location.pathname;

  const handleAuth = (token, userId) => {
    // 3. Update state (this triggers the re-render and the useEffect below)
    setToken(token);
    setUserId(userId);
    // REMOVED: window.location.href = "/" (Do not reload page, let React handle it)
  };
const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  setToken(null);
  setUserId(null);
  if (socket) socket.disconnect();
};

  useEffect(() => {
    if (token) {
      const newSocket = connectSocket(token);
      newSocket.on("connect", () => {
        console.log("Socket connected successfully:", newSocket.id);
      });

      newSocket.on("error", (err) => {
        console.error("Socket connection failed:", err.message);
        if (err.message.includes("Authentication")) {
          alert("Session expired. Please login again.");
          handleLogout();
        }
      });

      setSocket(newSocket);
      return () => {
        newSocket.disconnect();
      };
    }
  }, [token]); 
  
  if (!token) {
    return path === "/signup" ? (
      <Signup onAuth={handleAuth} />
    ) : (
      <Login onAuth={handleAuth} />
    );
  }
  return socket ? (
    <PeerProvider socket={socket}>
      <LudoGame socket={socket} userId={userId} />
    </PeerProvider>
  ) : (
    <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
      Connecting to server...
    </div>
  );
}
