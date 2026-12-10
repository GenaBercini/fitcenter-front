import { useState } from "react";
import { Badge, HStack, Switch } from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";

function EstadoUsuario({ user, onSaved }) {
  const [guardando, setGuardando] = useState(false);
  const activo = !user.disabled;

  const cambiar = async () => {
    const nombre = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: activo ? `¿Dar de baja a ${nombre}?` : `¿Volver a habilitar a ${nombre}?`,
      text: activo
        ? user.role === "client"
          ? "No va a poder iniciar sesión. Podés volver a habilitarlo cuando quieras."
          : "No va a poder iniciar sesión ni aparecer para asignarle clases, ejercicios o rutinas. Podés volver a habilitarlo cuando quieras."
        : "Va a poder iniciar sesión de nuevo.",
      showCancelButton: true,
      confirmButtonText: activo ? "Dar de baja" : "Habilitar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;

    setGuardando(true);
    try {
      const res = await fetch(`${API_URL}/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disabled: activo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || "No se pudo cambiar el estado");
      if (onSaved) onSaved(data.data);
    } catch (err) {
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
    } finally {
      setGuardando(false);
    }
  };

  if (user.approved === false) return <Badge colorScheme="gray">Inactivo</Badge>;

  return (
    <HStack spacing={3}>
      <Badge colorScheme={activo ? "green" : "red"}>{activo ? "Activo" : "De baja"}</Badge>
      <Switch colorScheme="green" isChecked={activo} isDisabled={guardando} onChange={cambiar} />
    </HStack>
  );
}

export default EstadoUsuario;
