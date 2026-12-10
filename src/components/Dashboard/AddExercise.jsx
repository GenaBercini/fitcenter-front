import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Alert,
  AlertIcon,
  AlertDescription,
  Button,
  Input,
  Select,
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
} from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";


// Mismas reglas que valida el back
const LIMITES = {
  name: { min: 2, max: 80 },
  typeEx: { min: 2, max: 40 },
};

// Saca espacios al principio/final y deja un solo espacio entre palabras
const limpiar = (valor) => String(valor ?? "").trim().replace(/\s+/g, " ");

const validar = ({ name, typeEx, professorId }) => {
  const errores = {};
  const nombre = limpiar(name);
  const tipo = limpiar(typeEx);

  if (!nombre) errores.name = "El nombre del ejercicio es obligatorio";
  else if (nombre.length < LIMITES.name.min || nombre.length > LIMITES.name.max)
    errores.name = `El nombre debe tener entre ${LIMITES.name.min} y ${LIMITES.name.max} caracteres`;
  else if (!/\p{L}/u.test(nombre)) errores.name = "El nombre tiene que incluir letras";

  if (!tipo) errores.typeEx = "El tipo de ejercicio es obligatorio";
  else if (tipo.length < LIMITES.typeEx.min || tipo.length > LIMITES.typeEx.max)
    errores.typeEx = `El tipo debe tener entre ${LIMITES.typeEx.min} y ${LIMITES.typeEx.max} caracteres`;
  else if (!/^[\p{L} ,/-]+$/u.test(tipo))
    errores.typeEx = "Solo se permiten letras, espacios, comas, guiones o barras";

  if (!professorId) errores.professorId = "Elegí el profesor al que pertenece el ejercicio";

  return errores;
};

const nombreProfesor = (p) =>
  [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email;

const FORM_VACIO = { name: "", typeEx: "", professorId: "" };

// Sin exercise crea uno nuevo; con exercise lo edita
function AddExercise({ onSaved, exercise }) {
  const editando = !!exercise;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState(FORM_VACIO);
  const [tocados, setTocados] = useState({}); // campos por los que ya pasó el usuario
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [profesores, setProfesores] = useState({ data: [], loading: false, error: "" });
  // El cartel de éxito se muestra cuando el modal terminó de cerrarse
  const mostrarExitoAlCerrar = useRef(false);

  const cargarProfesores = useCallback(async () => {
    setProfesores({ data: [], loading: true, error: "" });
    try {
      const res = await fetch(`${API_URL}/users/role/professor`);
      // El back responde 404 cuando no hay ningún usuario con ese rol
      if (res.status === 404) {
        setProfesores({ data: [], loading: false, error: "" });
        return;
      }
      if (!res.ok) throw new Error();
      const json = await res.json();
      const lista = (Array.isArray(json) ? json : json.data || [])
        .filter((p) => !p.banned)
        .sort((a, b) => nombreProfesor(a).localeCompare(nombreProfesor(b)));
      setProfesores({ data: lista, loading: false, error: "" });
    } catch {
      setProfesores({ data: [], loading: false, error: "No se pudieron cargar los profesores" });
    }
  }, []);

  useEffect(() => {
    if (isOpen) cargarProfesores();
  }, [isOpen, cargarProfesores]);

  const errores = validar(form);
  const errorDe = (campo) =>
    erroresServidor[campo] || ((intentoGuardar || tocados[campo]) && errores[campo]) || "";

  const cambiar = (campo) => (e) => {
    const valor = e.target.value;
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErroresServidor((prev) => ({ ...prev, [campo]: undefined }));
    setErrorGeneral("");
  };
  const tocar = (campo) => () => setTocados((prev) => ({ ...prev, [campo]: true }));

  const abrir = () => {
    if (editando) {
      setForm({
        name: exercise.name || "",
        typeEx: exercise.typeEx || "",
        professorId: String(exercise.professorId || exercise.professor?.id || ""),
      });
    }
    onOpen();
  };

  const cerrar = () => {
    setForm(FORM_VACIO);
    setTocados({});
    setIntentoGuardar(false);
    setErroresServidor({});
    setErrorGeneral("");
    onClose();
  };

  const sinProfesores =
    !profesores.loading && !profesores.error && profesores.data.length === 0;

  const guardar = async () => {
    setIntentoGuardar(true);
    if (Object.keys(errores).length) return;

    setGuardando(true);
    setErrorGeneral("");
    try {
      const res = await fetch(`${API_URL}/exercises${editando ? `/${exercise.id}` : ""}`, {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: limpiar(form.name),
          typeEx: limpiar(form.typeEx),
          professorId: Number(form.professorId),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.success === false) {
        // El back devuelve los errores campo por campo en data.errors
        if (data.errors) setErroresServidor(data.errors);
        setErrorGeneral(data.msg || `No se pudo ${editando ? "guardar" : "crear"} el ejercicio`);
        return;
      }

      mostrarExitoAlCerrar.current = true;
      cerrar();
      if (onSaved) onSaved();
    } catch {
      setErrorGeneral("No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      {editando ? (
        <Button onClick={abrir}>Editar</Button>
      ) : (
        <Button colorScheme="blue" onClick={abrir}>
          Agregar ejercicio
        </Button>
      )}

      <Modal
        isOpen={isOpen}
        onClose={cerrar}
        isCentered
        onCloseComplete={() => {
          if (!mostrarExitoAlCerrar.current) return;
          mostrarExitoAlCerrar.current = false;
          Swal.fire({
            title: "Éxito",
            text: editando ? "Ejercicio actualizado correctamente" : "Ejercicio creado correctamente",
            icon: "success",
            timer: 1800,
            showConfirmButton: false,
          });
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editando ? "Editar ejercicio" : "Nuevo ejercicio"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {errorGeneral && (
              <Alert status="error" rounded="md" mb={4} fontSize="sm">
                <AlertIcon />
                <AlertDescription>{errorGeneral}</AlertDescription>
              </Alert>
            )}

            <FormControl mb={4} isRequired isInvalid={!!errorDe("name")}>
              <FormLabel fontSize="sm">Nombre</FormLabel>
              <Input
                placeholder="Ej: Press de banca"
                value={form.name}
                onChange={cambiar("name")}
                onBlur={tocar("name")}
                maxLength={LIMITES.name.max + 20}
              />
              <FormErrorMessage>{errorDe("name")}</FormErrorMessage>
            </FormControl>

            <FormControl mb={4} isRequired isInvalid={!!errorDe("typeEx")}>
              <FormLabel fontSize="sm">Tipo de ejercicio</FormLabel>
              <Input
                placeholder="Ej: Piernas, Brazos..."
                value={form.typeEx}
                onChange={cambiar("typeEx")}
                onBlur={tocar("typeEx")}
                maxLength={LIMITES.typeEx.max + 20}
              />
              {errorDe("typeEx") ? (
                <FormErrorMessage>{errorDe("typeEx")}</FormErrorMessage>
              ) : (
                <FormHelperText fontSize="xs">
                  Grupo muscular o tipo de entrenamiento.
                </FormHelperText>
              )}
            </FormControl>

            <FormControl isRequired isInvalid={!!errorDe("professorId")}>
              <FormLabel fontSize="sm">Profesor</FormLabel>
              <Select
                placeholder={
                  profesores.loading
                    ? "Cargando profesores..."
                    : sinProfesores
                      ? "No hay profesores cargados"
                      : "Elegí un profesor"
                }
                value={form.professorId}
                onChange={cambiar("professorId")}
                onBlur={tocar("professorId")}
                isDisabled={profesores.loading || !!profesores.error || sinProfesores}
              >
                {profesores.data.map((p) => (
                  <option key={p.id} value={p.id}>
                    {nombreProfesor(p)}
                  </option>
                ))}
              </Select>
              {profesores.error ? (
                <FormHelperText color="red.500" fontSize="xs">
                  {profesores.error}.{" "}
                  <Button variant="link" size="xs" colorScheme="blue" onClick={cargarProfesores}>
                    Reintentar
                  </Button>
                </FormHelperText>
              ) : sinProfesores ? (
                <FormHelperText fontSize="xs">
                  Primero tiene que existir un usuario con rol profesor.
                </FormHelperText>
              ) : (
                <FormErrorMessage>{errorDe("professorId")}</FormErrorMessage>
              )}
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={cerrar}>
              Cancelar
            </Button>
            <Button
              colorScheme="blue"
              onClick={guardar}
              isLoading={guardando}
              loadingText="Guardando"
              isDisabled={profesores.loading || sinProfesores || !!profesores.error}
            >
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default AddExercise;