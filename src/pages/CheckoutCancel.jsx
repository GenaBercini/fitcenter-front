import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { FaTimesCircle } from "react-icons/fa";
import ResultadoPago from "../components/Checkout/ResultadoPago";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/cartContext";
import { API_URL } from "../config/api";

export default function CheckoutCancel() {
  const { pathname } = useLocation();
  const esMembresia = pathname.startsWith("/membership");
  const { user } = useAuth();
  const { fetchActiveCart } = useCart();

  // El carrito quedó esperando el pago: se vuelve a abrir con sus productos
  useEffect(() => {
    if (esMembresia || !user?.id) return;
    axios
      .post(`${API_URL}/cart/checkout/cancel`)
      .then(() => fetchActiveCart())
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esMembresia, user?.id]);

  return esMembresia ? (
    <ResultadoPago
      icono={FaTimesCircle}
      colorIcono="red.400"
      titulo="El pago fue cancelado"
      texto="No se te cobró nada y tu membresía quedó como estaba. Podés elegir un plan de nuevo cuando quieras."
      acciones={[
        { to: "/memberships", texto: "Volver a los planes" },
        { to: "/", texto: "Ir al inicio" },
      ]}
    />
  ) : (
    <ResultadoPago
      icono={FaTimesCircle}
      colorIcono="red.400"
      titulo="El pago fue cancelado"
      texto="No se te cobró nada. Tus productos siguen en el carrito para cuando quieras terminar la compra."
      acciones={[
        { to: "/cart", texto: "Volver al carrito" },
        { to: "/", texto: "Seguir comprando" },
      ]}
    />
  );
}
