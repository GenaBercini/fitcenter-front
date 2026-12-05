import React, { useEffect, useState } from "react";
import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Input,
  Flex,
  Badge,
  Switch,
  InputGroup,
  InputLeftElement,
  Text,
} from "@chakra-ui/react";
import { FaSearch } from "react-icons/fa";
import AddClass from "../components/Dashboard/AddClass";
import EditClass from "../components/Dashboard/EditClass";
import { nombreUsuario } from "../utils/useUsuariosPorRol";
import { API_URL } from "../config/api";

export default function AdminClasses() {
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");

  const fetchClasses = async () => {
    try {
      const res = await fetch(`${API_URL}/activities?includeInactive=true`);
      if (res.ok) {
        const data = await res.json();
        setClasses(Array.isArray(data) ? data : data.data || []);
      }
    } catch (err) {
      console.error("Error al obtener clases:", err);
    }
  };

  const toggleClass = async (activity) => {
    const res = await fetch(`${API_URL}/activities/${activity.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disabled: !activity.disabled }),
    });
    if (!res.ok) throw new Error("No se pudo actualizar el estado");
    await fetchClasses();
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const filtered = classes.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      nombreUsuario(c.instructor).toLowerCase().includes(q)
    );
  });

  return (
    <Box bg="white" borderRadius="xl" p={6} shadow="sm">
      <Flex
        justify="space-between"
        align="center"
        mb={6}
        flexWrap="wrap"
        gap={4}
      >
        <Heading size="lg" color="gray.800">
          Clases
        </Heading>

        <InputGroup maxW="300px">
          <InputLeftElement pointerEvents="none">
            <FaSearch color="gray.300" />
          </InputLeftElement>
          <Input
            placeholder="Buscar por clase o instructor"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>

        <AddClass onSaved={fetchClasses} />
      </Flex>

      <Table variant="simple">
        <Thead bg="gray.50">
          <Tr>
            <Th>CLASE</Th>
            <Th>HORARIO</Th>
            <Th>INSTRUCTOR</Th>
            <Th>CUPO</Th>
            <Th>ESTADO</Th>
            <Th textAlign="right">EDITOR</Th>
          </Tr>
        </Thead>
        <Tbody>
          {filtered.map((c) => {
            const isInactive = c.disabled === true || Number(c.disabled) === 1;

            return (
              <Tr key={c.id}>
                <Td fontWeight="bold">{c.name}</Td>
                <Td color="gray.600">
                  {c.startTime?.slice(0, 5) || "--"} - {c.endTime?.slice(0, 5) || "--"}
                </Td>
                <Td>
                  {c.instructor ? (
                    <Text color="gray.700">{nombreUsuario(c.instructor)}</Text>
                  ) : (
                    <Text color="gray.400" fontStyle="italic">Sin asignar</Text>
                  )}
                </Td>
                <Td>{c.capacity || "-"}</Td>
                <Td>
                  <Badge colorScheme={isInactive ? "red" : "green"}>
                    {isInactive ? "Inactiva" : "Activa"}
                  </Badge>
                  <Switch
                    ml={3}
                    isChecked={!isInactive}
                    onChange={() => toggleClass(c).catch(console.error)}
                    aria-label={`Cambiar estado de ${c.name}`}
                  />
                </Td>
                <Td textAlign="right">
                  <EditClass cls={c} onSaved={fetchClasses} />
                </Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </Box>
  );
}