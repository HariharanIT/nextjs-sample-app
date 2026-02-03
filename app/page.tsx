"use client";

import { useEffect, useState, useRef } from "react";

// Type definitions
type AgoraAppBuilderSDK = {
  login: (token: string) => void;
  customize: (config: Record<string, unknown>) => void;
  joinRoom: (roomId: string, userId: string) => void;
};

type AgoraAppBuilderType = typeof window & {
  AgoraAppBuilder?: {
    default?: AgoraAppBuilderSDK;
  };
};

// Constants
const TOKENS = {
  USER_1:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdXRoZW50aWNhdGlvbl90eXBlIjoxLCJhcHBfaWQiOiI5MDU0YzZhZGY1Zjk0YjA4YjFhMGIyODA4OGJjMTM1MyIsInVzZXJfaWQiOiJjLTFiMGY5YWVhLTg4NjYtNDY1ZS1iOWFhLWRlY2RjZDE0MGNhMCIsInByb2plY3RfaWQiOiJja3Z0NnM5MHAxNzU0MDBpZGswczdyYTFzNHMiLCJleHAiOjE3NzAzNTQ0MDh9.tBV75Da3LiJN40NG6PIgYReN-Y7rL7ozUIoQmi-WTPQ",
  USER_2:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdXRoZW50aWNhdGlvbl90eXBlIjoxLCJhcHBfaWQiOiI5MDU0YzZhZGY1Zjk0YjA4YjFhMGIyODA4OGJjMTM1MyIsInVzZXJfaWQiOiJjLTA3ZTIwMGY5LWFjOTUtNDZmZi05OWY2LWZhOWRlN2E2ZDdkMiIsInByb2plY3RfaWQiOiJja3Z0NnM5MHAxNzU0MDBpZGswczdyYTFzNHMiLCJleHAiOjE3NzAzNTQ0MjV9.xNztsIvSmoZaxgVisiSnf46GHUGuVna-5HQpCHXOtiQ",
};

const ROOMS = {
  ROOM_1: {
    id: "938971b3-5fc9-46cf-9120-7b178af97f64",
    userId: "user1",
  },
  ROOM_2: {
    id: "e4ba7700-cfc4-4a49-aa5a-9c05e8f9ab13",
    userId: "user2",
  },
} as const;

export default function Home() {
  const [sdkError, setSdkError] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSdkLoaded, setIsSdkLoaded] = useState(false);
  const sdkRef = useRef<Window | null>(null);

  // Helper function to get SDK instance
  const getSDK = (): AgoraAppBuilderSDK | null => {
    if (!sdkRef.current) {
      return null;
    }

    const win = sdkRef.current as unknown as AgoraAppBuilderType;
    return win.AgoraAppBuilder?.default || null;
  };

  const handleLogin = (token: string) => {
    const sdk = getSDK();
    if (!sdk) {
      console.error("SDK not loaded yet");
      return;
    }

    sdk.login(token);
    console.log("Logged in successfully");
    setIsLoggedIn(true);
  };

  const handleJoinRoom = (roomId: string, userId: string) => {
    const sdk = getSDK();
    if (!sdk) {
      console.error("SDK not loaded yet");
      return;
    }

    sdk.joinRoom(roomId, userId);
    console.log(`Joining room ${roomId} as ${userId}`);
  };

  // Load SDK script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "/app-builder-web-sdk.var.js";
    script.async = true;

    script.onload = () => {
      console.log("Agora SDK loaded");

      const win = window as AgoraAppBuilderType;
      sdkRef.current = win as unknown as Window;

      const sdk = win.AgoraAppBuilder?.default;
      if (sdk) {
        sdk.customize({});
        setIsSdkLoaded(true);
      }
    };

    script.onerror = (e) => {
      console.error("Failed to load Agora SDK", e);
      setSdkError(true);
    };

    document.head.appendChild(script);
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      {sdkError && (
        <div className="text-red-500 text-lg font-semibold">
          Error loading Agora SDK
        </div>
      )}

      {!isLoggedIn && isSdkLoaded && !sdkError && (
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-2xl font-bold mb-4">Select User to Login</h1>
          <div className="flex gap-4">
            <button
              onClick={() => handleLogin(TOKENS.USER_1)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold shadow-lg"
            >
              Login as User 1
            </button>
            <button
              onClick={() => handleLogin(TOKENS.USER_2)}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold shadow-lg"
            >
              Login as User 2
            </button>
          </div>
        </div>
      )}

      {!isSdkLoaded && !sdkError && (
        <div className="text-gray-600">Loading SDK...</div>
      )}

      {isLoggedIn && (
        <div className="w-full flex flex-col items-center gap-4">
          <div className="flex gap-4 mb-4">
            <button
              onClick={() =>
                handleJoinRoom(ROOMS.ROOM_1.id, ROOMS.ROOM_1.userId)
              }
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold shadow-lg"
            >
              Join Room 1
            </button>
            <button
              onClick={() =>
                handleJoinRoom(ROOMS.ROOM_2.id, ROOMS.ROOM_2.userId)
              }
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold shadow-lg"
            >
              Join Room 2
            </button>
          </div>
          {/* @ts-ignore - Custom web component */}
          <app-builder />
        </div>
      )}
    </main>
  );
}
