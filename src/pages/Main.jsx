import React, { useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Image,
  Progress,
  SimpleGrid,
  Skeleton,
  SkeletonCircle,
  StackDivider,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FiAlertTriangle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiShoppingBag,
  FiUserCheck,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import useListado from "../utils/useListado";
import { useAuth } from "../context/AuthContext";
import { getImageUrl } from "../config/api";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIA_MS = 24 * 60 * 60 * 1000;
const DIAS_AVISO_VENCIMIENTO = 7;
const MEMBRESIAS_PAGAS = ["Basic", "Premium"];

const sinAcentos = (t = "") =>
  String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const inicioDelDia = (fecha) => {
  const d = new Date(fecha);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Días de calendario que faltan hasta una fecha (0 = hoy, 1 = mañana...)
const diasHasta = (fecha) =>
  Math.round((inicioDelDia(fecha) - inicioDelDia(new Date())) / DIA_MS);

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
const haceCuanto = (fecha) => {
  const dias = -diasHasta(fecha);
  let texto;
  if (dias < 30) texto = rtf.format(-dias, "day");
  else if (dias < 365) texto = rtf.format(-Math.round(dias / 30), "month");
  else texto = rtf.format(-Math.round(dias / 365), "year");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

const textoVencimiento = (fecha) => {
  const d = diasHasta(fecha);
  if (d <= 0) return "Vence hoy";
  if (d === 1) return "Vence mañana";
  return `Vence en ${d} días`;
};

const nombreCompleto = (u) =>
  [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email;

const fotoUsuario = (u) =>
  u.image_url && !u.image_url.includes("broken-link") ? u.image_url : undefined;

const hora = (t) => (t ? String(t).slice(0, 5) : "--:--");
const numero = (n) => Number(n || 0).toLocaleString("es-AR");

const tieneMembresiaActiva = (u, ahora) =>
  MEMBRESIAS_PAGAS.includes(u.membershipType) &&
  (!u.membershipEndDate || new Date(u.membershipEndDate) >= ahora);

const estadoMembresia = (u, ahora) => {
  if (MEMBRESIAS_PAGAS.includes(u.membershipType)) {
    return tieneMembresiaActiva(u, ahora)
      ? { label: u.membershipType, color: u.membershipType === "Premium" ? "purple" : "blue" }
      : { label: "Vencida", color: "red" };
  }
  if (u.membershipType === "Pending") return { label: "Pago pendiente", color: "yellow" };
  return { label: "Sin membresía", color: "gray" };
};

const saludoSegunHora = () => {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
};

const fechaDeHoy = () => {
  const f = new Date().toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return f.charAt(0).toUpperCase() + f.slice(1);
};

/* ------------------------------------------------------------------ */
/* Piezas de UI                                                        */
/* ------------------------------------------------------------------ */
const Card = (props) => (
  <Box bg="white" rounded="xl" borderWidth="1px" borderColor="gray.200" shadow="sm" {...props} />
);

const Panel = ({ title, subtitle, children, ...rest }) => (
  <Card p={5} {...rest}>
    <Box mb={4}>
      <Heading size="sm" color="gray.700">
        {title}
      </Heading>
      {subtitle && (
        <Text fontSize="xs" color="gray.500" mt={0.5}>
          {subtitle}
        </Text>
      )}
    </Box>
    {children}
  </Card>
);

const StatCard = ({ label, icon, color, value, detail, loading, error }) => (
  <Card p={5} transition="all 0.2s ease" _hover={{ shadow: "md", transform: "translateY(-2px)" }}>
    <Flex justify="space-between" align="flex-start" gap={3}>
      <Box>
        <Text fontSize="sm" fontWeight="medium" color="gray.500">
          {label}
        </Text>
        {loading ? (
          <Skeleton h="8" w="16" mt={1.5} rounded="md" />
        ) : (
          <Text fontSize="2xl" fontWeight="bold" color={error ? "gray.300" : "gray.800"} mt={1} lineHeight="short">
            {error ? "—" : value}
          </Text>
        )}
      </Box>
      <Flex boxSize={10} rounded="lg" align="center" justify="center" bg={`${color}.50`} color={`${color}.500`} flexShrink={0}>
        <Icon as={icon} boxSize={5} />
      </Flex>
    </Flex>
    {loading ? (
      <Skeleton h="3" w="28" mt={4} rounded="md" />
    ) : (
      <Text fontSize="xs" color={error ? "red.500" : "gray.500"} mt={3}>
        {error ? "No se pudo cargar" : detail}
      </Text>
    )}
  </Card>
);

const Vacio = ({ icon, titulo, texto, accion, color = "gray" }) => (
  <Flex direction="column" align="center" justify="center" textAlign="center" py={8} px={4}>
    <Flex
      boxSize={12}
      rounded="full"
      align="center"
      justify="center"
      bg={color === "gray" ? "gray.100" : `${color}.50`}
      color={color === "gray" ? "gray.400" : `${color}.500`}
      mb={3}
    >
      <Icon as={icon} boxSize={6} />
    </Flex>
    <Text fontWeight="semibold" color="gray.700">
      {titulo}
    </Text>
    {texto && (
      <Text fontSize="sm" color="gray.500" maxW="xs" mt={1}>
        {texto}
      </Text>
    )}
    {accion && (
      <Button
        size="sm"
        variant="outline"
        colorScheme={color === "red" ? "gray" : "teal"}
        mt={4}
        leftIcon={accion.icon ? <Icon as={accion.icon} /> : undefined}
        {...(accion.to ? { as: RouterLink, to: accion.to } : { onClick: accion.onClick })}
      >
        {accion.label}
      </Button>
    )}
  </Flex>
);

const ErrorCarga = ({ onRetry }) => (
  <Vacio
    icon={FiAlertTriangle}
    color="red"
    titulo="No se pudieron cargar los datos"
    texto="Revisá tu conexión o que el servidor esté funcionando."
    accion={{ label: "Reintentar", icon: FiRefreshCw, onClick: onRetry }}
  />
);

const FilasCargando = ({ filas = 4 }) => (
  <VStack align="stretch" spacing={5} py={1}>
    {Array.from({ length: filas }).map((_, i) => (
      <Flex key={i} align="center" gap={3}>
        <SkeletonCircle size="8" />
        <Box flex="1">
          <Skeleton h="3" w="55%" mb={2} rounded="md" />
          <Skeleton h="2.5" w="30%" rounded="md" />
        </Box>
      </Flex>
    ))}
  </VStack>
);

// Decide qué mostrar en un panel: cargando, error, vacío o el contenido
const ContenidoPanel = ({ listado, vacio, estadoVacio, children }) => {
  if (listado.loading) return <FilasCargando />;
  if (listado.error) return <ErrorCarga onRetry={listado.recargar} />;
  if (vacio) return <Vacio {...estadoVacio} />;
  return children;
};

const Lista = ({ children }) => (
  <VStack spacing={0} align="stretch" divider={<StackDivider borderColor="gray.100" />}>
    {children}
  </VStack>
);

/* ------------------------------------------------------------------ */
/* Página de Inicio del panel                                          */
/* ------------------------------------------------------------------ */
const Main = () => {
  const { user } = useAuth() || {};

  const usuarios = useListado("/users");
  const turnos = useListado("/schedule");
  const ventas = useListado("/cart/bestsellers");

  const cargandoAlgo = usuarios.loading || turnos.loading || ventas.loading;
  const recargarTodo = () => {
    usuarios.recargar();
    turnos.recargar();
    ventas.recargar();
  };

  /* --- Clientes y membresías --- */
  const clientes = useMemo(() => {
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    const lista = usuarios.data.filter((u) => u.role === "client" && !u.banned);
    const activos = lista.filter((u) => tieneMembresiaActiva(u, ahora));

    const porVencer = activos
      .filter((u) => u.membershipEndDate && diasHasta(u.membershipEndDate) <= DIAS_AVISO_VENCIMIENTO)
      .sort((a, b) => new Date(a.membershipEndDate) - new Date(b.membershipEndDate));

    const nuevosMes = lista.filter((u) => u.createdAt && new Date(u.createdAt) >= inicioMes).length;

    const ultimos = lista
      .filter((u) => u.createdAt)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map((u) => ({ ...u, estado: estadoMembresia(u, ahora) }));

    return { total: lista.length, activos: activos.length, porVencer, nuevosMes, ultimos };
  }, [usuarios.data]);

  /* --- Turnos del día --- */
  const hoy = DIAS[new Date().getDay()];
  const turnosHoy = useMemo(
    () =>
      turnos.data
        .filter((t) => sinAcentos(t.day) === sinAcentos(hoy))
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime))),
    [turnos.data, hoy]
  );
  const lugaresLibres = turnosHoy.reduce((acc, t) => acc + (Number(t.capacity) || 0), 0);
  const hoyPlural = (hoy.endsWith("s") ? hoy : `${hoy}s`).toLowerCase();

  /* --- Productos más vendidos --- */
  const masVendidos = useMemo(
    () =>
      ventas.data
        .map((v) => ({
          id: v.productId,
          nombre: v.product?.name ?? "Producto eliminado",
          img: v.product?.img,
          cantidad: Number(v.totalSold) || 0,
        }))
        .filter((v) => v.cantidad > 0),
    [ventas.data]
  );
  const maxVendidos = Math.max(1, ...masVendidos.map((v) => v.cantidad));

  /* --- Indicadores --- */
  const pctActivos = clientes.total ? Math.round((clientes.activos / clientes.total) * 100) : 0;

  const stats = [
    {
      label: "Clientes",
      icon: FiUsers,
      color: "teal",
      value: numero(clientes.total),
      detail:
        clientes.total === 0
          ? "Todavía no hay clientes registrados"
          : clientes.nuevosMes > 0
            ? `+${numero(clientes.nuevosMes)} este mes`
            : "Sin altas este mes",
      loading: usuarios.loading,
      error: usuarios.error,
    },
    {
      label: "Membresías activas",
      icon: FiUserCheck,
      color: "purple",
      value: numero(clientes.activos),
      detail: clientes.total ? `${pctActivos}% de los clientes` : "Sin clientes todavía",
      loading: usuarios.loading,
      error: usuarios.error,
    },
    {
      label: "Por vencer",
      icon: FiClock,
      color: "orange",
      value: numero(clientes.porVencer.length),
      detail:
        clientes.porVencer.length > 0
          ? `En los próximos ${DIAS_AVISO_VENCIMIENTO} días`
          : "Ninguna vence esta semana",
      loading: usuarios.loading,
      error: usuarios.error,
    },
    {
      label: "Turnos hoy",
      icon: FiCalendar,
      color: "blue",
      value: numero(turnosHoy.length),
      detail:
        turnosHoy.length > 0
          ? `${numero(lugaresLibres)} lugares libres`
          : `No hay turnos los ${hoyPlural}`,
      loading: turnos.loading,
      error: turnos.error,
    },
  ];

  return (
    <Box maxW="1200px" mx="auto">
      {/* Banner de bienvenida */}
      <Box
        position="relative"
        overflow="hidden"
        rounded="2xl"
        bgGradient="linear(to-br, gray.800, gray.700)"
        color="white"
        px={{ base: 6, md: 8 }}
        py={{ base: 7, md: 9 }}
        mb={6}
        shadow="md"
      >
        <Box position="absolute" top="-90px" right="-50px" boxSize="260px" rounded="full" bg="teal.400" opacity={0.18} />
        <Box position="absolute" bottom="-110px" right="170px" boxSize="200px" rounded="full" bg="teal.300" opacity={0.1} />

        <Flex
          position="relative"
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align={{ base: "flex-start", md: "flex-end" }}
          gap={4}
        >
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="teal.200" mb={1}>
              {fechaDeHoy()}
            </Text>
            <Heading size="lg" mb={2}>
              {saludoSegunHora()}
              {user?.first_name ? `, ${user.first_name}` : ""}
            </Heading>
            <Text color="gray.300" maxW="md">
              Este es el resumen de lo que está pasando hoy en FitCenter.
            </Text>
          </Box>
          <Button
            size="sm"
            variant="outline"
            color="white"
            borderColor="whiteAlpha.400"
            _hover={{ bg: "whiteAlpha.200" }}
            _active={{ bg: "whiteAlpha.300" }}
            leftIcon={<Icon as={FiRefreshCw} />}
            onClick={recargarTodo}
            isLoading={cargandoAlgo}
            loadingText="Actualizando"
          >
            Actualizar
          </Button>
        </Flex>
      </Box>

      {/* Indicadores */}
      <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={5} mb={6}>
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </SimpleGrid>

      {/* Turnos de hoy + vencimientos */}
      <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={5} mb={5}>
        <Panel title="Turnos de hoy" subtitle={hoy} gridColumn={{ lg: "span 2" }}>
          <ContenidoPanel
            listado={turnos}
            vacio={turnosHoy.length === 0}
            estadoVacio={{
              icon: FiCalendar,
              titulo: "No hay turnos para hoy",
              texto: `No hay turnos cargados para los ${hoyPlural}.`,
              accion: { label: "Gestionar turnos", to: "/dashboard/schedule" },
            }}
          >
            <Lista>
              {turnosHoy.map((t) => {
                const libres = Number(t.capacity) || 0;
                const total = Number(t.maxCapacity) || 0;
                const ocupados = total ? Math.max(total - libres, 0) : null;
                const pct = total ? Math.round((ocupados / total) * 100) : 0;
                return (
                  <Flex key={t.id} align="center" gap={4} py={3}>
                    <Flex boxSize={9} rounded="lg" bg="blue.50" color="blue.500" align="center" justify="center" flexShrink={0}>
                      <Icon as={FiClock} boxSize={4} />
                    </Flex>
                    <Box flex="1" minW={0}>
                      <Text fontSize="sm" fontWeight="semibold" color="gray.800">
                        {hora(t.startTime)} – {hora(t.endTime)}
                      </Text>
                      {total ? (
                        <>
                          <Progress
                            value={pct}
                            size="xs"
                            rounded="full"
                            mt={1.5}
                            maxW="260px"
                            colorScheme={pct >= 90 ? "red" : pct >= 60 ? "orange" : "teal"}
                          />
                          <Text fontSize="xs" color="gray.500" mt={1}>
                            {ocupados} de {total} lugares ocupados
                          </Text>
                        </>
                      ) : (
                        <Text fontSize="xs" color="gray.500">
                          Turno de {hoy.toLowerCase()}
                        </Text>
                      )}
                    </Box>
                    <Badge
                      colorScheme={libres === 0 ? "red" : "green"}
                      variant="subtle"
                      rounded="full"
                      px={2.5}
                      py={0.5}
                      textTransform="none"
                      fontWeight="medium"
                    >
                      {libres === 0 ? "Completo" : `${libres} ${libres === 1 ? "lugar libre" : "lugares libres"}`}
                    </Badge>
                  </Flex>
                );
              })}
            </Lista>
          </ContenidoPanel>
        </Panel>

        <Panel title="Membresías por vencer" subtitle={`Próximos ${DIAS_AVISO_VENCIMIENTO} días`}>
          <ContenidoPanel
            listado={usuarios}
            vacio={clientes.porVencer.length === 0}
            estadoVacio={{
              icon: FiCheckCircle,
              color: "green",
              titulo: "Todo al día",
              texto: `Ninguna membresía vence en los próximos ${DIAS_AVISO_VENCIMIENTO} días.`,
            }}
          >
            <Lista>
              {clientes.porVencer.slice(0, 6).map((u) => {
                const d = diasHasta(u.membershipEndDate);
                return (
                  <Flex key={u.id} align="center" gap={3} py={3}>
                    <Avatar size="sm" name={nombreCompleto(u)} src={fotoUsuario(u)} />
                    <Box flex="1" minW={0}>
                      <Text fontSize="sm" fontWeight="semibold" color="gray.800" noOfLines={1}>
                        {nombreCompleto(u)}
                      </Text>
                      <Text fontSize="xs" color={d <= 1 ? "red.500" : d <= 3 ? "orange.500" : "gray.500"}>
                        {textoVencimiento(u.membershipEndDate)}
                      </Text>
                    </Box>
                    <Badge colorScheme={u.membershipType === "Premium" ? "purple" : "blue"} variant="subtle" rounded="full" px={2} textTransform="none">
                      {u.membershipType}
                    </Badge>
                  </Flex>
                );
              })}
            </Lista>
            {clientes.porVencer.length > 6 && (
              <Text fontSize="xs" color="gray.500" mt={3} textAlign="center">
                y {clientes.porVencer.length - 6} más
              </Text>
            )}
          </ContenidoPanel>
        </Panel>
      </SimpleGrid>

      {/* Más vendidos + últimos clientes */}
      <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={5}>
        <Panel title="Productos más vendidos" subtitle="Tienda" gridColumn={{ lg: "span 2" }}>
          <ContenidoPanel
            listado={ventas}
            vacio={masVendidos.length === 0}
            estadoVacio={{
              icon: FiShoppingBag,
              titulo: "Todavía no hay ventas",
              texto: "Cuando se vendan productos de la tienda, vas a ver acá los más elegidos.",
              accion: { label: "Ver productos", to: "/dashboard/products" },
            }}
          >
            <Lista>
              {masVendidos.map((p, i) => (
                <Flex key={p.id ?? i} align="center" gap={3} py={3}>
                  <Text w={5} fontSize="sm" fontWeight="bold" color="gray.400" textAlign="center">
                    {i + 1}
                  </Text>
                  <Image
                    src={getImageUrl(p.img)}
                    alt={p.nombre}
                    boxSize={10}
                    rounded="lg"
                    objectFit="cover"
                    bg="gray.100"
                    flexShrink={0}
                    fallback={
                      <Flex boxSize={10} rounded="lg" bg="gray.100" color="gray.400" align="center" justify="center" flexShrink={0}>
                        <Icon as={FiShoppingBag} boxSize={4} />
                      </Flex>
                    }
                  />
                  <Box flex="1" minW={0}>
                    <Text fontSize="sm" fontWeight="semibold" color="gray.800" noOfLines={1}>
                      {p.nombre}
                    </Text>
                    <Progress value={(p.cantidad / maxVendidos) * 100} size="xs" colorScheme="teal" rounded="full" mt={1.5} />
                  </Box>
                  <Text fontSize="sm" fontWeight="semibold" color="gray.700" minW="80px" textAlign="right">
                    {numero(p.cantidad)} {p.cantidad === 1 ? "unidad" : "unidades"}
                  </Text>
                </Flex>
              ))}
            </Lista>
          </ContenidoPanel>
        </Panel>

        <Panel title="Últimos clientes" subtitle="Registros más recientes">
          <ContenidoPanel
            listado={usuarios}
            vacio={clientes.ultimos.length === 0}
            estadoVacio={{
              icon: FiUserPlus,
              titulo: "Todavía no hay clientes",
              texto: "Los nuevos registros van a aparecer acá.",
              accion: { label: "Ver clientes", to: "/dashboard/clients" },
            }}
          >
            <Lista>
              {clientes.ultimos.map((u) => (
                <Flex key={u.id} align="center" gap={3} py={3}>
                  <Avatar size="sm" name={nombreCompleto(u)} src={fotoUsuario(u)} />
                  <Box flex="1" minW={0}>
                    <Text fontSize="sm" fontWeight="semibold" color="gray.800" noOfLines={1}>
                      {nombreCompleto(u)}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      {haceCuanto(u.createdAt)}
                    </Text>
                  </Box>
                  <Badge colorScheme={u.estado.color} variant="subtle" rounded="full" px={2} textTransform="none">
                    {u.estado.label}
                  </Badge>
                </Flex>
              ))}
            </Lista>
          </ContenidoPanel>
        </Panel>
      </SimpleGrid>
    </Box>
  );
};

export default Main;