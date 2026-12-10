import React, { useRef, useState } from "react";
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
  Switch,
  FormLabel,
  FormControl,
  FormErrorMessage,
} from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";
import useUsuariosPorRol, { listaNoDisponible } from "../../utils/useUsuariosPorRol";
import SelectUsuario from "./SelectUsuario";

/* Mismas reglas que valida el back (routines.controllers.js) */
const LIMITES = {
  typeRoutine: { min: 2, max: 60 },
  descRoutine: { min: 2, max: 255 },
};

const limpiar = (valor) => String(valor ?? "").trim().replace(/\s+/g, " ");

const validar = ({ typeRoutine, descRoutine, professorId }) => {
  const errores = {};
  const tipo = limpiar(typeRoutine);
  const desc = limpiar(descRoutine);

  if (!tipo) errores.typeRoutine = "El tipo de rutina es obligatorio";
  else if (tipo.length < LIMITES.typeRoutine.min || tipo.length > LIMITES.typeRoutine.max)
    errores.typeRoutine = `El tipo debe tener entre ${LIMITES.typeRoutine.min} y ${LIMITES.typeRoutine.max} caracteres`;
  else if (!/\p{L}/u.test(tipo)) errores.typeRoutine = "El tipo tiene que incluir letras";

  if (!desc) errores.descRoutine = "La descripción es obligatoria";
  else if (desc.length < LIMITES.descRoutine.min || desc.length > LIMITES.descRoutine.max)
    errores.descRoutine = `La descripción debe tener entre ${LIMITES.descRoutine.min} y ${LIMITES.descRoutine.max} caracteres`;
  else if (!/\p{L}/u.test(desc)) errores.descRoutine = "La descripción tiene que incluir letras";

  if (!professorId) errores.professorId = "Elegí el profesor al que pertenece la rutina";
  return errores;
};

const FORM_VACIO = { typeRoutine: "", descRoutine: "", professorId: "", activa: true };

// Sin routine crea una nueva; con routine la edita
function AddRoutine({ onSaved, routine }) {
  const editando = !!routine;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState(FORM_VACIO);
  const [tocados, setTocados] = useState({});
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);
  const profesores = useUsuariosPorRol("professor", isOpen);

  // El cartel de éxito se muestra cuando el modal terminó de cerrarse
  const rutinaCreada = useRef(null);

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
        typeRoutine: routine.typeRoutine || "",
        descRoutine: routine.descRoutine || "",
        professorId: String(routine.professorId || routine.professor?.id || ""),
        activa: !routine.disabled,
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

  const guardar = async () => {
    setIntentoGuardar(true);
    if (Object.keys(errores).length) return;

    setGuardando(true);
    setErrorGeneral("");
    try {
      const res = await fetch(`${API_URL}/routines${editando ? `/${routine.id}` : ""}`, {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          typeRoutine: limpiar(form.typeRoutine),
          descRoutine: limpiar(form.descRoutine),
          professorId: Number(form.professorId),
          // Al editar, el estado se cambia con el switch de la tabla
          ...(!editando && { disabled: !form.activa }),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.success === false) {
        if (data.errors) setErroresServidor(data.errors);
        setErrorGeneral(data.msg || `No se pudo ${editando ? "guardar" : "crear"} la rutina`);
        return;
      }

      rutinaCreada.current = data.data?.typeRoutine || limpiar(form.typeRoutine);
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
          Agregar Rutina
        </Button>
      )}

      <Modal
        isOpen={isOpen}
        onClose={cerrar}
        isCentered
        onCloseComplete={() => {
          if (!rutinaCreada.current) return;
          const nombre = rutinaCreada.current;
          rutinaCreada.current = null;
          Swal.fire({
            title: "Rutina creada",
            text: `"${nombre}" se ${editando ? "actualizó" : "creó"} correctamente.`,
            icon: "success",
            timer: 1800,
            showConfirmButton: false,
          });
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editando ? "Editar rutina" : "Nueva rutina"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {errorGeneral && (
              <Alert status="error" rounded="md" mb={4} fontSize="sm">
                <AlertIcon />
                <AlertDescription>{errorGeneral}</AlertDescription>
              </Alert>
            )}

            <FormControl mb={4} isRequired isInvalid={!!errorDe("typeRoutine")}>
              <FormLabel fontSize="sm">Tipo de rutina</FormLabel>
              <Input
                placeholder="Ej: Hipertrofia / Torso-Pierna"
                value={form.typeRoutine}
                onChange={cambiar("typeRoutine")}
                onBlur={tocar("typeRoutine")}
              />
              <FormErrorMessage>{errorDe("typeRoutine")}</FormErrorMessage>
            </FormControl>

            <FormControl mb={4} isRequired isInvalid={!!errorDe("descRoutine")}>
              <FormLabel fontSize="sm">Descripción</FormLabel>
              <Input
                placeholder="Descripción detallada"
                value={form.descRoutine}
                onChange={cambiar("descRoutine")}
                onBlur={tocar("descRoutine")}
              />
              <FormErrorMessage>{errorDe("descRoutine")}</FormErrorMessage>
            </FormControl>

            <SelectUsuario
              mb={4}
              label="Profesor"
              rolTexto="profesor"
              lista={profesores}
              value={form.professorId}
              onChange={cambiar("professorId")}
              onBlur={tocar("professorId")}
              error={errorDe("professorId")}
            />

            {!editando && (
              <FormControl display="flex" alignItems="center">
                <FormLabel mb="0" fontSize="sm">
                  {form.activa ? "Activa" : "Inactiva"}
                </FormLabel>
                <Switch
                  isChecked={form.activa}
                  onChange={() => setForm((prev) => ({ ...prev, activa: !prev.activa }))}
                />
              </FormControl>
            )}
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
              isDisabled={listaNoDisponible(profesores)}
            >
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default AddRoutine;