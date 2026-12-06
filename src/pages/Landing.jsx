import React, { useRef } from "react";
import {
  Box,
  Heading,
  Text,
  Button,
  VStack,
  Stack,
  Image,
  SimpleGrid,
  Container,
} from "@chakra-ui/react";
import MembershipPlan from "../pages/MembershipPlan";
import ProductsSection from "../components/Landing/ProductsSection";

export default function Landing() {
  const pricingRef = useRef();

  const stats = [
    { label: "400+", description: "Miembros felices" },
    { label: "20+", description: "Clases semanales" },
    { label: "8+", description: "Entrenadores certificados" },
    { label: "99%", description: "Satisfacción del cliente" },
  ];

  const handleJoinNow = () => {
    document
      .getElementById("membership-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // La vuelta de Google (y del link del mail) ahora se procesa en AuthContext,
  // así funciona sin importar en qué página termine la redirección.

  return (
    <Box p={4}>
      {/* 1. HERO SECTION */}
      <Box
        mt={4}
        mb={4}
        bg="blue.50"
        py={8}
        px={10}
        borderRadius="3xl"
        position="relative"
        overflow="hidden"
      >
        <Stack direction={["column", "row"]} align="center" spacing={10}>
          <VStack align="start" maxW="600px" zIndex={1}>
            <Heading size="2xl" lineHeight="short">
              Desarrolla fuerza. Aumenta la confianza. <br />
              Transforma tu vida.
            </Heading>
            <Text fontSize="lg" color="gray.600">
              Únete a FitCenter y forma parte de una comunidad que supera los
              límites e inspira la grandeza.
            </Text>
            <Button colorScheme="blue" size="lg" onClick={handleJoinNow}>
              Empieza ahora
            </Button>
          </VStack>

          {/* Columna Derecha: Imagen */}
          <Box
            position={{ base: "relative", md: "absolute" }}
            right={0}
            top={0}
            w={{ base: "100%", md: "55%" }}
            h="100%"
          >
            <Image
              src="/2150321791.jpg"
              alt="Gimnasio FitCenter"
              w="100%"
              h="100%"
              objectFit="cover"
            />
            {/* Degradado */}
            <Box
              position="absolute"
              top={0}
              left={0}
              w="100%"
              h="100%"
              bgGradient="linear(to-r, blue.50, transparent)"
              display={{ base: "none", md: "block" }}
            />
          </Box>
        </Stack>
      </Box>

      {/* 2. MÉTRICAS / ESTADÍSTICAS */}
      <Container maxW="7xl" py={4}>
        <SimpleGrid
          columns={[1, 2, 4]}
          spacing={8}
          bg="white"
          borderWidth="1px"
          borderColor="gray.100"
          shadow="md"
          py={8}
          px={6}
          rounded="3xl"
          textAlign="center"
        >
          {stats.map((s, idx) => (
            <VStack key={idx} spacing={1}>
              <Heading size="2xl" color="blue.500">
                {s.label}
              </Heading>
              <Text color="gray.600" fontWeight="medium">
                {s.description}
              </Text>
            </VStack>
          ))}
        </SimpleGrid>
      </Container>

      {/* 3. SECCIÓN DE PRODUCTOS */}
      <Container maxW="7xl" py={8}>
        <ProductsSection />
      </Container>

      {/* 4. SECCIÓN DE MEMBRESÍAS / PRECIOS */}
      <Container maxW="7xl" py={8} id="membership-section" ref={pricingRef}>
        <Box textAlign="center" mb={6}>
          <Heading textAlign="center" size="xl" color="gray.800" mb={2}>
            Planes de Membresía
          </Heading>
          <Text textAlign="center" color="gray.500">
            Elegí el plan que mejor se adapte a tu rutina de entrenamiento
          </Text>
        </Box>
        <MembershipPlan />
      </Container>

    </Box>
  );
}