import { useState } from "react";
import { Button } from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";
import { membresiaActiva } from "../../utils/membresia";

function BajaMembresia({ user, onSaved }) {
  const [guardando, setGuardando] = useState(false);
  if (!membresiaActiva(user)) return null;

  const darDeBaja = async () => {
    const nombre = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: `¿Dar de baja la membresía de ${nombre}?`,
      text: `Pierde el plan ${user.membershipType} desde ahora y no se le vuelve a cobrar. Los días que quedan no se devuelven.`,
      showCancelButton: true,
      confirmButtonText: "Dar de baja",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#E53E3E",
    });
    if (!isConfirmed) return;

    setGuardando(true);
    try {
      const res = await fetch(`${API_URL}/users/${user.id}/membership/cancel`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || "No se pudo dar de baja");
      if (onSaved) onSaved(data.data);
    } catch (err) {
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Button size="xs" colorScheme="red" variant="outline" onClick={darDeBaja} isLoading={guardando}>
      Dar de baja
    </Button>
  );
}

export default BajaMembresia;
