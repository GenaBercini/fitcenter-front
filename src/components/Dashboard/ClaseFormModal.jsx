import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Alert,
  AlertIcon,
  AlertDescription,
  Button,
  Input,
  Textarea,
  FormLabel,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  HStack,
} from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";
import useUsuariosPorRol, { listaNoDisponible } from "../../utils/useUsuariosPorRol";
import {
  MAX_CLASES_A_LA_VEZ,
  horaCorta,
  limpiar,
  useTiposDeClase,
  validarClase,
} from "../../utils/clases";
import SelectUsuario from "./SelectUsuario";

const formDesde = (clase) => ({
  name: clase?.name || "",
  description: clase?.description || "",
  startTime: horaCorta(clase?.startTime),
  endTime: horaCorta(clase?.endTime),
  capacity: clase?.capacity ?? "",
  instructorId: clase?.instructorId ? String(clase.instructorId) : "",
});

/**
 * Modal para crear (clase = null) o editar una clase desde el dashboard del admin.
 */
function ClaseFormModal({ isOpen, onClose, clase = null, onSaved }) {
  const editando = !!clase;
  const [form, setForm] = useState(formDesde(clase));
  const [tocados, setTocados] = useState({});
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [choqueHorario, setChoqueHorario] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const instructores = useUsuariosPorRol("instructor", isOpen);
  const tipos = useTiposDeClase(isOpen);

  // El cartel de éxito se muestra recién cuando el modal terminó de cerrarse
  // (si se abre durante la animación de cierre, la página queda con aria-hidden)
  const exito = useRef(null);

  // Cada vez que se abre, arranca con los datos de la clase (o vacío)
  useEffect(() => {
    if (!isOpen) return;
    setForm(formDesde(clase));
    setTocados({});
    setIntentoGuardar(false);
    setErroresServidor({});
    setErrorGeneral("");
    setChoqueHorario(false);
  }, [isOpen, clase]);

  const errores = validarClase(form);
  const errorDe = (campo) =>
    erroresServidor[campo] || ((intentoGuardar || tocados[campo]) && errores[campo]) || "";

  const cambiar = (campo) => (e) => {
    const valor = e.target.value;
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErroresServidor((prev) => ({ ...prev, [campo]: undefined }));
    setErrorGeneral("");
    if (["name", "startTime", "endTime"].includes(campo)) setChoqueHorario(false);
  };
  const tocar = (campo) => () => setTocados((prev) => ({ ...prev, [campo]: true }));

  const guardar = async () => {
    setIntentoGuardar(true);
    if (Object.keys(errores).length) return;

    setGuardando(true);
    setErrorGeneral("");
    try {
      const res = await fetch(`${API_URL}/activities${editando ? `/${clase.id}` : ""}`, {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: limpiar(form.name),
          description: limpiar(form.description) || null,
          startTime: form.startTime,
          endTime: form.endTime,
          capacity: Number(form.capacity),
          instructorId: Number(form.instructorId),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.success === false) {
        if (res.status === 409) {
          // Ya hay 2 clases del mismo tipo en ese horario
          setChoqueHorario(true);
        } else if (data.errors) {
          setErroresServidor(data.errors);
        }
        setErrorGeneral(data.msg || `No se pudo ${editando ? "modificar" : "crear"} la clase`);
        return;
      }

      exito.current = editando
        ? { title: "Clase modificada", text: `Se guardaron los cambios de "${data.name}".` }
        : { title: "Clase creada", text: `"${data.name}" se creó correctamente.` };
      onClose();
      if (onSaved) onSaved();
    } catch {
      setErrorGeneral("No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      isCentered
      onCloseComplete={() => {
        if (!exito.current) return;
        const { title, text } = exito.current;
        exito.current = null;
        Swal.fire({ title, text, icon: "success", timer: 1800, showConfirmButton: false });
      }}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{editando ? "Editar clase" : "Nueva clase"}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {errorGeneral && (
            <Alert status="error" rounded="md" mb={4} fontSize="sm" alignItems="flex-start">
              <AlertIcon />
              <AlertDescription>{errorGeneral}</AlertDescription>
            </Alert>
          )}

          <FormControl mb={4} isRequired isInvalid={!!errorDe("name") || choqueHorario}>
            <FormLabel fontSize="sm">Tipo de clase</FormLabel>
            <Input
              placeholder="Ej: CrossFit, Pilates, Funcional..."
              list="tipos-de-clase-admin"
              value={form.name}
              onChange={cambiar("name")}
              onBlur={tocar("name")}
              autoComplete="off"
            />
            <datalist id="tipos-de-clase-admin">
              {tipos.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
            {errorDe("name") ? (
              <FormErrorMessage>{errorDe("name")}</FormErrorMessage>
            ) : (
              <FormHelperText fontSize="xs">
                Elegí uno existente o escribí uno nuevo. Puede haber hasta {MAX_CLASES_A_LA_VEZ} clases
                del mismo tipo a la vez.
              </FormHelperText>
            )}
          </FormControl>

          <SelectUsuario
            mb={4}
            label="Instructor"
            rolTexto="instructor"
            lista={instructores}
            value={form.instructorId}
            onChange={cambiar("instructorId")}
            onBlur={tocar("instructorId")}
            error={errorDe("instructorId")}
          />

          <HStack mb={4} align="flex-start">
            <FormControl isRequired isInvalid={!!errorDe("startTime") || choqueHorario}>
              <FormLabel fontSize="sm">Hora inicio</FormLabel>
              <Input
                type="time"
                value={form.startTime}
                onChange={cambiar("startTime")}
                onBlur={tocar("startTime")}
              />
              <FormErrorMessage>{errorDe("startTime")}</FormErrorMessage>
            </FormControl>

            <FormControl isRequired isInvalid={!!errorDe("endTime") || choqueHorario}>
              <FormLabel fontSize="sm">Hora fin</FormLabel>
              <Input
                type="time"
                value={form.endTime}
                onChange={cambiar("endTime")}
                onBlur={tocar("endTime")}
              />
              <FormErrorMessage>{errorDe("endTime")}</FormErrorMessage>
            </FormControl>
          </HStack>

          <FormControl mb={4} isRequired isInvalid={!!errorDe("capacity")}>
            <FormLabel fontSize="sm">Cupo máximo</FormLabel>
            <Input
              type="number"
              min={1}
              step={1}
              placeholder="Ej: 20"
              value={form.capacity}
              onChange={cambiar("capacity")}
              onBlur={tocar("capacity")}
            />
            <FormErrorMessage>{errorDe("capacity")}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={!!errorDe("description")}>
            <FormLabel fontSize="sm">Descripción (opcional)</FormLabel>
            <Textarea
              rows={2}
              placeholder="Breve descripción de la clase"
              value={form.description}
              onChange={cambiar("description")}
              onBlur={tocar("description")}
            />
            <FormErrorMessage>{errorDe("description")}</FormErrorMessage>
          </FormControl>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            colorScheme="blue"
            onClick={guardar}
            isLoading={guardando}
            loadingText="Guardando"
            isDisabled={listaNoDisponible(instructores)}
          >
            {editando ? "Guardar cambios" : "Guardar"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default ClaseFormModal;