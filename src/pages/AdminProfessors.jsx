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
  HStack,
} from "@chakra-ui/react"
import Swal from "sweetalert2";
import { useEffect, useState } from "react";
import { SearchIcon } from "@chakra-ui/icons";
import AddUser from "../components/Dashboard/AddUser";
import EditUser from "../components/Dashboard/EditUser";
import AprobarUsuario from "../components/Dashboard/AprobarUsuario";
import EstadoUsuario from "../components/Dashboard/EstadoUsuario";

const Professors = () => {

    const [professors, setProfessors] = useState([]);
    const [filteredProfessors, setFilteredProfessors] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");


    const actualizar = (editado) => {
      const reemplazar = (lista) => (lista || []).map((u) => (u.id === editado.id ? editado : u));
      setProfessors(reemplazar);
      setFilteredProfessors(reemplazar);
    };

    useEffect(() => {
      fetch(`${API_URL}/users/role/professor`)
        .then((res) => res.json())
        .then((data) => {
          
          setProfessors(data.data);
          setFilteredProfessors(data.data);
        })
        .catch((err) => {
          console.error("Error cargando profesores:", err);
          Swal.fire({ title: "Error", text: "No se pudieron cargar los profesores. Intente nuevamente.", icon: "error" })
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
      const filtered = professors.filter((p) => {
        const matchesSearch =
          p.first_name.toLowerCase().includes(searchValue) ||
          p.last_name.toLowerCase().includes(searchValue) ||
          p.email.toLowerCase().includes(searchValue) ||
          String(p.registration_number).toLowerCase().includes(searchValue);
        return matchesSearch;
      });

      setFilteredProfessors(filtered);
    };


  
  return (
    <Box bg={"white"} p={3} borderRadius={"10px"}>
      <Stack width="full" gap="5">
        <Flex justifyContent={"space-between"}>
          <Heading size="xl">Profesores</Heading>

          <InputGroup w={400}>
            <InputLeftElement pointerEvents='none'>
              <SearchIcon color='gray.300' />
            </InputLeftElement>
            <Input
              placeholder='Buscar por nombre o matrícula'
              value={searchTerm}
              onChange={handleSearch}
            />
          </InputGroup>

          <AddUser role="professor" label="Agregar profesor" onSaved={() => location.reload()} />
        </Flex>

        <Table size="md" variant="simple">
          <Thead>
            <Tr>
              <Th>Nombre</Th>
              <Th>Apellido</Th>
              <Th>Teléfono</Th>
              <Th>Email</Th>
              <Th>Dirección</Th>
              <Th>Matrícula</Th>
              <Th>Desde</Th>
              <Th>Estado</Th>
              <Th>Editar</Th>
            </Tr>
          </Thead>

          <Tbody>
            {filteredProfessors != undefined &&
              filteredProfessors.length > 0 ? (
                filteredProfessors.map((professor) => (
                  <Tr key={professor.id}>
                    <Td>
                      {professor.first_name}
                      <Box mt={1}><AprobarUsuario user={professor} onSaved={actualizar} /></Box>
                    </Td>
                    <Td>{professor.last_name}</Td>
                    <Td>{professor.phone}</Td>
                    <Td>{professor.email}</Td>
                    <Td>{professor.address}</Td>
                    <Td>{professor.registration_number}</Td>
                    <Td>{ professor.createdAt ? new Date(professor.createdAt).toLocaleDateString() : "No se informa"}</Td>
                    <Td><EstadoUsuario user={professor} onSaved={actualizar} /></Td>
                    <Td><HStack spacing={3}>
                      <EditUser user={professor} onSaved={actualizar} />
                    </HStack></Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={9} textAlign="center" py={5}>
                    No se encontraron profesores
                  </Td>
                </Tr>
              )}
              

          </Tbody>
        </Table>
      </Stack>
    </Box>
  )
}

export default Professors;