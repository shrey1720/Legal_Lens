import React from "react";
import { Paper, Typography } from "@mui/material";
import "./FileUpload.css";

function AnalysisResult() {
  return (
    <Paper className="glass-card">
      <Typography variant="h5">Document Analysis</Typography>
      <Typography variant="body1" sx={{ mt: 2 }}>
        ✅ Key clauses detected <br />
        ⚖️ Risk assessment complete <br />
        📊 Summary generated
      </Typography>
    </Paper>
  );
}

export default AnalysisResult;
