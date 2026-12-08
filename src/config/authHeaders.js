import axios from "axios";
import { API_URL } from "./api";

/*
 * El back pide sesión iniciada (y a veces un rol) para casi todo lo que no sea
 * mirar: agregar al carrito, inscribirse, editar productos, etc.
 * En vez de poner el token a mano en cada pedido, acá se agrega solo el header
 * "Authorization: Bearer <token>" a todo pedido que vaya al back (fetch y axios).
 * El token es el que guarda AuthContext en localStorage al iniciar sesión.
 */

const vaAlBack = (url) => typeof url === "string" && url.startsWith(API_URL);
const leerToken = () => localStorage.getItem("token");

export const instalarTokenEnPedidos = () => {
  if (window.__tokenEnPedidos) return; // ya instalado
  window.__tokenEnPedidos = true;

  // fetch
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input?.url ?? String(input);
    const token = leerToken();
    if (token && vaAlBack(url)) {
      const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
      if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
      init = { ...init, headers };
    }
    return fetchOriginal(input, init);
  };

  // axios
  axios.interceptors.request.use((config) => {
    const token = leerToken();
    if (token && vaAlBack(config.url)) {
      config.headers = config.headers || {};
      if (!config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
};
