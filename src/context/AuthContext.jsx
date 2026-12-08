import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { API_URL } from "../config/api";

const AuthContext = createContext();

const RUTA_POR_ROL = {
  admin: "/dashboard",
  instructor: "/instructor",
  professor: "/professor",
  client: "/home",
};

/**
 * Lee lo que deja Supabase en la URL al volver de Google o de un link del mail:
 *  - éxito: #access_token=...  (con &type=signup o &type=magiclink si viene del mail)
 *  - error: #error=...&error_code=...&error_description=...  (a veces en ?error=...)
 */
const leerRetornoDeSupabase = () => {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(window.location.search);
  const access_token = hash.get("access_token");
  const error = hash.get("error") || query.get("error");
  if (!access_token && !error) return null;
  return {
    access_token,
    tipo: hash.get("type"),
    error,
    errorCode: hash.get("error_code") || query.get("error_code"),
    errorDescription: hash.get("error_description") || query.get("error_description"),
  };
};

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  const openAuthModal = () => setAuthModalOpen(true);
  const closeAuthModal = () => setAuthModalOpen(false);

  const updateUser = (userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      localStorage.removeItem("user");
    }
  };

  const guardarSesion = (token, userData) => {
    if (token) localStorage.setItem("token", token);
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
    }
  };

  /**
   * Inicia sesión con el token que devuelve Supabase (Google o link del mail).
   * El back busca al usuario y, si entra con Google por primera vez, lo crea como cliente.
   */
  const loginConToken = async (token) => {
    const res = await fetch(`${API_URL}/users/auth/google/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token }),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(result.message || result.error || "No se pudo iniciar sesión");
    }
    guardarSesion(result.token || token, result.data);
    return result;
  };

  // Al volver de Google o del link del mail
  const procesarRetorno = async (retorno) => {
    if (retorno.error) {
      const vencido = retorno.errorCode === "otp_expired";
      Swal.fire({
        icon: "error",
        title: vencido ? "El link ya no es válido" : "No se pudo iniciar sesión",
        text: vencido
          ? "El link del mail venció o ya se usó. Iniciá sesión con tu email y contraseña: si todavía no confirmaste la cuenta, vas a poder pedir otro mail."
          : retorno.errorDescription || "Probá de nuevo en unos minutos.",
      });
      return;
    }

    try {
      const { data: usuario, nuevo } = await loginConToken(retorno.access_token);
      const desdeMail = ["signup", "magiclink", "invite"].includes(retorno.tipo);
      Swal.fire({
        icon: "success",
        title: desdeMail ? "¡Cuenta confirmada!" : nuevo ? "¡Bienvenido a FitCenter!" : "¡Sesión iniciada!",
        text: desdeMail
          ? "Tu email quedó confirmado y ya iniciaste sesión."
          : nuevo
            ? "Creamos tu cuenta con Google."
            : "Entraste con tu cuenta de Google.",
        timer: 2200,
        showConfirmButton: false,
      });
      const destino = RUTA_POR_ROL[usuario?.role];
      if (destino) navigate(destino);
    } catch (err) {
      Swal.fire({ icon: "error", title: "No se pudo iniciar sesión", text: err.message });
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        // Sin token no hay sesión que revisar: así no aparece un 401 en la consola
        // cada vez que entra alguien sin loguearse
        if (!token) {
          localStorage.removeItem("user");
          setUser(null);
          return;
        }
        const headers = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`${API_URL}/users/session`, {
          credentials: "include",
          headers,
        });

        if (!res.ok) {
          if (res.status === 401) {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            setUser(null);
          }
          return;
        }

        const data = await res.json();
        if (data?.data) {
          setUser(data.data);
          localStorage.setItem("user", JSON.stringify(data.data));
          if (data.token) {
            localStorage.setItem("token", data.token);
          }
        }
      } catch (err) {
        console.error("Error al obtener sesión:", err);
      } finally {
        setLoading(false);
      }
    };

    // Si venimos de Google o del mail, primero se procesa eso (y no se revisa la sesión
    // vieja en paralelo, que podía borrar la sesión recién iniciada)
    const retorno = leerRetornoDeSupabase();
    if (retorno) {
      window.history.replaceState(null, "", window.location.pathname);
      procesarRetorno(retorno).finally(() => setLoading(false));
      return;
    }
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Se mantiene por compatibilidad: inicia sesión con el token de Google
  const signInWithGoogle = async (token) => {
    setLoading(true);
    try {
      const result = await loginConToken(token);
      return result.data;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    setLoading(true);
    try {
      if (!email || !password) {
        throw new Error("Por favor, complete todos los campos");
      }
      const res = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        const error = new Error(result.msg || result.message || "Error al iniciar sesión");
        error.code = result.code; // "email_not_confirmed" si falta confirmar el mail
        throw error;
      }
      guardarSesion(result.token, result.data);
      return result.data;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Registra la cuenta. NO inicia sesión: primero hay que confirmar el email
   * con el link que manda el back. Devuelve { msg, data, warnings }.
   */
  const signUp = async (userData) => {
    setLoading(true);
    try {
      if (!userData.email || !userData.password) {
        throw new Error("Por favor, complete todos los campos");
      }
      const res = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(userData),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        const error = new Error(result.message || result.msg || "Error al registrarse");
        error.errors = result.errors; // errores campo por campo, si los hay
        throw error;
      }
      return result;
    } finally {
      setLoading(false);
    }
  };

  // Pide otro mail para confirmar la cuenta
  const resendConfirmation = async (email) => {
    const res = await fetch(`${API_URL}/users/register/resend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(result.message || "No se pudo reenviar el mail");
    return result.msg;
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await fetch(`${API_URL}/users/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        updateUser,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        resendConfirmation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);