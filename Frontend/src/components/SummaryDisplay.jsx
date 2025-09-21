// src/components/SummaryDisplay.jsx
import React from 'react';
import { Paper, Typography, Box, CircularProgress, Alert } from '@mui/material';
import { useTheme } from '../context/ThemeContext';
import DescriptionIcon from '@mui/icons-material/Description'; // For a nice touch

const SummaryDisplay = ({ summary, isLoading, error }) => {
  const { mode } = useTheme();
  const isLight = mode === 'light';

  return (
    <Box sx={{ mt: 4, width: '100%', maxWidth: '700px' }}>
      <Paper
        elevation={12} // Increased elevation for a more pronounced shadow
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: '20px', // A more standard border radius
          background: isLight
            ? 'linear-gradient(145deg, rgba(255,255,255,0.8), rgba(240,240,255,0.7))'
            : 'linear-gradient(145deg, rgba(30,41,59,0.7), rgba(15,23,42,0.8))',
          backdropFilter: 'blur(15px)',
          border: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.15)'}`,
          boxShadow: isLight
            ? '0 10px 30px -5px rgba(0, 0, 0, 0.1)'
            : '0 10px 30px -5px rgba(0, 0, 0, 0.4)',
          transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-5px)',
            boxShadow: isLight
              ? '0 15px 35px -5px rgba(0, 0, 0, 0.15)'
              : '0 15px 35px -5px rgba(0, 0, 0, 0.5)',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5 }}>
          <DescriptionIcon
            sx={{
              mr: 1.5,
              color: isLight ? 'primary.main' : 'primary.light',
              fontSize: '2rem',
            }}
          />
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, color: isLight ? 'text.primary' : 'white' }}
          >
            Document Summary
          </Typography>
        </Box>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
            <Typography sx={{ ml: 2, alignSelf: 'center' }}>
              Analyzing...
            </Typography>
          </Box>
        )}
        {error && (
          <Alert severity="error" sx={{ borderRadius: '12px' }}>
            {error}
          </Alert>
        )}
        {summary && (
          <Typography
            sx={{
              whiteSpace: 'pre-wrap',
              fontFamily: 'inherit', // More readable than monospace
              fontSize: '1rem',
              lineHeight: 1.75,
              textAlign: 'left',
              color: isLight ? 'text.secondary' : 'grey[300]',
              paddingLeft: '44px', // Align with title text
            }}
          >
            {summary}
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default SummaryDisplay;
