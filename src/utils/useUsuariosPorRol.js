import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../config/api";

export const nombreUsuario = (u) =>
  u ? [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email || "" : "";

// true mientras la lista no sirve para elegir (cargando, con error o vacía)
export const listaNoDisponible = (lista) =>
  lista.loading || !!lista.error || lista.data.length === 0;

/* Trae los usuarios de un rol ("professor", "instructor") para un selector.
    const profesores = useUsuariosPorRol("professor", isOpen);
  activo: solo pide la lista cuando es true (por ejemplo, al abrir el modal)
   devuelve { data, loading, error, recargar }
 */
const useUsuariosPorRol = (rol, activo = true) => {
  const [estado, setEstado] = useState({ data: [], loading: false, error: "" });

  const recargar = useCallback(async () => {
    setEstado({ data: [], loading: true, error: "" });
    try {
      const res = await fetch(`${API_URL}/users/role/${rol}`);

      // El back responde 404 cuando no hay ningún usuario con ese rol
      if (res.status === 404) {
        setEstado({ data: [], loading: false, error: "" });
        return;
      }
      if (!res.ok) throw new Error();

      const json = await res.json();
      const lista = (Array.isArray(json) ? json : json.data || [])
        .filter((u) => !u.banned)
        .sort((a, b) => nombreUsuario(a).localeCompare(nombreUsuario(b)));
      setEstado({ data: lista, loading: false, error: "" });
    } catch {
      setEstado({ data: [], loading: false, error: "No se pudo cargar la lista" });
    }
  }, [rol]);

  useEffect(() => {
    if (activo) recargar();
  }, [activo, recargar]);

  return { ...estado, recargar };
};

export default useUsuariosPorRol;