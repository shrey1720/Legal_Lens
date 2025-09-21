import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CssBaseline, Box } from "@mui/material";

import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import AnalysisPage from "./pages/AnalysisPage";
import Chatbot from "./components/Chatbot";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AppProvider } from "./context/AppContext.jsx";

function App() {
  return (
    <AppProvider>
      <Box
        sx={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, rgb(21, 39, 72), rgb(33, 60, 107), rgb(64, 12, 121))",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <CssBaseline />
        <BrowserRouter>
          <Routes>
            {/* Default route → redirect to login */}
            <Route path="/" element={<Navigate to="/login" />} />

            {/* Auth pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected pages (with header) */}
            <Route
              path="/home"
              element={
                <>
                  <Header />
                  <HomePage />
                </>
              }
            />
            <Route
              path="/analysis"
              element={
                <>
                  <Header />
                  <AnalysisPage />
                </>
              }
            />
          </Routes>

          {/* ✅ Floating Chatbot is always visible across pages */}
          <Chatbot />
        </BrowserRouter>
      </Box>
    </AppProvider>
  );
}

export default App;
