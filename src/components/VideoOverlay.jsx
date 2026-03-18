import React, { useEffect, useRef, useState } from "react";
import { usePeer } from "../context/WebRTCContext";
import { VideoOff, MicOff } from "lucide-react"; // Make sure to install/import these

const getPositionClass = (playerIndex) => {
  switch (playerIndex) {
    case 0:
      return "fixed top-4 left-4 md:top-8 md:left-8 z-[100]";
    case 1:
      return "fixed top-4 right-4 md:top-8 md:right-8 z-[100]";
    case 2:
      return "fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[100]";
    case 3:
      return "fixed bottom-4 left-4 md:bottom-8 md:left-8 z-[100]";
    default:
      return "fixed top-4 left-4 z-[100]";
  }
};

const getColorClass = (playerIndex) => {
  switch (playerIndex) {
    case 0:
      return "border-red-500 shadow-red-500/30";
    case 1:
      return "border-green-500 shadow-green-500/30";
    case 2:
      return "border-yellow-400 shadow-yellow-400/30";
    case 3:
      return "border-blue-500 shadow-blue-500/30";
    default:
      return "border-slate-500";
  }
};
const VideoPlayer = ({ 
  stream, isLocal, label, playerIndex, 
  toggleAudio, toggleVideo, isAudioMuted, isVideoMuted 
}) => {
  const ref = useRef();

  useEffect(() => {
    if (ref.current && stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);

  const positionClass = getPositionClass(playerIndex);
  const colorClass = getColorClass(playerIndex);

  return (
    <div className={`pointer-events-auto flex flex-col gap-2 transition-transform duration-300 hover:scale-105 ${positionClass}`}>
      
      <div className={`relative w-32 h-24 md:w-48 md:h-32 rounded-xl border-4 shadow-2xl bg-slate-900 overflow-hidden ${colorClass}`}>
        
        <video
          ref={ref}
          autoPlay
          playsInline
          muted={isLocal}
          className={`w-full h-full object-cover ${isVideoMuted ? 'hidden' : 'block'}`}
        />
        {isVideoMuted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 z-10">
            <VideoOff className="text-slate-500 mb-1" size={24} />
            <span className="text-[10px] md:text-xs text-slate-500 font-bold">Cam Off</span>
          </div>
        )}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2 py-1 rounded shadow-md border border-white/10 z-20">
          <span className="text-[10px] md:text-xs font-bold text-white">{label}</span>
          {isAudioMuted && <MicOff size={12} className="text-red-400" />}
        </div>
      </div>

      {isLocal && (
        <div className="flex justify-between w-full bg-slate-900/90 backdrop-blur-md p-1.5 rounded-lg border border-slate-700 shadow-xl">
          <button
            onClick={toggleAudio}
            className={`flex-1 mx-1 px-2 py-1.5 text-[10px] uppercase tracking-wider rounded font-bold text-white transition-colors ${
              isAudioMuted ? "bg-red-500/90 hover:bg-red-500" : "bg-slate-700 hover:bg-slate-600"
            }`}
          >
            {isAudioMuted ? "Unmute" : "Mute"}
          </button>
          <button
            onClick={toggleVideo}
            className={`flex-1 mx-1 px-2 py-1.5 text-[10px] uppercase tracking-wider rounded font-bold text-white transition-colors ${
              isVideoMuted ? "bg-red-500/90 hover:bg-red-500" : "bg-slate-700 hover:bg-slate-600"
            }`}
          >
            {isVideoMuted ? "Cam Off" : "Cam On"}
          </button>
        </div>
      )}
    </div>
  );
};


export default function VideoOverlay({ gameData, socket, userId }) {
  const {
    localStream,
    initLocalStream,
    peers,
    createPeer,
    addPeer,
    setRemoteAnswer,
    addIceCandidate,
  } = usePeer();

 
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [peerMediaStates, setPeerMediaStates] = useState({});

  const processedPeers = useRef(new Set());

  useEffect(() => {
    let stream = localStream;

    const setup = async () => {
      if (!stream) stream = await initLocalStream();
      if (!stream || !socket?.id || !gameData?.players) return;

      socket.on("receive-offer", (payload) =>
        addPeer(payload.signal, payload.callerId, stream, socket),
      );
      socket.on("receive-answer", (payload) =>
        setRemoteAnswer(payload.id, payload.signal),
      );
      socket.on("receive-ice-candidate", (payload) =>
        addIceCandidate(payload.senderId, payload.candidate),
      );

      socket.on(
        "peer-media-toggled",
        ({ socketId, isAudioMuted, isVideoMuted }) => {
          setPeerMediaStates((prev) => ({
            ...prev,
            [socketId]: { isAudioMuted, isVideoMuted },
          }));
        },
      );

      gameData.players.forEach((player) => {
        if (
          !player.isMine &&
          player.socketId &&
          !processedPeers.current.has(player.socketId)
        ) {
          if (socket.id < player.socketId) {
            createPeer(player.socketId, socket.id, stream, socket);
          }
          processedPeers.current.add(player.socketId);
        }
      });
    };

    setup();

    return () => {
      socket?.off("receive-offer");
      socket?.off("receive-answer");
      socket?.off("receive-ice-candidate");
      socket?.off("peer-media-toggled");
    };
  }, [
    gameData,
    socket,
    localStream,
    initLocalStream,
    createPeer,
    addPeer,
    setRemoteAnswer,
    addIceCandidate,
  ]);

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      const videoTrack = localStream.getVideoTracks()[0];

      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioMuted(!audioTrack.enabled);

        socket.emit("toggle-media", {
          roomCode: gameData.roomCode,
          isAudioMuted: !audioTrack.enabled,
          isVideoMuted: videoTrack ? !videoTrack.enabled : true,
        });
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      const videoTrack = localStream.getVideoTracks()[0];

      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoMuted(!videoTrack.enabled);

        socket.emit("toggle-media", {
          roomCode: gameData.roomCode,
          isAudioMuted: audioTrack ? !audioTrack.enabled : true,
          isVideoMuted: !videoTrack.enabled,
        });
      }
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      {gameData?.players.map((player, index) => {
        const isLocal = String(player.id) === String(userId);
        let stream = null;

        const pIsAudioMuted = isLocal
          ? isAudioMuted
          : peerMediaStates[player.socketId]?.isAudioMuted || false;
        const pIsVideoMuted = isLocal
          ? isVideoMuted
          : peerMediaStates[player.socketId]?.isVideoMuted || false;

        if (isLocal) {
          stream = localStream;
        } else {
          const peer = peers.find((p) => p.peerId === player.socketId);
          if (peer) stream = peer.stream;
        }

        if (!stream && !isLocal) return null;

        return (
          <VideoPlayer
            key={player.id}
            stream={stream}
            isLocal={isLocal}
            playerIndex={index}
            label={isLocal ? "You" : `Player ${index + 1}`}
            toggleAudio={toggleAudio}
            toggleVideo={toggleVideo}
            isAudioMuted={pIsAudioMuted}
            isVideoMuted={pIsVideoMuted}
          />
        );
      })}
    </div>
  );
}
