# Project Blueprint: Legal Document Analysis Platform

## Overview

This document outlines the plan for a React-based web application designed for legal document analysis. The application will provide a user-friendly interface for uploading legal documents, interacting with a chatbot, and viewing structured analysis results.

## Core Features

*   **Document Upload:** Users can upload legal documents (e.g., PDFs, DOCX).
*   **Chatbot:** An interactive chatbot for user queries and assistance.
*   **Automated Analysis:** The backend will analyze the document and extract key information.
*   **Results Display:** The frontend will present the analysis in a structured and easy-to-understand format.

## Frontend Development Plan

### 1. **Technology Stack**

*   **Framework:** React
*   **Routing:** `react-router-dom`
*   **Component Library:** Material-UI (MUI) for a professional and consistent look and feel.
*   **Styling:** CSS Modules and MUI's styling solution (`@emotion/styled`).
*   **Icons:** `lucide-react` for modern and clean icons.

### 2. **Project Structure**

```
/src
|-- /assets
|-- /components
|   |-- Header.jsx
|   |-- FileUpload.jsx
|   |-- Chatbot.jsx
|   |-- AnalysisResult.jsx
|-- /pages
|   |-- HomePage.jsx
|   |-- AnalysisPage.jsx
|-- App.jsx
|-- main.jsx
|-- index.css
|-- App.css
```

### 3. **Component Breakdown**

*   **`Header.jsx`:** A navigation bar with links to the Home and Analysis pages.
*   **`FileUpload.jsx`:** A component for users to drag and drop or select a document to upload.
*   **`Chatbot.jsx`:** A chat window for interacting with the legal analysis chatbot.
*   **`AnalysisResult.jsx`:** A component to display the structured analysis of the document, including:
    *   Document Title
    *   Date
    *   Parties Involved
    *   Key Issue
    *   Act/Clause Explanation
    *   Summary
    *   Risks/Obligations/Benefits
*   **`HomePage.jsx`:** The main landing page, which will feature the `FileUpload` and `Chatbot` components.
*   **`AnalysisPage.jsx`:** A dedicated page to display the `AnalysisResult` component.

### 4. **Styling and Design**

*   **Theme:** A professional and modern theme will be created using MUI's theming capabilities. The primary color palette will be based on shades of blue to convey trust and professionalism.
*   **Typography:** Clean and readable fonts will be used.
*   **Layout:** The layout will be responsive and optimized for both desktop and mobile devices.

### 5. **Execution Steps**

1.  **Install Dependencies:** Install `react-router-dom`, `@mui/material`, `@emotion/react`, `@emotion/styled`, and `lucide-react`.
2.  **Set up Routing:** Configure the routes for the `HomePage` and `AnalysisPage` in `App.jsx`.
3.  **Create Components:** Develop the individual React components as outlined above.
4.  **Style Components:** Apply styles to the components to match the design specifications.
5.  **Assemble Pages:** Combine the components to create the `HomePage` and `AnalysisPage`.
6.  **Final Touches:** Add final touches, such as animations and transitions, to enhance the user experience.

### 6. **Deployment**

*   **Backend:** Deployed the backend service using `gcloud run deploy`.
*   **Frontend:** Deployed the frontend to Firebase Hosting.

### 7. **Bug Fixes**

*   **Backend URL:** Corrected the hardcoded backend URL in the frontend to point to the deployed Cloud Run service.
*   **CORS:** Configured CORS on the Cloud Storage bucket to allow requests from the web app's domain.
*   **Firebase Storage Bucket:** Corrected the Firebase Storage bucket name in the frontend configuration.
