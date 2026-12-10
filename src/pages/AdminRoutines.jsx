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
import AddRoutine from "../components/Dashboard/AddRoutine";
import { API_URL } from "../config/api";

const nombreProfesor = (p) =>
  p ? [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email || "" : "";

export default function AdminRoutines() {
  const [routines, setRoutines] = useState([]);
  const [search, setSearch] = useState("");

  const fetchRoutines = async () => {
    try {
      const res = await fetch(`${API_URL}/routines?includeInactive=true`);
      if (res.ok) {
        const data = await res.json();
        setRoutines(Array.isArray(data) ? data : data.data || []);
      }
    } catch (err) {
      console.error("Error al obtener rutinas:", err);
    }
  };

  const toggleRoutine = async (routine) => {
    const res = await fetch(`${API_URL}/routines/${routine.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disabled: !routine.disabled }),
    });
    if (!res.ok) throw new Error("No se pudo actualizar el estado");
    await fetchRoutines();
  };

  useEffect(() => {
    fetchRoutines();
  }, []);

  const filtered = routines.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.typeRoutine?.toLowerCase().includes(q) ||
      nombreProfesor(r.professor).toLowerCase().includes(q)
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
          Rutinas
        </Heading>

        <InputGroup maxW="300px">
          <InputLeftElement pointerEvents="none">
            <FaSearch color="gray.300" />
          </InputLeftElement>
          <Input
            placeholder="Buscar por tipo o profesor"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>

        <AddRoutine onSaved={fetchRoutines} />
      </Flex>

      <Table variant="simple">
        <Thead bg="gray.50">
          <Tr>
            <Th>TIPO DE RUTINA</Th>
            <Th>DESCRIPCIÓN</Th>
            <Th>PROFESOR</Th>
            <Th>ESTADO</Th>
            <Th textAlign="right">EDITOR</Th>
          </Tr>
        </Thead>
        <Tbody>
          {filtered.map((r) => {
            const isInactive = r.disabled === true || Number(r.disabled) === 1;

            return (
              <Tr key={r.id}>
                <Td fontWeight="bold">{r.typeRoutine}</Td>
                <Td color="gray.600">
                  {r.descRoutine || r.description || "-"}
                </Td>
                <Td>
                  {r.professor ? (
                    <Text color="gray.700">{nombreProfesor(r.professor)}</Text>
                  ) : (
                    <Text color="gray.400" fontStyle="italic">Sin asignar</Text>
                  )}
                </Td>
                <Td>
                  <Badge colorScheme={isInactive ? "red" : "green"}>
                    {isInactive ? "Inactiva" : "Activa"}
                  </Badge>
                  <Switch
                    ml={3}
                    isChecked={!isInactive}
                    onChange={() => toggleRoutine(r).catch(console.error)}
                    aria-label={`Cambiar estado de ${r.typeRoutine}`}
                  />
                </Td>
                <Td textAlign="right">
                  <AddRoutine routine={r} onSaved={fetchRoutines} />
                </Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </Box>
  );
}