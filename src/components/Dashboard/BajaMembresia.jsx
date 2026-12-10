import { useState } from "react";
import { Button, Text, VStack } from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";
import { membresiaActiva } from "../../utils/membresia";

const fecha = (d) => new Date(d).toLocaleDateString("es-AR");

function BajaMembresia({ user, onSaved, propia = false }) {
  const [guardando, setGuardando] = useState(false);
  if (!membresiaActiva(user)) return null;

  const vence = fecha(user.membershipEndDate);
  const cancelada = !!user.membershipCancelled;

  const cambiar = async () => {
    const nombre = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;
    const { isConfirmed } = await Swal.fire({
      icon: cancelada ? "question" : "warning",
      title: cancelada
        ? "¿Reactivar la membresía?"
        : propia
          ? "¿Dar de baja tu membresía?"
          : `¿Dar de baja la membresía de ${nombre}?`,
      text: cancelada
        ? `Se va a volver a cobrar cada mes a partir del ${vence}.`
        : `El plan ${user.membershipType} sigue activo hasta el ${vence}, porque ese mes ya está pago. Después no se renueva ni se vuelve a cobrar.`,
      showCancelButton: true,
      confirmButtonText: cancelada ? "Reactivar" : "Dar de baja",
      cancelButtonText: "Volver",
      confirmButtonColor: cancelada ? "#3182CE" : "#E53E3E",
    });
    if (!isConfirmed) return;

    setGuardando(true);
    try {
      const accion = cancelada ? "resume" : "cancel";
      const res = await fetch(`${API_URL}/users/${user.id}/membership/${accion}`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || "No se pudo actualizar la membresía");
      if (onSaved) onSaved(data.data);
    } catch (err) {
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
      const res = await fetch(`${API_URL}/users/${user.id}`, { credentials: "include" }).catch(() => null);
      const actual = res?.ok ? await res.json().catch(() => null) : null;
      if (actual?.data && onSaved) onSaved(actual.data);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <VStack align="start" spacing={1}>
      {cancelada && (
        <Text fontSize="xs" color="red.500">
          Se da de baja el {vence}
        </Text>
      )}
      <Button
        size="xs"
        colorScheme={cancelada ? "blue" : "red"}
        variant="outline"
        onClick={cambiar}
        isLoading={guardando}
      >
        {cancelada ? "Reactivar" : "Dar de baja"}
      </Button>
    </VStack>
  );
}

export default BajaMembresia;
