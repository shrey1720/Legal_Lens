// src/context/ThemeContext.jsx
import React, { createContext, useContext, useState } from "react";
import { ThemeProvider as MuiThemeProvider, createTheme } from "@mui/material/styles";

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState("dark");

  const toggleTheme = () => {
    setMode((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const theme = createTheme({
    palette: {
      mode,
      ...(mode === "light"
        ? {
            background: {
              default: "#ffffff",
              paper: "#f5f5f5",
            },
            text: {
              primary: "#000000",
              secondary: "#333333",
            },
          }
        : {
            background: {
              default: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
              paper: "rgba(255, 255, 255, 0.1)",
            },
            text: {
              primary: "#ffffff",
              secondary: "#e0e0e0",
            },
          }),
    },
    typography: {
      fontFamily: "Inter, Roboto, sans-serif",
    },
  });

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
