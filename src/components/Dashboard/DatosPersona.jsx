import { Text, VStack } from "@chakra-ui/react";

export function NombrePersona({ user, children }) {
  return (
    <VStack align="start" spacing={1}>
      <Text fontWeight="medium">
        {[user.first_name, user.last_name].filter(Boolean).join(" ") || "-"}
      </Text>
      {children}
    </VStack>
  );
}

export function ContactoPersona({ user }) {
  return (
    <VStack align="start" spacing={0} fontSize="sm">
      <Text overflowWrap="anywhere">{user.email || "-"}</Text>
      {user.phone && <Text color="gray.600">{user.phone}</Text>}
      {user.address && <Text color="gray.600">{user.address}</Text>}
    </VStack>
  );
}
