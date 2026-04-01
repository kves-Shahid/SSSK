import React, { useState, useRef, useEffect } from "react";
import { getAiAnswer } from "../services/aiService";

const AIChatWidget = ({ contextData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      text: "Hi! I'm your course AI assistant. Ask me anything about this course!",
      isAi: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { text: userMsg, isAi: false }]);
    setInput("");
    setIsLoading(true);

    try {
      // Call the AI Service with the context passed from the parent page
      const response = await getAiAnswer(userMsg, contextData);
      setMessages((prev) => [...prev, { text: response.answer, isAi: true }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          text: "Sorry, I'm having trouble connecting right now.",
          isAi: true,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Styles for the floating widget
  const widgetStyle = {
    position: "fixed",
    bottom: "30px",
    right: "30px",
    zIndex: 9999,
  };

  const chatBoxStyle = {
    width: "350px",
    height: "500px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 5px 25px rgba(0,0,0,0.2)",
    borderRadius: "12px",
    overflow: "hidden",
    backgroundColor: "#fff",
    marginBottom: "15px",
    border: "1px solid #e0e0e0",
  };

  const buttonStyle = {
    width: "60px",
    height: "60px",
    borderRadius: "30px",
    backgroundColor: "#0d6efd",
    border: "none",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 10px rgba(13,110,253,0.3)",
    transition: "transform 0.2s",
    float: "right",
  };

  return (
    <div style={widgetStyle}>
      {isOpen && (
        <div style={chatBoxStyle}>
          {/* Header */}
          <div className="bg-primary text-white p-3 d-flex justify-content-between align-items-center">
            <h6 className="m-0">
              <i className="bi bi-robot me-2"></i>Course AI Assistant
            </h6>
            <button
              className="btn-close btn-close-white"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              style={{ fontSize: "12px" }}
            ></button>
          </div>

          {/* Chat History */}
          <div
            className="flex-grow-1 p-3"
            style={{ overflowY: "auto", backgroundColor: "#f8f9fa" }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`mb-3 d-flex ${msg.isAi ? "justify-content-start" : "justify-content-end"}`}
              >
                <div
                  className={`p-2 rounded ${
                    msg.isAi
                      ? msg.isError
                        ? "bg-danger text-white"
                        : "bg-white border"
                      : "bg-primary text-white"
                  }`}
                  style={{ maxWidth: "85%", wordWrap: "break-word" }}
                >
                  <small style={{ whiteSpace: "pre-wrap" }}>{msg.text}</small>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="d-flex justify-content-start mb-3">
                <div className="bg-white border p-2 rounded">
                  <small className="text-muted">
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    ></span>
                    AI is typing...
                  </small>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-2 bg-white border-top">
            <form onSubmit={handleSend} className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ask about the course..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={isLoading || !input.trim()}
                style={{ minWidth: "38px" }}
                aria-label="Send message"
              >
                <i className="bi bi-send"></i>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        style={buttonStyle}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        aria-label={isOpen ? "Close AI Chat" : "Open AI Chat"}
      >
        <i
          className={`bi ${isOpen ? "bi-x-lg" : "bi-chat-dots-fill"} fs-4`}
        ></i>
      </button>
    </div>
  );
};

export default AIChatWidget;
