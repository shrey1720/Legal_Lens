import React from "react";
import { Typography, Box } from "@mui/material";

function AnalysisPage() {
  return (
    <Box sx={{ p: 5, color: "white" }}>
      <Typography variant="h3" gutterBottom>
        Analysis Results
      </Typography>
      <Typography variant="body1">
        Your analysis will be displayed here once the document is processed.
      </Typography>
    </Box>
  );
}

export default AnalysisPage;
