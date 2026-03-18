import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
} from "react";
const username = import.meta.env.VITE_TURN_USERNAME;
const password = import.meta.env.VITE_TURN_PASSWORD;
const PeerContext = createContext(null);
export const usePeer = () => useContext(PeerContext);

const ICE_SERVERS = {
  iceServers: [
    {
      urls: "stun:stun.relay.metered.ca:80",
    },
    {
      urls: "turn:global.relay.metered.ca:80",
      username: username,
      credential: password,
    },
    {
      urls: "turn:global.relay.metered.ca:80?transport=tcp",
      username: username,
      credential: password,
    },
    {
      urls: "turn:global.relay.metered.ca:443",
      username: username,
      credential: password,
    },
    {
      urls: "turns:global.relay.metered.ca:443?transport=tcp",
      username: username,
      credential: password,
    },
  ],
};

export const PeerProvider = ({ children }) => {
  const [peers, setPeers] = useState([]);
  const peersRef = useRef({});
  const [localStream, setLocalStream] = useState(null);

  const stopMedia = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }

    Object.values(peersRef.current).forEach((peer) => peer.close());
    peersRef.current = {};
    setPeers([]);
  }, [localStream]);

  const initLocalStream = async () => {
    if (localStream) return localStream;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      return stream;
    } catch (err) {
      console.error("Camera access denied", err);
      return null;
    }
  };

  const createPeer = useCallback((userToSignal, callerId, stream, socket) => {
    if (peersRef.current[userToSignal]) return peersRef.current[userToSignal];

    const peer = new RTCPeerConnection(ICE_SERVERS);
    stream.getTracks().forEach((track) => peer.addTrack(track, stream));

    peer.ontrack = (event) => {
      setPeers((prev) => {
        if (prev.find((p) => p.peerId === userToSignal)) return prev;
        return [...prev, { peerId: userToSignal, stream: event.streams[0] }];
      });
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("send-ice-candidate", {
          targetId: userToSignal,
          candidate: event.candidate,
        });
      }
    };

    peer.createOffer().then((offer) => {
      peer.setLocalDescription(offer);
      socket.emit("send-offer", { userToSignal, callerId, signal: offer });
    });

    peersRef.current[userToSignal] = peer;
    return peer;
  }, []);

  const addPeer = useCallback((incomingSignal, callerId, stream, socket) => {
    if (peersRef.current[callerId]) return peersRef.current[callerId];

    const peer = new RTCPeerConnection(ICE_SERVERS);
    stream.getTracks().forEach((track) => peer.addTrack(track, stream));

    peer.ontrack = (event) => {
      setPeers((prev) => {
        if (prev.find((p) => p.peerId === callerId)) return prev;
        return [...prev, { peerId: callerId, stream: event.streams[0] }];
      });
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("send-ice-candidate", {
          targetId: callerId,
          candidate: event.candidate,
        });
      }
    };

    peer
      .setRemoteDescription(new RTCSessionDescription(incomingSignal))
      .then(() => peer.createAnswer())
      .then((answer) => {
        peer.setLocalDescription(answer);
        socket.emit("send-answer", { signal: answer, callerId });
      });

    peersRef.current[callerId] = peer;
    return peer;
  }, []);

  const setRemoteAnswer = useCallback((peerId, signal) => {
    const peerConnection = peersRef.current[peerId];
    if (peerConnection && peerConnection.signalingState !== "stable") {
      peerConnection.setRemoteDescription(new RTCSessionDescription(signal));
    }
  }, []);

  const addIceCandidate = useCallback((peerId, candidate) => {
    const peerConnection = peersRef.current[peerId];
    if (peerConnection && peerConnection.remoteDescription) {
      peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }, []);

  return (
    <PeerContext.Provider
      value={{
        localStream,
        initLocalStream,
        peers,
        createPeer,
        addPeer,
        setRemoteAnswer,
        addIceCandidate,
        stopMedia,
      }}
    >
      {children}
    </PeerContext.Provider>
  );
};
