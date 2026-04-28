import React, { useState, useRef, useEffect } from "react";
import ParticipantOverlay from "./components/ParticipantOverlay";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  MessageSquare,
  Copy,
  UserPlus,
} from "lucide-react";

export default function VideoMeetingApp() {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [participants, setParticipants] = useState([
    {
      id: 1,
      name: "You",
      isLocal: true,
      videoOn: true,
      audioOn: true,
      isSpeaking: false,
      isSigning: false,
      sttText: "",
      signText: "",
      signTokens: [],
      showSTT: true,
      showSign: true,
    },
  ]);

  const [meetingCode] = useState(generateMeetingCode());
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);

  const guestNames = ["Alex Johnson", "Maria Garcia", "James Wilson"];
  const [demoRunning, setDemoRunning] = useState(false);
  const demoTimers = useRef([]);

  /* ---------------- Helpers ---------------- */

  function generateMeetingCode() {
    return `${randomString(3)}-${randomString(4)}-${randomString(3)}`;
  }

  function randomString(length) {
    const chars = "abcdefghijklmnopqrstuvwxyz";
    return Array.from({ length }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  }

  /* ---------------- Camera ---------------- */

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  async function startCamera() {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setStream(mediaStream);
    } catch (err) {
      alert("Camera permission denied.");
    }
  }

  /* ---------------- Controls ---------------- */

  const toggleVideo = () => {
    if (!stream) return;
    stream.getVideoTracks()[0].enabled = !isVideoOn;
    setIsVideoOn((v) => !v);
  };

  const toggleAudio = () => {
    if (!stream) return;
    stream.getAudioTracks()[0].enabled = !isAudioOn;
    setIsAudioOn((v) => !v);
  };

  const endCall = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    demoTimers.current.forEach(clearTimeout);
    alert("Call ended");
  };

  const copyMeetingCode = () => {
    navigator.clipboard.writeText(meetingCode);
  };

  /* ---------------- Participants ---------------- */

  const addDemoParticipant = () => {
    if (participants.length >= 6) return;

    const newId = participants.length + 1;
    const nameIndex = newId - 2;

    setParticipants((prev) => [
      ...prev,
      {
        id: newId,
        name: guestNames[nameIndex] ?? `Guest ${newId}`,
        isLocal: false,
        videoOn: true,
        audioOn: true,
        isSpeaking: false,
        isSigning: false,
        sttText: "",
        signText: "",
        signTokens: [],
        showSTT: true,
        showSign: true,
      },
    ]);
  };

  /* ---------------- Overlay State Update ---------------- */

  const updateOverlay = (participantId, patch) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === participantId ? { ...p, ...patch } : p))
    );
  };

  const toggleOverlayVisibility = (participantId, type) => {
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== participantId) return p;

        if (type === "stt") return { ...p, showSTT: !p.showSTT };
        if (type === "sign") return { ...p, showSign: !p.showSign };

        return p;
      })
    );
  };

  /* ---------------- Improved Multi-Participant Demo ---------------- */

  const simulateOverlays = () => {
    if (demoRunning || participants.length < 2) return;
    setDemoRunning(true);

    const sttSamples = [
      "integrating vosk with chunk processing",
      "real time streaming active",
      "audio detection working smoothly",
    ];

    const signSamples = [
      { text: "nice to meet you", tokens: ["NICE", "MEET", "YOU"] },
      { text: "demo looks great", tokens: ["DEMO", "LOOK", "GREAT"] },
    ];

    let step = 0;

    const run = () => {
      const activeId =
        participants[Math.floor(Math.random() * participants.length)].id;

      if (step % 2 === 0) {
        updateOverlay(activeId, {
          isSpeaking: true,
          isSigning: false,
          sttText: sttSamples[step % sttSamples.length],
        });
      } else {
        updateOverlay(activeId, {
          isSpeaking: false,
          isSigning: true,
          signText: signSamples[step % signSamples.length].text,
          signTokens: signSamples[step % signSamples.length].tokens,
        });
      }

      if (step > 6) {
        setParticipants((prev) =>
          prev.map((p) => ({
            ...p,
            isSpeaking: false,
            isSigning: false,
            sttText: "",
            signText: "",
            signTokens: [],
          }))
        );
        setDemoRunning(false);
        return;
      }

      step++;
      const t = setTimeout(run, 2000);
      demoTimers.current.push(t);
    };

    run();
  };

  /* ---------------- Grid ---------------- */

  const getGridClasses = () => {
    if (participants.length === 1) return "grid-cols-1";
    if (participants.length === 2) return "grid-cols-2";
    if (participants.length <= 4) return "grid-cols-2";
    return "grid-cols-3";
  };

  /* ---------------- Render ---------------- */

  return (
    <div className="flex flex-col h-screen bg-gray-950">
      {/* HEADER */}
      <div className="flex justify-between items-center px-6 py-3 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <h1 className="text-white text-lg font-semibold">Video Meeting</h1>
          <span className="text-white font-mono bg-gray-800 px-3 py-1 rounded">
            {meetingCode}
          </span>
          <button
            onClick={copyMeetingCode}
            className="text-xs bg-blue-600 px-2 py-1 rounded text-white"
          >
            <Copy size={14} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          {participants.length >= 2 && (
            <button
              onClick={simulateOverlays}
              disabled={demoRunning}
              className="text-xs px-3 py-1 rounded text-white bg-purple-600 hover:bg-purple-700"
            >
              Demo Overlays
            </button>
          )}

          <button
            onClick={addDemoParticipant}
            className="flex items-center gap-2 bg-green-600 px-3 py-1 rounded text-white"
          >
            <UserPlus size={16} />
            Add
          </button>
        </div>
      </div>

      {/* GRID */}
      <div className="flex-1 p-6">
        <div className={`grid h-full gap-5 ${getGridClasses()}`}>
          {participants.map((p) => (
            <div
              key={p.id}
              className="relative bg-gray-800 rounded-2xl overflow-hidden shadow-xl aspect-video"
            >
              {p.isLocal && p.videoOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-white text-4xl font-semibold">
                  {p.name[0]}
                </div>
              )}

              <div className="absolute bottom-3 left-3 text-white text-sm bg-black/50 px-3 py-1 rounded-lg">
                {p.name}
              </div>

              <ParticipantOverlay
                participant={p}
                onToggle={toggleOverlayVisibility}
              />
            </div>
          ))}
        </div>
      </div>

      {/* CONTROLS */}
      <div className="flex justify-center gap-6 py-5 bg-gray-900 border-t border-gray-800">
        <button onClick={toggleAudio} className="p-4 rounded-full bg-gray-700 text-white">
          {isAudioOn ? <Mic size={20} /> : <MicOff size={20} />}
        </button>

        <button onClick={toggleVideo} className="p-4 rounded-full bg-gray-700 text-white">
          {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
        </button>

        <button onClick={endCall} className="p-4 rounded-full bg-red-600 text-white">
          <PhoneOff size={20} />
        </button>

        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="p-4 rounded-full bg-gray-700 text-white"
        >
          <MessageSquare size={20} />
        </button>
      </div>
    </div>
  );
}
