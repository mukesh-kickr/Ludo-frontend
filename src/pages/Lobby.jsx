import React, { useState, useEffect } from "react";
import {
  Users,
  Play,
  ArrowLeft,
  Loader2,
  Coins,
  Crown,
  Share2,
  LogOut,
  Copy,
  CheckCircle2,
  UserPlus,
  Info, 
  Sword, 
  Flag, 
} from "lucide-react";

export default function Lobby({
  socket,
  gameState,
  onFindMatch,
  onCancelMatch,
  onCreateRoom,
  onJoinRoom,
}) {
  const [view, setView] = useState("home");
  const [bet, setBet] = useState(50);
  const [players, setPlayers] = useState(2);
  const [mode, setMode] = useState("classic");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [createdRoomData, setCreatedRoomData] = useState(null);
  const [connectedPlayers, setConnectedPlayers] = useState(0);

  useEffect(() => {
    if (!socket) return;

    const handleRoomCreated = (data) => {
      setCreatedRoomData(data);
      setView("created");
    };

    const handlePlayerJoined = ({ totalPlayers, maxPlayers }) => {
      setConnectedPlayers(totalPlayers);
      if (maxPlayers) {
        setCreatedRoomData((prev) => ({
          ...prev,
          maxPlayers: maxPlayers,
        }));
      }
    };

    socket.on("roomCreated", handleRoomCreated);
    socket.on("playerJoined", handlePlayerJoined);

    return () => {
      socket.off("roomCreated", handleRoomCreated);
      socket.off("playerJoined", handlePlayerJoined);
    };
  }, [socket]);
  useEffect(() => {
    if (view === "host_setup") {
      setBet(0);
    } else if (view === "setup") {
      setBet(50);
    }
  }, [view]);



  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert(`Copied Room Code: ${text}`);
  };

  const handleEnterRoom = () => {
    if (!createdRoomData) return;
    onJoinRoom(createdRoomData.roomCode);
    setConnectedPlayers(1);
    setView("waiting_room");
  };

  const handleGuestJoin = () => {
    if (!roomCodeInput) return;
    onJoinRoom(roomCodeInput);
    setCreatedRoomData({ roomCode: roomCodeInput, maxPlayers: "?" });
    setView("waiting_room");
  };

  const ModeDescription = ({ selectedMode }) => (
    <div
      className={`mt-3 p-3 rounded-lg border text-xs leading-relaxed transition-colors ${
        selectedMode === "royal"
          ? "bg-purple-900/30 border-purple-500/30 text-purple-200"
          : "bg-blue-900/30 border-blue-500/30 text-blue-200"
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        <Info size={14} className="mt-0.5 shrink-0" />
        <span className="font-bold uppercase tracking-wider">
          {selectedMode === "royal" ? "Royal Rules" : "Classic Rules"}
        </span>
      </div>

      {selectedMode === "royal" ? (
        <ul className="space-y-1.5 pl-1">
          <li className="flex items-center gap-2">
            <Flag size={12} className="text-yellow-400" />
            <span>
              <strong>Quick Win:</strong> First to get <strong>2 Tokens</strong>{" "}
              home wins.
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Play size={12} className="text-green-400" />
            <span>
              <strong>Fast Start:</strong> Start with{" "}
              <strong>1 Token Open</strong> (at pos 0).
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Sword size={12} className="text-red-400" />
            <span>
              <strong>Kill Bonus:</strong> Killing an enemy moves you{" "}
              <strong>+5 steps</strong> instantly.
            </span>
          </li>
        </ul>
      ) : (
        <ul className="space-y-1.5 pl-1">
          <li className="flex items-center gap-2">
            <Flag size={12} className="text-yellow-400" />
            <span>
              <strong>Objective:</strong> Get all <strong>4 Tokens</strong> home
              to win.
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Play size={12} className="text-blue-400" />
            <span>
              <strong>Start:</strong> Roll a <strong>6</strong> to open a token.
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 size={12} className="text-slate-400" />
            <span>
              <strong>Standard:</strong> Normal Ludo King rules apply.
            </span>
          </li>
        </ul>
      )}
    </div>
  );

  if (gameState === "searching") {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white animate-in fade-in relative w-full max-w-md mx-auto">
        <div className="relative mb-6">
          <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Users className="w-6 h-6 text-slate-400" />
          </div>
        </div>
        <h2 className="text-2xl font-bold animate-pulse">
          Finding Opponents...
        </h2>
        <button
          onClick={onCancelMatch}
          className="mt-8 px-6 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 rounded-full transition-colors"
        >
          Cancel Search
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-2xl relative">
      
      {view !== "home" && view !== "created" && view !== "waiting_room" && (
        <button
          onClick={() => setView("home")}
          className="absolute top-6 left-6 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
      )}

      <h1 className="text-3xl font-bold text-white text-center mb-2">
        Ludo Game
      </h1>
      <p className="text-slate-400 text-center mb-8 text-sm">
        Real-time Multiplayer
      </p>

     
      {view === "home" && (
        <div className="space-y-4">
          <button
            onClick={() => setView("setup")}
            className="w-full bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white p-5 rounded-xl flex items-center justify-between group transition-all transform active:scale-95 shadow-lg shadow-blue-900/20"
          >
            <div className="text-left">
              <span className="font-bold text-lg block">Find Match</span>
              <span className="text-blue-200 text-xs">
                Play with online players
              </span>
            </div>
            <Users className="opacity-70 group-hover:opacity-100 transition-opacity" />
          </button>
          <button
            onClick={() => setView("friends")}
            className="w-full bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white p-5 rounded-xl flex items-center justify-between group transition-all transform active:scale-95 shadow-lg shadow-emerald-900/20"
          >
            <div className="text-left">
              <span className="font-bold text-lg block">Play with Friends</span>
              <span className="text-emerald-200 text-xs">
                Create or Join Room
              </span>
            </div>
            <Share2 className="opacity-70 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      )}

      {view === "friends" && (
        <div className="space-y-4 animate-in slide-in-from-right duration-300">
          <h3 className="text-xl font-bold text-white text-center mb-6">
            Private Room
          </h3>
          <button
            onClick={() => setView("host_setup")}
            className="w-full bg-slate-700 hover:bg-slate-600 text-white p-5 rounded-xl flex items-center justify-between border border-slate-600 group"
          >
            <div className="text-left">
              <span className="font-bold text-lg block">Create Room</span>
              <span className="text-slate-400 text-xs">
                Get a code to share
              </span>
            </div>
            <Share2 size={24} className="text-yellow-400" />
          </button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-600" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-800 px-2 text-slate-500">Or Join</span>
            </div>
          </div>
          <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600">
            <label className="text-slate-400 text-xs font-bold block mb-2 uppercase">
              Enter Room Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. 123456"
                className="flex-1 bg-slate-900 border border-slate-600 text-white px-4 py-3 rounded-lg font-mono tracking-widest focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleGuestJoin}
                disabled={!roomCodeInput}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-lg font-bold"
              >
                JOIN
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "host_setup" && (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
          <div className="text-center mb-2">
            <h2 className="text-xl font-bold text-white">
              Create Private Room
            </h2>
            <p className="text-slate-400 text-xs mt-1">Setup your game</p>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-bold block mb-3 uppercase tracking-wider">
              Game Mode
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setMode("classic")}
                className={`flex-1 py-3 rounded-lg border font-bold transition-all ${mode === "classic" ? "bg-blue-600 border-blue-500 text-white" : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"}`}
              >
                Classic
              </button>
            </div>

            <ModeDescription selectedMode={mode} />
          </div>

          <div>
            <label className="text-slate-400 text-xs font-bold block mb-3 uppercase tracking-wider">
              Number of Players
            </label>
            <div className="flex gap-3">
              {[2, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => setPlayers(num)}
                  className={`flex-1 py-3 rounded-lg border font-bold transition-all ${players === num ? "bg-slate-600 border-slate-500 text-white" : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"}`}
                >
                  {num} Players
                </button>
              ))}
            </div>
          </div>
          <div className="bg-slate-900/50 p-4 rounded-xl border border-dashed border-slate-600">
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-400 text-sm">Room Creation Fee:</span>
              <span className="text-yellow-400 font-bold flex items-center gap-1">
                <Coins size={14} /> 50
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Friend's Entry:</span>
              <span className="text-green-400 font-bold">FREE</span>
            </div>
          </div>
          <button
            onClick={() => onCreateRoom && onCreateRoom(players, mode)}
            className="w-full bg-green-500 hover:bg-green-400 text-white font-bold py-4 rounded-xl flex justify-center items-center gap-2 mt-4 shadow-lg shadow-green-900/20 active:scale-95 transition-all"
          >
            <Share2 size={20} />
            CREATE ROOM
          </button>
        </div>
      )}

      
      {view === "created" && createdRoomData && (
        <div className="space-y-8 animate-in zoom-in-50 duration-300 text-center">
          <div className="flex justify-center">
            <CheckCircle2 className="w-16 h-16 text-green-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Room Created!</h2>
            <p className="text-slate-400 text-sm mt-1">
              Share this code with your friends
            </p>
          </div>
          <div
            className="bg-slate-900 p-6 rounded-2xl border border-slate-700 relative group cursor-pointer hover:border-yellow-400 transition-colors"
            onClick={() => copyToClipboard(createdRoomData.roomCode)}
          >
            <span className="text-4xl font-mono font-bold text-yellow-400 tracking-widest">
              {createdRoomData.roomCode}
            </span>
            <div className="absolute top-2 right-2 text-slate-500 group-hover:text-white transition-colors">
              <Copy size={16} />
            </div>
            <div className="absolute -bottom-6 left-0 w-full text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                Click to Copy
              </span>
            </div>
          </div>
          <div className="h-4"></div>
          <button
            onClick={handleEnterRoom}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            ENTER ROOM <ArrowLeft className="rotate-180" size={20} />
          </button>
        </div>
      )}

      {view === "waiting_room" && createdRoomData && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="text-center">
            <h2 className="text-xl font-bold text-white mb-2">Waiting Lobby</h2>
            <p className="text-slate-400 text-sm">
              Game starts automatically when full
            </p>
          </div>
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-600 text-center">
            <p className="text-xs uppercase text-slate-500 font-bold mb-2">
              Room Code
            </p>
            <span className="text-3xl font-mono font-bold text-yellow-400 tracking-widest">
              {createdRoomData.roomCode}
            </span>
          </div>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <UserPlus size={20} className="text-slate-400" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">
                {connectedPlayers} / {createdRoomData.maxPlayers}
              </p>
              <p className="text-slate-400 text-sm">Players Joined</p>
            </div>
          </div>
          <button
            onClick={() => {
              onCancelMatch();
              setView("home");
            }}
            className="w-full border border-red-500/50 text-red-400 hover:bg-red-500/10 font-bold py-3 rounded-xl transition-colors"
          >
            Leave Room
          </button>
        </div>
      )}

      
      {view === "setup" && (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
          <div className="text-center mb-2">
            <h2 className="text-xl font-bold text-white">Online Matchmaking</h2>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-bold block mb-3 uppercase tracking-wider">
              Game Mode
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setMode("classic")}
                className={`flex-1 py-3 rounded-lg border font-bold transition-all ${mode === "classic" ? "bg-blue-600 border-blue-500 text-white" : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"}`}
              >
                Classic
              </button>
            </div>

            
            <ModeDescription selectedMode={mode} />
          </div>

          <div>
            <label className="text-slate-400 text-xs font-bold block mb-3 uppercase tracking-wider">
              Entry Fee (Coins)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[50, 100, 500].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setBet(amt)}
                  className={`py-3 rounded-lg border font-bold flex items-center justify-center gap-1 transition-all ${bet === amt ? "bg-yellow-500/20 border-yellow-500 text-yellow-400" : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"}`}
                >
                  {amt}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-slate-400 text-xs font-bold block mb-3 uppercase tracking-wider">
              Number of Players
            </label>
            <div className="flex gap-3">
              {[2, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => setPlayers(num)}
                  className={`flex-1 py-3 rounded-lg border font-bold transition-all ${players === num ? "bg-slate-600 border-slate-500 text-white" : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"}`}
                >
                  {num} Players
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => onFindMatch(players, bet, mode)}
            className={`w-full font-bold py-4 rounded-xl flex justify-center items-center gap-2 mt-4 shadow-lg active:scale-95 ${mode === "royal" ? "bg-purple-600 text-white" : "bg-green-500 text-white"}`}
          >
            <Play size={20} fill="currentColor" />
            START SEARCH
          </button>
        </div>
      )}
    </div>
  );
}
