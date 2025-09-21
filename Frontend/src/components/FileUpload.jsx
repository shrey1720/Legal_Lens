import React, { useState } from "react";
import {
  Paper,
  Typography,
  Button,
  Box,
  Fade,
  LinearProgress,
} from "@mui/material";
import { UploadCloud } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { storage } from "../firebase";
import { ref, uploadBytesResumable } from "firebase/storage";

const FileUpload = ({ onFileUpload }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const { mode } = useTheme();
  const isLight = mode === "light";

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      handleSubmit(selectedFile);
    }
  };

  const handleSubmit = (fileToUpload) => {
    if (!fileToUpload) {
      alert("Please select a file first.");
      return;
    }

    const fileRef = ref(storage, `data/${fileToUpload.name}`);

    setUploading(true);
    const uploadTask = uploadBytesResumable(fileRef, fileToUpload);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const currentProgress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(currentProgress);
      },
      (error) => {
        console.error(error);
        setUploading(false);
      },
      () => {
        setUploading(false);
        setProgress(0);
        onFileUpload(fileToUpload);
        setFile(null);
      }
    );
  };

  return (
    <Box
      sx={{
        mt: 8,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
      }}
    >
      <Paper
        elevation={10}
        sx={{
          p: { xs: 4, sm: 5, md: 6 },
          textAlign: "center",
          borderRadius: "26px",
          width: { xs: "95%", sm: "70%", md: "55%" },
          maxWidth: "700px",
        }}
      >
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
          <Box
            sx={{
              p: 3,
              borderRadius: "50%",
              background: isLight
                ? "linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)"
                : "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
            }}
          >
            <UploadCloud size={60} color="white" />
          </Box>
        </Box>

        <Typography
          variant="h4"
          gutterBottom
          sx={{ fontWeight: 800, color: isLight ? "#111" : "#f3f4f6" }}
        >
          Upload Your Legal Document
        </Typography>

        <Button
          variant="contained"
          component="label"
          size="large"
          startIcon={<UploadCloud />}
          disabled={uploading}
        >
          Select File
          <input type="file" hidden onChange={handleFileChange} accept=".pdf,.txt,.md" />
        </Button>

        <Fade in={!!file}>
          <Typography variant="body2" sx={{ mt: 2, fontStyle: "italic" }}>
            {file ? file.name : ""}
          </Typography>
        </Fade>

        {uploading && (
          <Box sx={{ mt: 3, width: '100%' }}>
            <LinearProgress variant="determinate" value={progress} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              Uploading... {Math.round(progress)}%
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default FileUpload;
