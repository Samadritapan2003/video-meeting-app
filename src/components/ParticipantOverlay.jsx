import React from "react";
import { Subtitles, Hand } from "lucide-react";

export default function ParticipantOverlay({ participant, onToggle }) {
  const {
    id,
    isSpeaking,
    isSigning,
    sttText,
    signText,
    signTokens = [],
    showSTT,
    showSign,
  } = participant;

  const showSpeakingOverlay = isSpeaking && showSTT;
  const showSigningOverlay = isSigning && showSign;

  const isActive = showSpeakingOverlay || showSigningOverlay;

  return (
    <>
      {/* Active Border */}
      {isActive && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none z-10 transition-all duration-300"
          style={{
            boxShadow: showSigningOverlay
              ? "inset 0 0 0 2px #7c3aed"
              : "inset 0 0 0 2px #10b981",
          }}
        />
      )}

      {/* Toggle Buttons */}
      <div className="absolute top-3 right-3 flex gap-2 z-30">
        <button
          onClick={() => onToggle(id, "stt")}
          className={`p-1.5 rounded-full transition ${
            showSTT ? "bg-emerald-600" : "bg-gray-600"
          } text-white`}
        >
          <Subtitles size={14} />
        </button>

        <button
          onClick={() => onToggle(id, "sign")}
          className={`p-1.5 rounded-full transition ${
            showSign ? "bg-purple-600" : "bg-gray-600"
          } text-white`}
        >
          <Hand size={14} />
        </button>
      </div>

      {/* STT Overlay */}
      {showSpeakingOverlay && (
        <div className="absolute top-3 left-3 right-3 z-20 bg-black/80 backdrop-blur-md border border-emerald-600 rounded-lg px-4 py-2 transition-all duration-300">
          <span className="text-[10px] font-semibold uppercase bg-emerald-700 text-emerald-200 px-2 py-0.5 rounded">
            STT Live
          </span>

          <p className="text-xs text-gray-200 mt-1">
            {sttText || "listening..."}
            <span className="inline-block w-[5px] h-[11px] bg-emerald-400 ml-1 animate-pulse" />
          </p>
        </div>
      )}

      {/* SIGN Overlay + Animated Demo Box */}
      {showSigningOverlay && (
        <>
          <div className="absolute top-3 left-3 right-3 z-20 bg-black/80 backdrop-blur-md border border-purple-600 rounded-lg px-4 py-2 transition-all duration-300">
            <span className="text-[10px] font-semibold uppercase bg-purple-700 text-purple-200 px-2 py-0.5 rounded">
              Sign → Text
            </span>

            <p className="text-xs text-gray-200 mt-1">
              {signText || "detecting gestures..."}
            </p>

            {signTokens.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {signTokens.map((token, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 rounded bg-purple-900 text-purple-200 border border-purple-500"
                  >
                    {token}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Animated Demo Box */}
          <div
            className="absolute bottom-4 right-4 w-72 h-40 rounded-xl overflow-hidden shadow-2xl border border-gray-700 bg-gray-900 z-20
            transition-all duration-500 ease-out
            opacity-100 translate-y-0"
          >
            <iframe
              src="https://www.youtube.com/embed/0FcwzMq4iWg"
              title="Sign Animation"
              className="w-full h-full"
              frameBorder="0"
              allowFullScreen
            />
          </div>
        </>
      )}
    </>
  );
}
