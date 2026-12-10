import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../config/api";

const normalizar = (json) => {
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  return [];
};

const useListado = (path) => {
  const [state, setState] = useState({ data: [], loading: true, error: null });

  const cargar = useCallback(
    async (signal) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const res = await fetch(`${API_URL}${path}`, { signal });

        if (res.status === 404) {
          setState({ data: [], loading: false, error: null });
          return;
        }
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);

        const json = await res.json();
        setState({ data: normalizar(json), loading: false, error: null });
      } catch (err) {
        if (err.name === "AbortError") return;
        setState({
          data: [],
          loading: false,
          error: err.message || "No se pudo conectar con el servidor",
        });
      }
    },
    [path]
  );

  useEffect(() => {
    const controller = new AbortController();
    cargar(controller.signal);
    return () => controller.abort();
  }, [cargar]);

  const recargar = useCallback(() => cargar(), [cargar]);

  return { ...state, recargar };
};

export default useListado;