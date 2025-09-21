import React, { useState } from "react";
import {
  Fab,
  Box,
  Paper,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import { useTheme } from "../context/ThemeContext";
import { useAppContext } from "../context/AppContext";
import { generate } from "../api"; // Import the new generate function

function Chatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const { theme } = useTheme();

  // Use state from the context
  const { messages, addMessage } = useAppContext();

  const toggleChat = () => setOpen(!open);

  const handleSend = async () => {
    if (message.trim() !== "") {
      const userMessage = { text: message, sender: "user" };
      addMessage(userMessage);
      const query = message;
      setMessage("");

      try {
        // Use the new generate function for Q&A
        const data = await generate({ mode: 'qna', query: query });

        // The backend now returns an object with an "answer" or "error" key
        const botResponse = data.answer || data.error || "Sorry, I couldn't get a response.";
        addMessage({ text: botResponse, sender: "bot" });

      } catch (error) {
        console.error("API Error:", error);
        addMessage({ text: `❌ Error: ${error.message}`, sender: "bot" });
      }
    }
  };

  return (
    <>
      {/* Floating button */}
      <Fab
        onClick={toggleChat}
        sx={{
          position: "fixed",
          bottom: 20,
          right: 20,
          background:
            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        {open ? <CloseIcon /> : <ChatIcon />}
      </Fab>

      {/* Chat window */}
      {open && (
        <Paper
          sx={{
            position: "fixed",
            bottom: 90,
            right: 20,
            width: { xs: "90%", sm: "320px" },
            height: "420px",
            borderRadius: "20px",
            display: "flex",
            flexDirection: "column",
            zIndex: 1300, // Ensure it's above other elements
          }}
        >
          {/* Header */}
          <Box
            sx={{
              p: 2,
              background:
                "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              borderTopLeftRadius: "20px",
              borderTopRightRadius: "20px",
            }}
          >
            <Typography variant="subtitle1">
              AI Legal Assistant
            </Typography>
          </Box>

          {/* Messages */}
          <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
            {messages.map((msg, i) => (
              <Box
                key={i}
                sx={{
                  textAlign: msg.sender === 'user' ? 'right' : 'left',
                  mb: 1,
                }}
              >
                <Paper
                  elevation={2}
                   sx={{
                     display: 'inline-block',
                     px: 2,
                     py: 1,
                     borderRadius: msg.sender === 'user' ? '20px 20px 5px 20px' : '20px 20px 20px 5px',
                     bgcolor: msg.sender === 'user' ? 'primary.main' : 'background.paper',
                     color: msg.sender === 'user' ? 'primary.contrastText' : 'text.primary',
                   }}
                >
                  <Typography variant="body2">{msg.text}</Typography>
                </Paper>
              </Box>
            ))}
          </Box>

          {/* Input */}
          <Box sx={{ p: 1, display: "flex" }}>
            <TextField
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              size="small"
              fullWidth
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <IconButton onClick={handleSend} disabled={!message.trim()}>
              <SendIcon />
            </IconButton>
          </Box>
        </Paper>
      )}
    </>
  );
}

export default Chatbot;
