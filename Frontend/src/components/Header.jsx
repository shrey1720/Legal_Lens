import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
} from "@mui/material";
import { useTheme } from "../context/ThemeContext";
import Brightness4Icon from "@mui/icons-material/Brightness4"; // Moon
import Brightness7Icon from "@mui/icons-material/Brightness7"; // Sun
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

function Header() {
  const { mode, toggleTheme } = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    handleMenuClose();
    navigate("/login");
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background:
          mode === "dark"
            ? "linear-gradient(135deg,rgb(15, 6, 47),rgb(15, 13, 42),rgb(59, 37, 137))"
            : "#ffffff",
        color: mode === "dark" ? "white" : "black",
        borderBottom: "1px solid rgba(0,0,0,0.1)",
      }}
    >
      <Toolbar>
        {/* Logo / Title */}
        <Typography
          variant="h6"
          sx={{
            flexGrow: 1,
            fontWeight: "bold",
            color: mode === "dark" ? "white" : "black",
          }}
        >
          Legal Lens
        </Typography>

        {/* Navigation + Theme Toggle + Profile */}
        <Box display="flex" alignItems="center" gap={2}>
          <Button sx={{ color: mode === "dark" ? "white" : "black" }} href="/home">
            Home
          </Button>
          <Button sx={{ color: mode === "dark" ? "white" : "black" }} href="/analysis">
            Analysis
          </Button>

          {/* Theme Toggle */}
          <IconButton onClick={toggleTheme}>
            {mode === "dark" ? (
              <Brightness7Icon sx={{ color: "white" }} />
            ) : (
              <Brightness4Icon sx={{ color: "black" }} />
            )}
          </IconButton>

          {/* Profile Avatar */}
          {user ? (
            <>
              <IconButton onClick={handleMenuOpen}>
                <Avatar sx={{ bgcolor: "#4a3aff" }}>
                  {user.email[0].toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem disabled>{user.email}</MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>Sign Out</MenuItem>
              </Menu>
            </>
          ) : (
            <Button
              sx={{ color: mode === "dark" ? "white" : "black" }}
              href="/login"
            >
              Login
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
