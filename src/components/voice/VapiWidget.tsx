"use client";

import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { vapi } from "@/lib/vapi";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

const WAVE_HEIGHTS = ["28%", "46%", "62%", "40%", "34%"];
const GOODBYE_PATTERN =
  /\b(goodbye|good bye|bye for now|have a good day|have a great day|talk to you later|talk soon)\b/i;
const TAKE_CARE_PATTERN = /\btake care\b(?!\s+of)/i;
const BYE_PATTERN = /\bbye\b/i;

function isAssistantGoodbye(content: string) {
  const text = content.trim();
  if (!text) return false;
  if (GOODBYE_PATTERN.test(text) || TAKE_CARE_PATTERN.test(text)) return true;
  return BYE_PATTERN.test(text) && text.length <= 80;
}

function getCallErrorMessage(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error ?? "");

  const normalized = message.toLowerCase();

  if (
    normalized.includes("permission") ||
    normalized.includes("notallowed") ||
    normalized.includes("microphone")
  ) {
    return "Microphone access is needed to start the call. Allow the microphone, then try again.";
  }

  if (
    normalized.includes("assistant") ||
    !process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID
  ) {
    return "The voice assistant is not available right now. Please try again in a moment.";
  }

  return "The call could not start. Check your microphone and try again.";
}

function VapiWidget() {
  const [callActive, setCallActive] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [callEnded, setCallEnded] = useState(false);
  const [callError, setCallError] = useState<string | null>(null);

  const { user, isLoaded } = useUser();
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const pendingHangupRef = useRef(false);
  const hangupTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // auto-scroll for messages
  useEffect(() => {
    if (messages.length > 0 && messageContainerRef.current) {
      messageContainerRef.current.scrollTop =
        messageContainerRef.current.scrollHeight;
    }
  }, [messages.length]);

  // setup event listeners for VAPI
  useEffect(() => {
    const clearHangupTimeout = () => {
      if (hangupTimeoutRef.current) {
        clearTimeout(hangupTimeoutRef.current);
        hangupTimeoutRef.current = null;
      }
    };

    const hangUpAfterGoodbye = () => {
      if (!pendingHangupRef.current) return;
      pendingHangupRef.current = false;
      clearHangupTimeout();
      vapi.stop();
    };

    const handleCallStart = () => {
      pendingHangupRef.current = false;
      clearHangupTimeout();
      setConnecting(false);
      setCallActive(true);
      setCallEnded(false);
      setCallError(null);
    };

    const handleCallEnd = () => {
      pendingHangupRef.current = false;
      clearHangupTimeout();
      setCallActive(false);
      setConnecting(false);
      setIsSpeaking(false);
      setCallEnded(true);
    };

    const handleSpeechStart = () => {
      setIsSpeaking(true);
    };

    const handleSpeechEnd = () => {
      setIsSpeaking(false);
      hangUpAfterGoodbye();
    };

    const handleMessage = (message: any) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const newMessage = { content: message.transcript, role: message.role };
        setMessages((prev) => [...prev, newMessage]);

        if (
          message.role === "assistant" &&
          isAssistantGoodbye(message.transcript)
        ) {
          pendingHangupRef.current = true;
          clearHangupTimeout();
          hangupTimeoutRef.current = setTimeout(() => {
            hangUpAfterGoodbye();
          }, 2500);
        }
      }
    };

    const handleError = (error: any) => {
      setConnecting(false);
      setCallActive(false);
      setIsSpeaking(false);
      setCallError(getCallErrorMessage(error));
    };

    vapi
      .on("call-start", handleCallStart)
      .on("call-end", handleCallEnd)
      .on("speech-start", handleSpeechStart)
      .on("speech-end", handleSpeechEnd)
      .on("message", handleMessage)
      .on("error", handleError);

    // cleanup event listeners on unmount
    return () => {
      pendingHangupRef.current = false;
      if (hangupTimeoutRef.current) {
        clearTimeout(hangupTimeoutRef.current);
        hangupTimeoutRef.current = null;
      }
      vapi
        .off("call-start", handleCallStart)
        .off("call-end", handleCallEnd)
        .off("speech-start", handleSpeechStart)
        .off("speech-end", handleSpeechEnd)
        .off("message", handleMessage)
        .off("error", handleError);
    };
  }, []);

  const toggleCall = async () => {
    if (callActive) vapi.stop();
    else {
      try {
        setConnecting(true);
        setMessages([]);
        setCallEnded(false);
        setCallError(null);

        if (!process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID) {
          throw new Error("Missing assistant");
        }

        await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
      } catch (error) {
        setConnecting(false);
        setCallError(getCallErrorMessage(error));
      }
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 flex flex-col overflow-hidden pb-20">
      {/* TITLE */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-mono">
          <span>Talk to Your </span>
          <span className="text-primary uppercase">AI Dental Assistant</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Have a voice conversation with our AI assistant for general dental
          guidance
        </p>
      </div>

      {/* VIDEO CALL AREA */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* AI ASSISTANT CARD */}

        <Card className="bg-card/90 backdrop-blur-sm border border-border overflow-hidden relative">
          <div className="aspect-video flex flex-col items-center justify-center p-6 relative">
            {/* AI VOICE ANIMATION */}
            <div
              className={`absolute inset-0 ${
                isSpeaking ? "opacity-30" : "opacity-0"
              } transition-opacity duration-300`}
            >
              {/* voice wave animation when speaking */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-center items-center h-20">
                {WAVE_HEIGHTS.map((height, i) => (
                  <div
                    key={height}
                    className={`mx-1 h-16 w-1 bg-primary rounded-full ${
                      isSpeaking ? "animate-sound-wave" : ""
                    }`}
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      height: isSpeaking ? height : "5%",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* AI PORTRAIT */}
            <div className="relative size-32 mb-4">
              <div
                className={`absolute inset-0 bg-primary opacity-10 rounded-full blur-lg ${
                  isSpeaking ? "animate-pulse" : ""
                }`}
              />

              <div className="relative w-full h-full rounded-full bg-card flex items-center justify-center border border-border overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-primary/5"></div>
                <Image
                  src="/hero.png"
                  alt="AI Dental Assistant"
                  width={128}
                  height={160}
                  className="w-24 h-auto object-contain"
                />
              </div>
            </div>

            <h2 className="text-xl font-bold text-foreground">Dental Pro AI</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Dental Assistant
            </p>

            {/* SPEAKING INDICATOR */}
            <div
              className={`mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border ${
                isSpeaking ? "border-primary" : ""
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  isSpeaking ? "bg-primary animate-pulse" : "bg-muted"
                }`}
              />

              <span className="text-xs text-muted-foreground">
                {isSpeaking
                  ? "Speaking..."
                  : callActive
                    ? "Listening..."
                    : callEnded
                      ? "Call ended"
                      : "Waiting..."}
              </span>
            </div>
          </div>
        </Card>

        {/* USER CARD */}
        <Card
          className={`bg-card/90 backdrop-blur-sm border overflow-hidden relative`}
        >
          <div className="aspect-video flex flex-col items-center justify-center p-6 relative">
            {/* User Image */}
            <div className="relative size-32 mb-4">
              <Image
                src={user?.imageUrl!}
                alt="User"
                width={128}
                height={128}
                className="size-full object-cover rounded-full"
              />
            </div>

            <h2 className="text-xl font-bold text-foreground">You</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {user
                ? (user.firstName + " " + (user.lastName || "")).trim()
                : "Guest"}
            </p>

            {/* User Ready Text */}
            <div
              className={`mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-card border`}
            >
              <div className={`w-2 h-2 rounded-full bg-muted`} />
              <span className="text-xs text-muted-foreground">Ready</span>
            </div>
          </div>
        </Card>
      </div>

      {/* MESSAGE CONTAINER */}
      {messages.length > 0 && (
        <div
          ref={messageContainerRef}
          className="w-full bg-card/90 backdrop-blur-sm border border-border rounded-xl p-4 mb-8 h-64 overflow-y-auto transition-all duration-300 scroll-smooth"
        >
          <div className="space-y-3">
            {messages.map((msg, index) => (
              <div
                key={`${msg.role}-${index}-${msg.content}`}
                className="message-item animate-in fade-in duration-300"
              >
                <div className="font-semibold text-xs text-muted-foreground mb-1">
                  {msg.role === "assistant" ? "Dental Pro AI" : "You"}:
                </div>
                <p className="text-foreground">{msg.content}</p>
              </div>
            ))}

            {callEnded && (
              <div className="message-item animate-in fade-in duration-300">
                <div className="font-semibold text-xs text-primary mb-1">
                  System:
                </div>
                <p className="text-foreground">
                  Call ended. Thank you for using Dental Pro AI!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {callError && (
        <div className="w-full mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-foreground">
          {callError}
        </div>
      )}

      {/* CALL CONTROLS */}
      <div className="w-full flex justify-center gap-4">
        <Button
          className={`w-44 text-xl rounded-3xl ${
            callActive
              ? "bg-destructive hover:bg-destructive/90"
              : "bg-primary hover:bg-primary/90"
          } text-white relative`}
          onClick={toggleCall}
          disabled={connecting}
        >
          {connecting && (
            <span className="absolute inset-0 rounded-full animate-ping bg-primary/50 opacity-75"></span>
          )}

          <span>
            {callActive
              ? "End Call"
              : connecting
                ? "Connecting..."
                : callEnded
                  ? "Call Again"
                  : "Start Call"}
          </span>
        </Button>
      </div>
    </div>
  );
}

export default VapiWidget;
