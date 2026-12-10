import { useState } from "react";
import { Badge, Button, HStack } from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";

function AprobarUsuario({ user, onSaved }) {
  const [guardando, setGuardando] = useState("");
  if (user.approved !== false) return null;

  const nombre = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;

  const responder = async (rechazar) => {
    if (rechazar) {
      const { isConfirmed } = await Swal.fire({
        icon: "warning",
        title: `¿Rechazar a ${nombre}?`,
        text: "La cuenta no se borra: queda como rechazada y no va a poder iniciar sesión. Si cambiás de idea, la podés aprobar después.",
        showCancelButton: true,
        confirmButtonText: "Rechazar",
        cancelButtonText: "Cancelar",
      });
      if (!isConfirmed) return;
    }

    setGuardando(rechazar ? "rechazar" : "aprobar");
    try {
      const res = await fetch(`${API_URL}/users/${user.id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rechazar ? { rejected: true } : { approved: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || "No se pudo guardar");
      if (onSaved) onSaved(data.data);
      Swal.fire({
        title: rechazar ? "Solicitud rechazada" : "Cuenta aprobada",
        text: rechazar ? `${nombre} no va a poder iniciar sesión.` : `${nombre} ya puede iniciar sesión.`,
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
    } finally {
      setGuardando("");
    }
  };

  return (
    <HStack spacing={2} flexWrap="wrap">
      <Badge colorScheme={user.rejected ? "red" : "orange"}>{user.rejected ? "Rechazado" : "Pendiente"}</Badge>
      <Button size="xs" colorScheme="green" onClick={() => responder(false)} isLoading={guardando === "aprobar"} isDisabled={!!guardando}>
        Aprobar
      </Button>
      {!user.rejected && (
        <Button size="xs" colorScheme="red" variant="outline" onClick={() => responder(true)} isLoading={guardando === "rechazar"} isDisabled={!!guardando}>
          Rechazar
        </Button>
      )}
    </HStack>
  );
}

export default AprobarUsuario;
