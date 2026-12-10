import { useState } from "react";
import { Badge, Button, HStack } from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";

// Profesores e instructores que se registraron solos y esperan que un admin los habilite
function AprobarUsuario({ user, onSaved }) {
  const [aprobando, setAprobando] = useState(false);
  if (user.approved !== false) return null;

  const aprobar = async () => {
    setAprobando(true);
    try {
      const res = await fetch(`${API_URL}/users/${user.id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || "No se pudo aprobar");
      if (onSaved) onSaved(data.data);
      Swal.fire({
        title: "Cuenta aprobada",
        text: `${user.first_name || user.email} ya puede iniciar sesión.`,
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
    } finally {
      setAprobando(false);
    }
  };

  return (
    <HStack spacing={2}>
      <Badge colorScheme="orange">Pendiente</Badge>
      <Button size="sm" colorScheme="green" onClick={aprobar} isLoading={aprobando}>
        Aprobar
      </Button>
    </HStack>
  );
}

export default AprobarUsuario;
