import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Flex, Spinner, Text } from "@chakra-ui/react";

// A dónde mandar a cada rol si entra a una página que no es para él
const INICIO_POR_ROL = {
  admin: "/dashboard",
  instructor: "/instructor",
  professor: "/professor",
  client: "/home",
};

// roles (opcional): lista de roles que pueden entrar. Sin roles, alcanza con tener sesión.
export const ProtectedRoute = ({ roles } = {}) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
  <Flex
      h="100vh"
      w="100vw"
      align="center"
      justify="center"
      direction="column"
      bg="gray.50"
    >
      <Spinner
        thickness="4px"
        speed="0.6s"
        emptyColor="gray.200"
        color="blue.500"
        size="xl"
      />
      <Text mt={4} fontSize="lg" color="gray.600">
        Cargando...
      </Text>
    </Flex>
  )}
  else {
    if (!user) return <Navigate to="/" replace />;
    if (roles && !roles.includes(user.role)) {
      return <Navigate to={INICIO_POR_ROL[user.role] || "/"} replace />;
    }
    return <Outlet />;
  }
};


