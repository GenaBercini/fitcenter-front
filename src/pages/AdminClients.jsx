import { API_URL } from "../config/api";
"use client"

import {
  Box,
  Button,
  Flex,
  Heading,
  Stack,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  InputGroup,
  InputLeftElement,
  Input,
  VStack,
} from "@chakra-ui/react"
import Swal from "sweetalert2";
import { useEffect, useState } from "react";
import { SearchIcon } from "@chakra-ui/icons";
import AddUser from "../components/Dashboard/AddUser";
import EditUser from "../components/Dashboard/EditUser";
import EstadoUsuario from "../components/Dashboard/EstadoUsuario";
import BajaMembresia from "../components/Dashboard/BajaMembresia";
import { membresiaActiva } from "../utils/membresia";

const Clients = () => {

    const [clients, setClients] = useState([]);
    const [filteredClients, setFilteredClients] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");


    const actualizar = (editado) => {
      const reemplazar = (lista) => (lista || []).map((u) => (u.id === editado.id ? editado : u));
      setClients(reemplazar);
      setFilteredClients(reemplazar);
    };

    useEffect(() => {
      fetch(`${API_URL}/users/role/client`)
        .then((res) => res.json())
        .then((data) => {
          
          setClients(data.data);
          setFilteredClients(data.data);
        })
        .catch((err) => {
          console.error("Error cargando instructores:", err);
          Swal.fire({ title: "Error", text: err, icon: "error" })
          .then(() => {
            location.reload();
          });
        });
    }, []);


    const handleSearch = (e) => {
      const value = e.target.value.toLowerCase();
      setSearchTerm(value);
      applyFilters(value);
    };
    
    const applyFilters = (searchValue) => {
      const filtered = clients.filter((c) => {
        const matchesSearch =
          c.first_name.toLowerCase().includes(searchValue) ||
          c.last_name.toLowerCase().includes(searchValue) ||
          c.email.toLowerCase().includes(searchValue);
        return matchesSearch;
      });

      setFilteredClients(filtered);
    };


  
  return (
    <Box bg={"white"} p={3} borderRadius={"10px"}>
      <Stack width="full" gap="5">
        <Flex justifyContent={"space-between"}>
          <Heading size="xl">Clientes</Heading>

          <InputGroup w={400}>
            <InputLeftElement pointerEvents='none'>
              <SearchIcon color='gray.300' />
            </InputLeftElement>
            <Input
              placeholder='Buscar por nombre'
              value={searchTerm}
              onChange={handleSearch}
            />
          </InputGroup>

          <AddUser role="client" label="Agregar cliente" onSaved={() => location.reload()} />
        </Flex>

        <Table size="md" variant="simple">
          <Thead>
            <Tr>
              <Th>Nombre</Th>
              <Th>Apellido</Th>
              <Th>Teléfono</Th>
              <Th>Email</Th>
              <Th>Dirección</Th>
              <Th>Membresía</Th>
              <Th>Vto. membresía</Th>
              <Th>Estado</Th>
              <Th>Editar</Th>
            </Tr>
          </Thead>

          <Tbody>
            { filteredClients != undefined &&
            filteredClients.length > 0 ? (
                filteredClients.map((client) => (
                  <Tr key={client.id}>
                    <Td>{client.first_name}</Td>
                    <Td>{client.last_name}</Td>
                    <Td>{client.phone}</Td>
                    <Td>{client.email}</Td>
                    <Td>{client.address}</Td>
                    <Td>
                      <VStack align="start" spacing={1}>
                        <span>{membresiaActiva(client) ? client.membershipType : "Sin membresía"}</span>
                        <BajaMembresia user={client} onSaved={actualizar} />
                      </VStack>
                    </Td>
                    <Td>{membresiaActiva(client) ? new Date(client.membershipEndDate).toLocaleDateString() : "-"}</Td>
                    <Td><EstadoUsuario user={client} onSaved={actualizar} /></Td>
                    <Td><EditUser user={client} onSaved={actualizar} /></Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={9} textAlign="center" py={5}>
                    No se encontraron clientes
                  </Td>
                </Tr>
              )}
              

          </Tbody>
        </Table>
      </Stack>
    </Box>
  )
}

export default Clients;