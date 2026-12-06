import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../config/api";

// El back no responde siempre igual: algunas rutas devuelven el array directo
// (/schedule, /activities) y otras lo envuelven en { data: [...] } (/users, /cart).
const normalizar = (json) => {
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  return [];
};

/**
 * Trae un listado del back y expone su estado.
 *   const { data, loading, error, recargar } = useListado("/users");
 *
 * - data:    siempre es un array (vacío si no hay registros)
 * - loading: true mientras se está pidiendo
 * - error:   mensaje si falló la petición, null si salió bien
 */
const useListado = (path) => {
  const [state, setState] = useState({ data: [], loading: true, error: null });

  const cargar = useCallback(
    async (signal) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const res = await fetch(`${API_URL}${path}`, { signal });

        // Varias rutas del back responden 404 cuando no hay registros:
        // eso no es un error, es un listado vacío.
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