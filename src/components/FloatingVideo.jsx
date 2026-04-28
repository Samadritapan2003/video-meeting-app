import React, { useState, useRef } from "react";
import { X, Minus } from "lucide-react";

export default function FloatingVideo({ videoUrl }) {
  const [visible, setVisible] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const [position, setPosition] = useState({ x: 40, y: 40 });
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    dragging.current = true;
    offset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragging.current) return;
    setPosition({
      x: e.clientX - offset.current.x,
      y: e.clientY - offset.current.y,
    });
  };

  const handleMouseUp = () => {
    dragging.current = false;
  };

  if (!visible) return null;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="fixed z-50"
      style={{
        right: position.x,
        bottom: position.y,
      }}
    >
      <div className="w-80 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden">

        {/* HEADER */}
        <div
          onMouseDown={handleMouseDown}
          className="flex justify-between items-center px-3 py-2 bg-gray-800 cursor-move"
        >
          <span className="text-white text-sm font-medium">
            3D Sign Animation
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMinimized(!minimized)}
              className="text-gray-400 hover:text-white"
            >
              <Minus size={16} />
            </button>
            <button
              onClick={() => setVisible(false)}
              className="text-gray-400 hover:text-red-500"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* CONTENT */}
        {!minimized && (
          <div className="bg-black">
            <iframe
              src={videoUrl}
              title="Floating Video"
              className="w-full h-48"
              frameBorder="0"
              allowFullScreen
            />
          </div>
        )}
      </div>
    </div>
  );
}
