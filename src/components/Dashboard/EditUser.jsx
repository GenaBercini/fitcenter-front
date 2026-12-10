import { useRef, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Button,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  useDisclosure,
} from "@chakra-ui/react";
import Swal from "sweetalert2";
import { API_URL } from "../../config/api";

// Mismas reglas que valida el back
const REGLAS = {
  nombre: /^[\p{L}' -]{2,50}$/u,
  telefono: /^[0-9]{7,15}$/,
  matricula: /^[A-Za-z0-9-]{2,30}$/,
};

const limpiar = (valor) => String(valor ?? "").trim().replace(/\s+/g, " ");

const validar = (form, pideMatricula) => {
  const errores = {};
  if (!REGLAS.nombre.test(limpiar(form.first_name)))
    errores.first_name = "El nombre solo puede tener letras (2 a 50)";
  if (!REGLAS.nombre.test(limpiar(form.last_name)))
    errores.last_name = "El apellido solo puede tener letras (2 a 50)";
  if (form.phone && !REGLAS.telefono.test(limpiar(form.phone).replace(/[\s-]/g, "")))
    errores.phone = "El celular solo puede tener números (7 a 15)";
  const direccion = limpiar(form.address);
  if (direccion && (direccion.length < 5 || direccion.length > 120))
    errores.address = "La dirección debe tener entre 5 y 120 caracteres";
  if (pideMatricula && !REGLAS.matricula.test(limpiar(form.registration_number)))
    errores.registration_number = "La matrícula es obligatoria (letras, números o guiones)";
  return errores;
};

const desdeUsuario = (u) => ({
  first_name: u.first_name || "",
  last_name: u.last_name || "",
  phone: u.phone || "",
  address: u.address || "",
  registration_number: u.registration_number || "",
});

function EditUser({ user, onSaved }) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState(desdeUsuario(user));
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);
  const guardado = useRef(false);

  const pideMatricula = user.role === "professor" || user.role === "instructor";
  const errores = validar(form, pideMatricula);
  const errorDe = (campo) => erroresServidor[campo] || (intentoGuardar && errores[campo]) || "";

  const abrir = () => {
    setForm(desdeUsuario(user));
    setIntentoGuardar(false);
    setErroresServidor({});
    setErrorGeneral("");
    onOpen();
  };

  const cambiar = (campo) => (e) => {
    const valor = e.target.value;
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErroresServidor((prev) => ({ ...prev, [campo]: undefined }));
    setErrorGeneral("");
  };

  const guardar = async () => {
    setIntentoGuardar(true);
    if (Object.keys(errores).length) return;

    setGuardando(true);
    try {
      const res = await fetch(`${API_URL}/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: limpiar(form.first_name),
          last_name: limpiar(form.last_name),
          phone: limpiar(form.phone).replace(/[\s-]/g, "") || undefined,
          address: limpiar(form.address) || undefined,
          ...(pideMatricula && { registration_number: limpiar(form.registration_number) }),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        if (data.errors) setErroresServidor(data.errors);
        setErrorGeneral(data.message || data.msg || "No se pudo guardar");
        return;
      }
      guardado.current = true;
      onClose();
      if (onSaved) onSaved(data.data);
    } catch {
      setErrorGeneral("No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const campo = (nombre, etiqueta, props = {}) => (
    <FormControl isInvalid={!!errorDe(nombre)} isRequired={props.isRequired}>
      <FormLabel fontSize="sm">{etiqueta}</FormLabel>
      <Input value={form[nombre]} onChange={cambiar(nombre)} {...props} />
      <FormErrorMessage>{errorDe(nombre)}</FormErrorMessage>
    </FormControl>
  );

  return (
    <>
      <Button onClick={abrir}>Editar</Button>

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        isCentered
        size="lg"
        onCloseComplete={() => {
          if (!guardado.current) return;
          guardado.current = false;
          Swal.fire({
            title: "Cambios guardados",
            text: `Se actualizaron los datos de ${limpiar(form.first_name)} ${limpiar(form.last_name)}.`,
            icon: "success",
            timer: 1800,
            showConfirmButton: false,
          });
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Editar usuario</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {errorGeneral && (
              <Alert status="error" rounded="md" mb={4} fontSize="sm">
                <AlertIcon />
                <AlertDescription>{errorGeneral}</AlertDescription>
              </Alert>
            )}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              {campo("first_name", "Nombre", { isRequired: true })}
              {campo("last_name", "Apellido", { isRequired: true })}
              {campo("phone", "Teléfono", { inputMode: "numeric" })}
              {campo("address", "Dirección")}
              {pideMatricula && campo("registration_number", "Matrícula", { isRequired: true })}
              <FormControl>
                <FormLabel fontSize="sm">Email</FormLabel>
                <Input value={user.email} isReadOnly bg="gray.50" />
              </FormControl>
            </SimpleGrid>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancelar
            </Button>
            <Button colorScheme="blue" onClick={guardar} isLoading={guardando} loadingText="Guardando">
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default EditUser;
