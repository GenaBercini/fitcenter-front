import { Box, Button, Container, Heading, Icon, Stack, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";

// Mismo azul que "Sobre nosotros", "Blog" y "Contacto"
const ULTRAMAR = "#1F4E9E";

export default function ResultadoPago({ icono, colorIcono, titulo, texto, acciones, children }) {
  return (
    <Box bg="gray.50" minH="70vh" py={{ base: 10, md: 20 }}>
      <Container maxW="lg">
        <Stack
          bg="white"
          rounded="2xl"
          shadow="md"
          p={{ base: 8, md: 12 }}
          spacing={5}
          align="center"
          textAlign="center"
        >
          <Icon as={icono} boxSize={16} color={colorIcono} />
          <Heading as="h1" size="lg" color="gray.800">
            {titulo}
          </Heading>
          <Text color="gray.600" fontSize="lg" lineHeight="1.6">
            {texto}
          </Text>
          {children}
          <Stack direction={{ base: "column", sm: "row" }} spacing={3} pt={2} w="full" justify="center">
            {acciones.map((accion, i) => (
              <Button
                key={accion.to}
                as={RouterLink}
                to={accion.to}
                size="lg"
                bg={i === 0 ? ULTRAMAR : undefined}
                color={i === 0 ? "white" : undefined}
                _hover={i === 0 ? { bg: "#173D7D" } : undefined}
                variant={i === 0 ? "solid" : "outline"}
              >
                {accion.texto}
              </Button>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
