import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Textarea,
  VStack,
  HStack,
  useToast,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import {
  MAX_CLASES_A_LA_VEZ,
  horaCorta,
  limpiar,
  useTiposDeClase,
  validarClase,
} from "../utils/clases";
import { API_URL } from "../config/api";

export default function CreateActivityModal({
  isOpen,
  onClose,
  instructorId,
  editingActivity,
  onActivitySaved,
}) {
  const [newActivity, setNewActivity] = useState({
    name: "",
    description: "",
    startTime: "",
    endTime: "",
    capacity: "",
  });
  const [loading, setLoading] = useState(false);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const toast = useToast();
  const tipos = useTiposDeClase(isOpen);

  // El instructor que crea la clase desde su perfil ya es el instructor
  const errores = validarClase(newActivity, { pedirInstructor: false });
  const errorDe = (campo) =>
    erroresServidor[campo] || (intentoGuardar && errores[campo]) || "";
  const cambiar = (campo) => (e) => {
    const valor = e.target.value;
    setNewActivity((prev) => ({ ...prev, [campo]: valor }));
    setErroresServidor((prev) => ({ ...prev, [campo]: undefined }));
  };

  useEffect(() => {
    if (editingActivity) {
      setNewActivity({
        name: editingActivity.name || "",
        description: editingActivity.description || "",
        startTime: horaCorta(editingActivity.startTime),
        endTime: horaCorta(editingActivity.endTime),
        capacity: editingActivity.capacity || "",
      });
    } else {
      setNewActivity({
        name: "",
        description: "",
        startTime: "",
        endTime: "",
        capacity: "",
      });
    }
    setIntentoGuardar(false);
    setErroresServidor({});
  }, [editingActivity, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIntentoGuardar(true);
    if (Object.keys(errores).length) return;
    setLoading(true);

    const datos = {
      ...newActivity,
      name: limpiar(newActivity.name),
      description: limpiar(newActivity.description) || null,
      capacity: Number(newActivity.capacity),
    };

    try {
      let res;
      if (editingActivity) {
        res = await fetch(
          `${API_URL}/activities/${editingActivity.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...datos,
              instructorId,
              approved: editingActivity.approved,
            }),
          },
        );
      } else {
        res = await fetch(`${API_URL}/activities`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instructorId,
            ...datos,
            approved: false,
          }),
        });
      }

      if (!res.ok) {
        // El back responde { msg, errors } (por ejemplo, si ya hay 2 clases
        // del mismo tipo en ese horario)
        const txt = await res.text();
        let data = {};
        try {
          data = JSON.parse(txt);
        } catch {
          data = { msg: txt };
        }
        if (data.errors && res.status !== 409) setErroresServidor(data.errors);
        throw new Error(data.msg || "Error al procesar la actividad");
      }

      toast({
        title: editingActivity ? "Actividad actualizada" : "Actividad creada",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      if (onActivitySaved) await onActivitySaved();
      onClose();
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 6000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="md" overflow="hidden">
        <ModalHeader bg="blue.600" color="white" fontWeight="bold" pb={3}>
          {editingActivity ? "Editar Actividad" : "Crear Nueva Actividad"}
        </ModalHeader>
        <ModalCloseButton color="white" />
        <form onSubmit={handleSubmit} noValidate>
          <ModalBody pt={4}>
            <VStack spacing={4}>
              <FormControl isRequired isInvalid={!!errorDe("name")}>
                <FormLabel>Tipo de clase</FormLabel>
                <Input
                  placeholder="Ej: CrossFit, Pilates, Funcional..."
                  list="tipos-de-clase-instructor"
                  autoComplete="off"
                  value={newActivity.name}
                  onChange={cambiar("name")}
                />
                <datalist id="tipos-de-clase-instructor">
                  {tipos.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                {errorDe("name") ? (
                  <FormErrorMessage>{errorDe("name")}</FormErrorMessage>
                ) : (
                  <FormHelperText fontSize="xs">
                    Elegí uno existente o escribí uno nuevo. Puede haber hasta{" "}
                    {MAX_CLASES_A_LA_VEZ} clases del mismo tipo a la vez.
                  </FormHelperText>
                )}
              </FormControl>

              <FormControl isInvalid={!!errorDe("description")}>
                <FormLabel>Descripción</FormLabel>
                <Textarea
                  placeholder="Breve descripción"
                  value={newActivity.description}
                  onChange={cambiar("description")}
                />
                <FormErrorMessage>{errorDe("description")}</FormErrorMessage>
              </FormControl>

              <HStack w="100%" align="flex-start">
                <FormControl isRequired isInvalid={!!errorDe("startTime")}>
                  <FormLabel>Hora de Inicio</FormLabel>
                  <Input
                    type="time"
                    value={newActivity.startTime}
                    onChange={cambiar("startTime")}
                  />
                  <FormErrorMessage>{errorDe("startTime")}</FormErrorMessage>
                </FormControl>

                <FormControl isRequired isInvalid={!!errorDe("endTime")}>
                  <FormLabel>Hora de Fin</FormLabel>
                  <Input
                    type="time"
                    value={newActivity.endTime}
                    onChange={cambiar("endTime")}
                  />
                  <FormErrorMessage>{errorDe("endTime")}</FormErrorMessage>
                </FormControl>
              </HStack>

              <FormControl isRequired isInvalid={!!errorDe("capacity")}>
                <FormLabel>Cupo Máximo</FormLabel>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={newActivity.capacity}
                  onChange={cambiar("capacity")}
                />
                <FormErrorMessage>{errorDe("capacity")}</FormErrorMessage>
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" colorScheme="red" mr={3} onClick={onClose}>
              Cancelar
            </Button>
            <Button colorScheme="blue" type="submit" isLoading={loading}>
              {editingActivity ? "Guardar Cambios" : "Crear Actividad"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}