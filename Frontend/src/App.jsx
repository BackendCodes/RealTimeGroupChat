import React from "react";
import { useEffect } from "react";
import { connectws } from "./ws";
import { useRef } from "react";
import { useState } from "react";

const App = () => {
  const timer = useRef(null);
  const socket = useRef(null);
  const [showNamePopup, setShowNamePopup] = useState(true);
  const usernameinput = useRef(null);
  const [typers, setTypers] = useState([]);
  const messageinput = useRef(null);
  const [username, setUsername] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const handleUsername = (e) => {
    e.preventDefault();
    const username = usernameinput.current.value.trim();
    if (!username) return;

    socket.current.emit("join room", username);
    setUsername(username);
    setShowNamePopup(false);
  };

  const handlemessage = () => {
    const message = messageinput.current.value;

    if (!message) return;

    socket.current.emit("chat message", message, username);
    messageinput.current.value = "";
    setText("");
  };

  useEffect(() => {
    if (text) {
      socket.current.emit("typing", username);
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => {
      socket.current.emit("stoptyping", username);
    }, 1000);

    return () => {
      clearTimeout(timer.current);
    };
  }, [text, username]);

  useEffect(() => {
    console.log("websocket connected");
    socket.current = connectws();

    socket.current.on("connect", () => {
      console.log("client is connected to the backend");

      socket.current.on("roomNotice", (username) => {
        console.log(`${username} is joined the room`);
      });

      socket.current.on("messageReceived", (messageObject) => {
        setMessages((prev) => [...prev, messageObject]);
      });

      socket.current.on("typing", (username) => {
        setTypers((prev) => {
          const isExist = prev.find((typer) => typer === username);
          if (!isExist) {
            return [...prev, username];
          }

          return prev;
        });
      });

      socket.current.on("stoptyping", (username) => [
        setTypers((prev) => {
          return prev.filter((typer) => typer != username);
        }),
      ]);
    });

    return () => {
      socket.current.off("connect");
      socket.current.off("roomNotice");
      socket.current.off("messageReceived");
      socket.current.off("typing");
      socket.current.off("stoptyping");
    };
  }, []);

  // HANDLE ENTER KEY TO SEND MESSAGE
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const message = messageinput.current.value;

      if (!message) return;

      socket.current.emit("chat message", message, username);
      messageinput.current.value = "";
      setText("");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-100 p-4 font-inter">
      {/* ENTER YOUR NAME TO START CHATTING */}
      {showNamePopup && (
        <div className="fixed inset-0 flex items-center justify-center z-40">
          <div className="bg-white rounded-xl shadow-lg max-w-md p-6">
            <h1 className="text-xl font-semibold text-black">
              Enter your name
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter your name to start chatting. This will be used to identify
            </p>
            <form onSubmit={handleUsername} className="mt-4">
              <input
                autoFocus
                ref={usernameinput}
                className="w-full border border-gray-200 rounded-md px-3 py-2 outline-green-500 placeholder-gray-400"
                placeholder="Your name (e.g. John Doe)"
              />
              <button
                type="submit"
                className="block ml-auto mt-3 px-4 py-1.5 rounded-full bg-green-500 text-white font-medium cursor-pointer"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}

      {!showNamePopup && (
        <div className="w-full max-w-2xl h-[90vh] bg-white rounded-xl shadow-md flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
            <div className="h-10 w-10 rounded-full bg-[#075E54] flex items-center justify-center text-white font-semibold">
              {username.toUpperCase()[0]}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-[#303030]">
                Realtime group chat
              </div>

              {typers.length ? <p>{typers.join(", ")} is typing...</p> : ""}
            </div>
            <div className="text-sm text-gray-500">
              Signed in as{" "}
              <span className="font-medium text-[#303030] capitalize">
                {username}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-100 flex flex-col">
            {messages.map((m) => {
              const mine = m.sender === username;

              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[78%] p-3 my-2 rounded-[18px] text-sm leading-5 shadow-sm ${
                      mine
                        ? "bg-[#DCF8C6] text-[#303030] rounded-br-2xl"
                        : "bg-white text-[#303030] rounded-bl-2xl"
                    }`}
                  >
                    {/* ✅ FIXED HERE */}
                    <div className="wrap-break-words whitespace-pre-wrap">
                      {m.text}
                    </div>

                    <div className="flex justify-between items-center mt-1 gap-16">
                      <div className="text-[11px] font-bold">{m.sender}</div>
                      <div className="text-[11px] text-gray-500 text-right">
                        {/* {formatTime(m.ts)} */}
                        12.05
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CHAT TEXTAREA */}
          <div className="px-4 py-3 border-t border-gray-200 bg-white">
            <div className="flex items-center justify-between gap-4 border border-gray-200 rounded-full">
              <input
                ref={messageinput}
                type="text"
                onKeyDown={handleKeyDown}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="w-full resize-none px-4 py-4 text-sm outline-none"
              />
              <button
                onClick={handlemessage}
                className="bg-green-500 text-white px-4 py-2 mr-2 rounded-full text-sm font-medium cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
