import React, { useState, useMemo, useEffect } from "react";
import { usePeer } from "../context/WebRTCContext";
import {
  Star,
  Trophy,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Crown,
  LogOut,
} from "lucide-react";
import Lobby from "../pages/Lobby";
import VideoOverlay from "./VideoOverlay";

export const HOME = -1;
export const MAIN_PATH_LENGTH = 52;
export const HOME_STRETCH_LENGTH = 5;
export const FINAL_POSITION = 56;
export const SAFE_CELLS = [0, 8, 13, 21, 26, 34, 39, 47];


const THEMES = {
  classic: {
    appBg: "bg-slate-900",
    boardBg: "bg-slate-800",
    boardBorder: "border-slate-800",
    safeSpot: "bg-slate-200",
    gridBorder: "border-slate-300",
    centerBg: "bg-white",
  },
  royal: {
    appBg:
      "bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900 via-slate-900 to-black",
    boardBg: "bg-purple-900",
    boardBorder: "border-purple-950",
    safeSpot: "bg-yellow-200", 
    gridBorder: "border-purple-300/50",
    centerBg: "bg-yellow-50",
  },
};

const PLAYERS = {
  0: {
    id: "red",
    color: "bg-red-500",
    border: "border-red-500",
    light: "bg-red-100",
    startIdx: 0,
  },
  1: {
    id: "green",
    color: "bg-green-500",
    border: "border-green-500",
    light: "bg-green-100",
    startIdx: 13,
  },
  2: {
    id: "yellow",
    color: "bg-yellow-400",
    border: "border-yellow-400",
    light: "bg-yellow-100",
    startIdx: 26,
  },
  3: {
    id: "blue",
    color: "bg-blue-500",
    border: "border-blue-500",
    light: "bg-blue-100",
    startIdx: 39,
  },
};

const MAIN_TRACK_COORDS = [
  { x: 1, y: 6 },
  { x: 2, y: 6 },
  { x: 3, y: 6 },
  { x: 4, y: 6 },
  { x: 5, y: 6 },
  { x: 6, y: 5 },
  { x: 6, y: 4 },
  { x: 6, y: 3 },
  { x: 6, y: 2 },
  { x: 6, y: 1 },
  { x: 6, y: 0 },
  { x: 7, y: 0 },
  { x: 8, y: 0 },
  { x: 8, y: 1 },
  { x: 8, y: 2 },
  { x: 8, y: 3 },
  { x: 8, y: 4 },
  { x: 8, y: 5 },
  { x: 9, y: 6 },
  { x: 10, y: 6 },
  { x: 11, y: 6 },
  { x: 12, y: 6 },
  { x: 13, y: 6 },
  { x: 14, y: 6 },
  { x: 14, y: 7 },
  { x: 14, y: 8 },
  { x: 13, y: 8 },
  { x: 12, y: 8 },
  { x: 11, y: 8 },
  { x: 10, y: 8 },
  { x: 9, y: 8 },
  { x: 8, y: 9 },
  { x: 8, y: 10 },
  { x: 8, y: 11 },
  { x: 8, y: 12 },
  { x: 8, y: 13 },
  { x: 8, y: 14 },
  { x: 7, y: 14 },
  { x: 6, y: 14 },
  { x: 6, y: 13 },
  { x: 6, y: 12 },
  { x: 6, y: 11 },
  { x: 6, y: 10 },
  { x: 6, y: 9 },
  { x: 5, y: 8 },
  { x: 4, y: 8 },
  { x: 3, y: 8 },
  { x: 2, y: 8 },
  { x: 1, y: 8 },
  { x: 0, y: 8 },
  { x: 0, y: 7 },
  { x: 0, y: 6 },
];

const HOME_PATHS = {
  0: [
    { x: 1, y: 7 },
    { x: 2, y: 7 },
    { x: 3, y: 7 },
    { x: 4, y: 7 },
    { x: 5, y: 7 },
  ],
  1: [
    { x: 7, y: 1 },
    { x: 7, y: 2 },
    { x: 7, y: 3 },
    { x: 7, y: 4 },
    { x: 7, y: 5 },
  ],
  2: [
    { x: 13, y: 7 },
    { x: 12, y: 7 },
    { x: 11, y: 7 },
    { x: 10, y: 7 },
    { x: 9, y: 7 },
  ],
  3: [
    { x: 7, y: 13 },
    { x: 7, y: 12 },
    { x: 7, y: 11 },
    { x: 7, y: 10 },
    { x: 7, y: 9 },
  ],
};

const YARD_SPOTS = {
  0: [
    { x: 1, y: 1 },
    { x: 1, y: 4 },
    { x: 4, y: 1 },
    { x: 4, y: 4 },
  ],
  1: [
    { x: 10, y: 1 },
    { x: 10, y: 4 },
    { x: 13, y: 1 },
    { x: 13, y: 4 },
  ],
  2: [
    { x: 10, y: 10 },
    { x: 10, y: 13 },
    { x: 13, y: 10 },
    { x: 13, y: 13 },
  ],
  3: [
    { x: 1, y: 10 },
    { x: 1, y: 13 },
    { x: 4, y: 10 },
    { x: 4, y: 13 },
  ],
};

const getVisualPosition = (playerIdx, pawnIdx, position) => {
  let coords;
  if (position === HOME) {
    coords = YARD_SPOTS[playerIdx]?.[pawnIdx];
  } else if (position < 51) {
    const globalStartOffset = PLAYERS[playerIdx]?.startIdx || 0;
    const globalIndex = (globalStartOffset + position) % MAIN_PATH_LENGTH;
    coords = MAIN_TRACK_COORDS[globalIndex];
  } else if (position > 50 && position < FINAL_POSITION) {
    const stretchIndex = position - 51;
    coords = HOME_PATHS[playerIdx]?.[stretchIndex];
  } else if (position >= FINAL_POSITION) {
    coords = { x: 7, y: 7 };
  }
  return coords || { x: 7, y: 7 };
};

const canMoveFrontend = (pos, dice) => {
  if (dice === null) return false;
  if (pos === HOME) return dice === 6;
  if (pos === FINAL_POSITION) return false;
  if (pos + dice > FINAL_POSITION) return false;
  return true;
};


const Dice = ({ color, value, rolling, onRoll, disabled }) => {
  const pips = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const activePips = pips[value] || [];

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && !rolling) onRoll();
      }}
      disabled={disabled || rolling}
      className={`
        w-20 h-20 bg-white rounded-xl shadow-xl border-4 flex items-center justify-center relative overflow-hidden transition-all
        ${disabled ? "opacity-50 cursor-not-allowed border-slate-200" : "hover:-translate-y-1 cursor-pointer border-blue-400 hover:border-blue-500"}
        ${rolling ? "animate-spin" : ""}
      `}
    >
      <div
        className={`grid grid-cols-3 gap-1 p-2 w-full h-full ${color?.replace("bg-", "text-") || "text-slate-900"}`}
      >
        {value ? (
          Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={`rounded-full w-full h-full ${activePips.includes(i) ? "bg-current" : ""}`}
            />
          ))
        ) : (
          <span className="col-span-3 text-xs font-bold text-slate-400 flex items-center justify-center">
            ROLL
          </span>
        )}
      </div>
    </button>
  );
};

const Pawn = ({ color, isStack, count, onClick, canMove }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    disabled={!canMove}
    className={`
      relative w-[85%] h-[85%] rounded-full shadow-md border-2 
      flex items-center justify-center transition-transform 
      ${color} border-white
      ${canMove ? "cursor-pointer animate-bounce hover:scale-110 ring-2 ring-white z-40" : "cursor-default z-30"}
    `}
  >
    <div className="w-[70%] h-[70%] rounded-full border border-white/40 shadow-inner" />
    {isStack && (
      <span className="absolute -top-3 -right-3 bg-slate-900 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-white font-bold z-50 shadow-sm">
        {count}
      </span>
    )}
  </button>
);

const LudoBoard = ({
  pawns,
  onPawnClick,
  diceValue,
  isMyTurn,
  mode = "classic",
}) => {
  const visualSafeSpots = useMemo(
    () =>
      SAFE_CELLS.map(
        (idx) => `${MAIN_TRACK_COORDS[idx].x}-${MAIN_TRACK_COORDS[idx].y}`,
      ),
    [],
  );

  const theme = THEMES[mode] || THEMES.classic;

  const renderCell = (i) => {
    const x = i % 15;
    const y = Math.floor(i / 15);
    const cellId = `${x}-${y}`;
    let cellType = "track";
    let cellColor = "bg-white";
    let ZonePlayer = null;

    if (x < 6 && y < 6) {
      cellType = "yard";
      ZonePlayer = PLAYERS[0];
    } else if (x > 8 && y < 6) {
      cellType = "yard";
      ZonePlayer = PLAYERS[1];
    } else if (x > 8 && y > 8) {
      cellType = "yard";
      ZonePlayer = PLAYERS[2];
    } else if (x < 6 && y > 8) {
      cellType = "yard";
      ZonePlayer = PLAYERS[3];
    } else if (x >= 6 && x <= 8 && y >= 6 && y <= 8) cellType = "center";
    else if (y === 7 && x > 0 && x < 6) {
      cellType = "path";
      cellColor = PLAYERS[0].light;
    } else if (x === 7 && y > 0 && y < 6) {
      cellType = "path";
      cellColor = PLAYERS[1].light;
    } else if (x === 7 && y > 8 && y < 14) {
      cellType = "path";
      cellColor = PLAYERS[3].light;
    } else if (y === 7 && x > 8 && x < 14) {
      cellType = "path";
      cellColor = PLAYERS[2].light;
    }


    else if (visualSafeSpots.includes(cellId)) cellColor = theme.safeSpot;

    let content = null;
    let containerClass = `relative border-[0.5px] ${theme.gridBorder} flex items-center justify-center ${cellColor}`;

    if (cellType === "yard") {
      containerClass = `relative border-none flex items-center justify-center ${ZonePlayer.color}`;
      const isHomeSpot = YARD_SPOTS[
        Number(Object.keys(PLAYERS).find((k) => PLAYERS[k] === ZonePlayer))
      ].some((s) => s.x === x && s.y === y);
      if (isHomeSpot)
        content = (
          <div className="w-[80%] h-[80%] rounded-full bg-white opacity-90 shadow-inner" />
        );
    }

    if (cellType === "track") {
      if (x === 1 && y === 6)
        content = <ChevronRight className="text-red-500 scale-125" />;
      else if (x === 8 && y === 1)
        content = <ChevronDown className="text-green-500 scale-125" />;
      else if (x === 13 && y === 8)
        content = <ChevronLeft className="text-yellow-600 scale-125" />;
      else if (x === 6 && y === 13)
        content = <ChevronUp className="text-blue-500 scale-125" />;
      else if (visualSafeSpots.includes(cellId))
        content = (
          <Star
            className={
              mode === "royal"
                ? "text-yellow-600 w-5 h-5 fill-yellow-500"
                : "text-slate-400 opacity-40 w-5 h-5"
            }
          />
        );
    }

    const pawnsHere = pawns.filter((p) => {
      const coords = getVisualPosition(p.playerIdx, p.pawnIdx, p.position);
      return coords.x === x && coords.y === y;
    });

    const myPawn = pawnsHere.find((p) => p.isMine);
    const pawnToRender = myPawn || pawnsHere[0];

    return (
      <div key={cellId} className={containerClass}>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {content}
        </div>

        {x === 6 && y === 6 && (
          <div
            className={`absolute inset-0 w-[300%] h-[300%] ${theme.centerBg} z-10 border ${theme.gridBorder} overflow-hidden`}
          >
            <div
              className="absolute inset-0 bg-red-500"
              style={{ clipPath: "polygon(0 0, 0 100%, 50% 50%)" }}
            />
            <div
              className="absolute inset-0 bg-green-500"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 50%)" }}
            />
            <div
              className="absolute inset-0 bg-yellow-400"
              style={{ clipPath: "polygon(100% 0, 100% 100%, 50% 50%)" }}
            />
            <div
              className="absolute inset-0 bg-blue-500"
              style={{ clipPath: "polygon(0 100%, 100% 100%, 50% 50%)" }}
            />

            {mode === "royal" ? (
              <Crown className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-yellow-300 w-10 h-10 drop-shadow-md z-20" />
            ) : (
              <Trophy className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white w-8 h-8 drop-shadow-md z-20" />
            )}
          </div>
        )}

     
        {pawnsHere.length > 0 && pawnToRender && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <Pawn
              color={PLAYERS[pawnToRender.playerIdx].color}
              isStack={pawnsHere.length > 1}
              count={pawnsHere.length}
              canMove={
                isMyTurn &&
                pawnToRender.isMine &&
                canMoveFrontend(pawnToRender.position, diceValue)
              }
              onClick={() =>
                isMyTurn &&
                pawnToRender.isMine &&
                onPawnClick(pawnToRender.pawnIdx)
              }
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative shadow-2xl border-8 ${theme.boardBorder} rounded-xl ${theme.boardBg} inline-block scale-[0.6] sm:scale-[0.8] md:scale-100 origin-top`}
    >
      <div
        className={`grid grid-cols-15 grid-rows-15 gap-[1px] ${theme.boardBg}`}
        style={{ width: "600px", height: "600px" }}
      >
        {Array.from({ length: 225 }).map((_, i) => renderCell(i))}
      </div>
    </div>
  );
};


const ActiveBoard = ({ socket, gameData, userId, onReset }) => {
  const [pawns, setPawns] = useState([]);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [diceValue, setDiceValue] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [winner, setWinner] = useState(null);

  const { stopMedia } = usePeer();


  const mode = gameData.mode || "classic";
  const theme = THEMES[mode] || THEMES.classic;

  const parsePawnsFromBackend = (players) => {
    let allPawns = [];
    players.forEach((player, pIndex) => {
      player.tokens.forEach((pos, tIndex) => {
        allPawns.push({
          id: `${player.id}-p${tIndex}`,
          playerIdx: pIndex,
          pawnIdx: tIndex,
          position: pos,
          isMine: String(player.id) === String(userId),
        });
      });
    });
    return allPawns;
  };

  useEffect(() => {
    if (gameData) {
      setPawns(parsePawnsFromBackend(gameData.players));
      setCurrentTurn(gameData.currentTurnIndex);

      if (gameData.winnerId || gameData.status === "finished") {
        setWinner(gameData.winnerId);
      }

      if (gameData.dice !== null) {
        setDiceValue(gameData.dice);
        const timer = setTimeout(() => setIsRolling(false), 500);
        return () => clearTimeout(timer);
      } else {
        setDiceValue(null);
        setIsRolling(false);
      }
    }
  }, [gameData, userId]);

  useEffect(() => {
    let timeout;
    if (isRolling) {
      timeout = setTimeout(() => {
        console.warn("Resetting stuck dice");
        setIsRolling(false);
      }, 2000);
    }
    return () => clearTimeout(timeout);
  }, [isRolling]);

  useEffect(() => {
    socket.on("gameOver", ({ winnerId }) => setWinner(winnerId));
    socket.on("playerLeft", ({ leftPlayerId }) => {
      console.log(`Player ${leftPlayerId} has left the game.`);
    });
    return () => {
      socket.off("gameOver");
      socket.off("playerLeft");
    };
  }, [socket]);

  useEffect(() => {
    if (winner) {
      stopMedia();
    }
  }, [winner, stopMedia]);
  const handleExitGame = () => {
    const confirmExit = window.confirm("Are you sure? You will lose the game.");
    if (confirmExit) {
     
      socket.emit("leaveGame", { roomCode: gameData.roomCode });
       stopMedia();
      onReset();
    }
  };

  const handleRoll = () => {
    if (isRolling || diceValue !== null) return;
    setIsRolling(true);
    socket.emit("rollDice", { roomCode: gameData.roomCode });
  };

  const handlePawnClick = (tokenIndex) => {
    if (diceValue === null) return;
    socket.emit("moveToken", { roomCode: gameData.roomCode, tokenIndex });
  };

  const currentPlayer = gameData?.players[currentTurn];
  const isMyTurn = String(currentPlayer?.id) === String(userId);
  const playerColorId = PLAYERS[currentTurn]?.id || "red";

  if (winner) {
    const iWon = String(winner) === String(userId);
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-8">
        <h1 className="text-4xl font-bold mb-4">
          {iWon ? "🎉 YOU WON! 🎉" : "Game Over"}
        </h1>
        <p className="text-xl mb-8">Winner: {winner}</p>
        <button
          onClick={onReset}
          className="bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-500 font-bold"
        >
          Back to Lobby
        </button>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${theme.appBg} flex flex-col md:flex-row items-center justify-center gap-4 p-4 relative transition-colors duration-500`}
    >
      <div className="absolute top-0 left-4 z-50">
        <button
          onClick={handleExitGame}
          className="bg-red-600/80 hover:bg-red-600 text-white px-4 py-1 rounded-lg flex items-center gap-2 font-bold shadow-lg backdrop-blur-sm transition-all"
        >
          <LogOut size={18} />
          <span>Exit</span>
        </button>
      </div>
      <VideoOverlay gameData={gameData} socket={socket} userId={userId} />

      <div className="order-2 md:order-1">
        <LudoBoard
          pawns={pawns}
          onPawnClick={handlePawnClick}
          diceValue={diceValue}
          isMyTurn={isMyTurn}
          mode={mode} 
        />
      </div>

      <div className="order-1 md:order-2 flex flex-col items-center gap-4 bg-slate-800 p-6 rounded-2xl border border-slate-700 w-full md:w-[300px]">
       
        {mode === "royal" && (
          <div className="bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border border-yellow-400">
            <Crown size={12} className="text-yellow-300" /> ROYAL MODE
          </div>
        )}

        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold uppercase tracking-wider text-sm ${
            isMyTurn
              ? "bg-green-500/20 text-green-400 border border-green-500/50"
              : "bg-slate-700 text-slate-400"
          }`}
        >
          {isMyTurn ? "Your Turn" : `Player ${currentTurn + 1}'s Turn`}
        </div>

        <h2
          className={`text-2xl font-bold uppercase ${PLAYERS[currentTurn]?.color.replace("bg-", "text-") || "text-white"}`}
        >
          {isMyTurn ? "YOU" : `P${currentTurn + 1}`}
        </h2>

        <Dice
          color={playerColorId}
          value={diceValue}
          rolling={isRolling}
          onRoll={handleRoll}
          disabled={!isMyTurn || (diceValue !== null && !isRolling)}
        />

        <p className="text-slate-500 text-xs text-center">
          {isMyTurn ? (diceValue ? "Select Token" : "Roll Dice") : "Waiting..."}
        </p>
      </div>
    </div>
  );
};

export default function LudoGame({ socket, userId }) {
  const [gameState, setGameState] = useState("loading");
  const [gameData, setGameData] = useState(null);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      window.location.href = "/";
    }
  };

  useEffect(() => {
    if (!socket) return;
    socket.on("gameState", (data) => {
      setGameData(data);
      setGameState((prev) => (prev === "menu" ? "menu" : "playing"));
    });
    socket.on("reconnected", ({ game }) => {
      setGameData(game);
      setGameState("playing");
    });
    socket.on("matchFound", () => setGameState("playing"));
    socket.on("matchWaiting", () => setGameState("searching"));
    socket.on("matchTimeout", () => setGameState("menu"));
    socket.on("error", (msg) => {
      alert(msg);
      setGameState("menu");
    });

    const timer = setTimeout(() => {
      if (gameState === "loading") setGameState("menu");
    }, 500);

    return () => {
      socket.off("gameState");
      socket.off("reconnected");
      socket.off("matchFound");
      socket.off("matchWaiting");
      socket.off("matchTimeout");
      socket.off("error");
      clearTimeout(timer);
    };
  }, [socket, gameState]);


  const handleCreateRoom = (players, mode) => {
    socket.emit("createPrivateRoom", { players, mode});
  }
  const handleFindMatch = (players, bet, mode) =>
    socket.emit("findMatch", { players, bet, mode });
  const handleCancelMatch = () => {
    socket.emit("cancelMatch");
    setGameState("menu");
  };
  const handleReset = () => {
    setGameState("menu");
    setGameData(null);
  };

  const onJoinRoom = (roomCode)=>{
    socket.emit("joinPrivateRoom", {roomCode})
  }

  if (gameState === "loading")
    return <div className="text-white text-center mt-20">Loading...</div>;
  if (gameState === "playing")
    return gameData ? (
      <ActiveBoard
        socket={socket}
        gameData={gameData}
        userId={userId}
        onReset={handleReset}
      />
    ) : (
      <div className="text-white">Loading Board...</div>
    );

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg border border-red-500/50 transition-all font-bold text-sm"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
      <Lobby
        socket={socket}
        gameState={gameState}
        onFindMatch={handleFindMatch}
        onCancelMatch={handleCancelMatch}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={onJoinRoom}
      />
    </div>
  );
}
