import "./i18n/index.js";
import "./utils/leafletSetup.js";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { PWAProvider } from "./context/PWAContext.jsx";
import "./index.css";
import "./styles/role-themes.css";
import "./styles/citizen-portal.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PWAProvider>
          <App />
        </PWAProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);