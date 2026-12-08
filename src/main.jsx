import React from "react";
import { createRoot } from "react-dom/client";
import { ChakraProvider } from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/cartContext.jsx";
import customTheme from "./utils/theme.js";
import "./index.css";
import App from "./App.jsx";
import { instalarTokenEnPedidos } from "./config/authHeaders.js";

// Agrega el token de sesión a todos los pedidos al back
instalarTokenEnPedidos();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ChakraProvider theme={customTheme}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ChakraProvider>
  </React.StrictMode>
);
