import React from "react";
import {
  Button,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  Select,
} from "@chakra-ui/react";
import { nombreUsuario } from "../../utils/useUsuariosPorRol";

/**
  Selector obligatorio de un usuario (profesor, instructor)
  Muestra "cargando", "no hay ninguno" o "error + reintentar" según la lista.
 
    <SelectUsuario label="Profesor" rolTexto="profesor" lista={profesores}
      value={form.professorId} onChange={...} onBlur={...} error={...} />
 */
function SelectUsuario({ label, rolTexto, lista, value, onChange, onBlur, error, ...rest }) {
  const vacia = !lista.loading && !lista.error && lista.data.length === 0;

  return (
    <FormControl isRequired isInvalid={!!error && !lista.error && !vacia} {...rest}>
      <FormLabel fontSize="sm">{label}</FormLabel>
      <Select
        placeholder={
          lista.loading
            ? `Cargando ${rolTexto}es...`
            : vacia
              ? `No hay ${rolTexto}es cargados`
              : `Elegí un ${rolTexto}`
        }
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        isDisabled={lista.loading || !!lista.error || vacia}
      >
        {lista.data.map((u) => (
          <option key={u.id} value={u.id}>
            {nombreUsuario(u)}
          </option>
        ))}
      </Select>

      {lista.error ? (
        <FormHelperText color="red.500" fontSize="xs">
          No se pudieron cargar los {rolTexto}es.{" "}
          <Button variant="link" size="xs" colorScheme="blue" onClick={lista.recargar}>
            Reintentar
          </Button>
        </FormHelperText>
      ) : vacia ? (
        <FormHelperText fontSize="xs">
          Primero tiene que existir un usuario con rol {rolTexto}.
        </FormHelperText>
      ) : (
        <FormErrorMessage>{error}</FormErrorMessage>
      )}
    </FormControl>
  );
}

export default SelectUsuario;