import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "./app.js";
import App from "../src/App.jsx";

import "../styles/style.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Elemen root tidak ditemukan.");
}

createRoot(rootElement).render(
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(
      BrowserRouter,
      null,
      React.createElement(
        AuthProvider,
        null,
        React.createElement(App)
      )
    )
  )
);
