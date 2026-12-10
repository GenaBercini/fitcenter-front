import { useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Button,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  IconButton,
  Input,
  InputGroup,
  InputRightElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  useDisclosure,
} from "@chakra-ui/react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import Swal from "sweetalert2";

import { API_URL } from "../../config/api";
import { AYUDA, limpiar, soloNumeros, validarUsuario } from "../../utils/reglasUsuario";

const VACIO = {
  first_name: "",
  last_name: "",
  address: "",
  phone: "",
  email: "",
  password: "",
  registration_number: "",
};

export default function AddUser({ role, label, onSaved }) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState(VACIO);
  const [verPassword, setVerPassword] = useState(false);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [erroresServidor, setErroresServidor] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);

  const pideMatricula = role === "professor" || role === "instructor";
  const errores = validarUsuario(form, { pideMatricula, conCuenta: true });
  const errorDe = (campo) => erroresServidor[campo] || (intentoGuardar && errores[campo]) || "";

  const abrir = () => {
    setForm(VACIO);
    setVerPassword(false);
    setIntentoGuardar(false);
    setErroresServidor({});
    setErrorGeneral("");
    onOpen();
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErroresServidor((prev) => ({ ...prev, [name]: undefined }));
    setErrorGeneral("");
  };

  const save = async () => {
    setIntentoGuardar(true);
    if (Object.keys(errores).length) return;

    setGuardando(true);
    try {
      const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          first_name: limpiar(form.first_name),
          last_name: limpiar(form.last_name),
          address: limpiar(form.address),
          phone: soloNumeros(form.phone),
          email: limpiar(form.email).toLowerCase(),
          password: form.password,
          registration_number: limpiar(form.registration_number),
          role,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) setErroresServidor(data.errors);
        setErrorGeneral(data.message || data.msg || "No se pudo crear el usuario");
        return;
      }

      onClose();
      Swal.fire({ title: "Éxito", text: `${label} creado correctamente`, icon: "success" });
      onSaved?.();
    } catch {
      setErrorGeneral("No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const ayudaOError = (nombre) =>
    errorDe(nombre) ? (
      <FormErrorMessage>{errorDe(nombre)}</FormErrorMessage>
    ) : (
      <FormHelperText fontSize="xs">{AYUDA[nombre]}</FormHelperText>
    );

  const campo = (nombre, etiqueta, props = {}) => (
    <FormControl mb={3} isRequired={props.isRequired} isInvalid={!!errorDe(nombre)}>
      <FormLabel>{etiqueta}</FormLabel>
      <Input name={nombre} value={form[nombre]} onChange={updateField} {...props} />
      {ayudaOError(nombre)}
    </FormControl>
  );

  return (
    <>
      <Button colorScheme="blue" onClick={abrir}>
        {label}
      </Button>
      <Modal isOpen={isOpen} onClose={onClose} isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{label}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {errorGeneral && (
              <Alert status="error" rounded="md" mb={4} fontSize="sm">
                <AlertIcon />
                <AlertDescription>{errorGeneral}</AlertDescription>
              </Alert>
            )}
            {campo("first_name", "Nombre", { isRequired: true })}
            {campo("last_name", "Apellido", { isRequired: true })}
            {campo("address", "Dirección")}
            {campo("phone", "Teléfono", { inputMode: "numeric" })}
            {campo("email", "Email", { isRequired: true, type: "email" })}
            <FormControl mb={3} isRequired isInvalid={!!errorDe("password")}>
              <FormLabel>Contraseña</FormLabel>
              <InputGroup>
                <Input
                  name="password"
                  type={verPassword ? "text" : "password"}
                  value={form.password}
                  onChange={updateField}
                />
                <InputRightElement>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    aria-label={verPassword ? "Ocultar contraseña" : "Ver contraseña"}
                    icon={verPassword ? <FaRegEyeSlash /> : <FaRegEye />}
                    onClick={() => setVerPassword((v) => !v)}
                  />
                </InputRightElement>
              </InputGroup>
              {ayudaOError("password")}
            </FormControl>
            {pideMatricula && campo("registration_number", "Número de matrícula", { isRequired: true })}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cerrar
            </Button>
            <Button colorScheme="blue" onClick={save} isLoading={guardando} loadingText="Guardando">
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
