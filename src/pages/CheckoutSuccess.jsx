import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import ResultadoPago from "../components/Checkout/ResultadoPago";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/cartContext";
import { API_URL } from "../config/api";

export default function CheckoutSuccess() {
  const { pathname } = useLocation();
  const esMembresia = pathname.startsWith("/membership");
  const { user, updateUser } = useAuth();
  const { fetchActiveCart } = useCart();

  useEffect(() => {
    if (!user?.id) return;
    if (!esMembresia) {
      fetchActiveCart();
      return;
    }
    // Stripe avisa el pago al back por su cuenta: se vuelve a pedir el usuario
    // para que la membresía nueva aparezca sin recargar
    const actualizarUsuario = async () => {
      try {
        const res = await fetch(`${API_URL}/users/session`, { credentials: "include" });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.data) updateUser(data.data);
      } catch {
        // si falla, se actualiza la próxima vez que entre
      }
    };
    actualizarUsuario();
    const reintento = setTimeout(actualizarUsuario, 4000);
    return () => clearTimeout(reintento);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esMembresia, user?.id]);

  return esMembresia ? (
    <ResultadoPago
      icono={FaCheckCircle}
      colorIcono="green.400"
      titulo="¡Pago exitoso!"
      texto="Tu membresía ya está activa. Ya podés anotarte a los turnos y a las clases de tu plan."
      acciones={[
        { to: "/home", texto: "Ir a mi panel" },
        { to: "/activities", texto: "Ver clases" },
      ]}
    />
  ) : (
    <ResultadoPago
      icono={FaCheckCircle}
      colorIcono="green.400"
      titulo="¡Gracias por tu compra!"
      texto="El pago se acreditó correctamente. Podés ver el detalle en Mis compras."
      acciones={[
        { to: "/myPurchases", texto: "Ver mis compras" },
        { to: "/", texto: "Seguir comprando" },
      ]}
    />
  );
}
