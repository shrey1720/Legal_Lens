// src/pages/HomePage.jsx
import React, { useState } from 'react';
import FileUpload from '../components/FileUpload';
import SummaryDisplay from '../components/SummaryDisplay';
import { Box } from '@mui/material';
import { useTheme } from '../context/ThemeContext';
import { generate } from '../api';

const HomePage = () => {
  const { mode } = useTheme();
  const isLight = mode === 'light';
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = (file) => {
    setIsLoading(true);
    setError('');
    setSummary('');

    generate({ mode: 'summarize', filename: file.name })
      .then(data => {
        const summaryText = data.summary || data.error || "Could not generate a summary for this document.";
        setSummary(summaryText.replace(/\n/g, '\n\n'));
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Summarization Error:", error);
        setError(`❌ Error generating summary: ${error.message}`);
        setIsLoading(false);
      });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: isLight 
          ? 'linear-gradient(135deg, #f0f4ff 0%, #ffffff 100%)' 
          : 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
        transition: 'background 0.5s ease-in-out',
        p: 2,
      }}
    >
      <FileUpload onFileUpload={handleFileUpload} />
      {(summary || isLoading || error) && (
        <SummaryDisplay summary={summary} isLoading={isLoading} error={error} />
      )}
    </Box>
  );
};

export default HomePage;
