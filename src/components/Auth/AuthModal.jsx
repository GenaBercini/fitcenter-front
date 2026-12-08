import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  VStack,
  Button,
  Text,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  FormControl,
  FormLabel,
  Switch,
  HStack,
  Alert,
  AlertIcon,
  AlertDescription,
  Box,
  useToast,
} from "@chakra-ui/react";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { API_URL } from "../../config/api";
import Swal from "sweetalert2";
import { useAuth } from "../../context/AuthContext";
import { FaPhoneAlt } from "react-icons/fa";
import { useFormValidation } from "../../utils/useFormValidation";
import ValidatedInput from "./ValidateInput";
import PasswordInput from "./PasswordInput";
import ImageInput from "../Landing/ImageInput";
import { FcGoogle } from "react-icons/fc";

// Foto que se usa si la persona no sube ninguna (la foto es opcional)
const IMAGEN_POR_DEFECTO =
  "https://cgkwvxeecaiaejwsuurm.supabase.co/storage/v1/object/public/user-images/public/4b194a8e-e783-4d30-8da4-3719363e89a8.png";

const FORM_INICIAL = {
  email: "",
  password: "",
  confirmPassword: "",
  nombre: "",
  apellido: "",
  direccion: "",
  celular: "",
  imagen: IMAGEN_POR_DEFECTO,
  nroMatricula: "",
  esInstructor: false,
};

// Nombres de los campos del back -> nombres del formulario
const CAMPOS_DEL_BACK = {
  first_name: "nombre",
  last_name: "apellido",
  address: "direccion",
  phone: "celular",
  email: "email",
  password: "password",
  registration_number: "nroMatricula",
};

/* ------------------------------------------------------------------ */
/* Foto de perfil: se achica antes de mandarla                         */
/* ------------------------------------------------------------------ */
const TIPOS_FOTO = ["image/png", "image/jpeg", "image/webp"];
const MAX_MB_FOTO = 10; // tamaño máximo del archivo original
const MAX_LADO_FOTO = 512; // px: suficiente para un avatar y pesa poco

const reducirFoto = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const escala = Math.min(1, MAX_LADO_FOTO / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; // las PNG transparentes quedan con fondo blanco
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen. Probá con otra."));
    };
    img.src = url;
  });

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, signIn, signUp, resendConfirmation } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [tabIndex, setTabIndex] = useState(0); // 0 = Cliente, 1 = Profesor
  const [disabledSend, setDisabledSend] = useState(true);
  const [errorGeneral, setErrorGeneral] = useState("");
  const [faltaConfirmar, setFaltaConfirmar] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [errorFoto, setErrorFoto] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  // Cartel a mostrar cuando el modal termine de cerrarse
  // (si se abre durante la animación de cierre, la página queda con aria-hidden)
  const avisoAlCerrar = useRef(null);

  const { values, errors, handleChange, validateForm, handleResetForm, setErrors } =
    useFormValidation(FORM_INICIAL, { passwordFuerte: !isLogin });

  const fotoPropia = typeof values.imagen === "string" && values.imagen.startsWith("data:image/");

  useEffect(() => {
    const requiredFields = isLogin
      ? ["email", "password"]
      : tabIndex === 1
        ? ["nombre", "apellido", "direccion", "celular", "email", "password", "confirmPassword", "nroMatricula"]
        : ["nombre", "apellido", "direccion", "celular", "email", "password", "confirmPassword"];
    setDisabledSend(requiredFields.some((field) => !values[field] || errors[field]));
  }, [values, errors, isLogin, tabIndex]);

  const limpiarAvisos = () => {
    setErrorGeneral("");
    setFaltaConfirmar(false);
  };

  const handleSetImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // para poder volver a elegir el mismo archivo
    if (!file) return;
    setErrorFoto("");

    if (!TIPOS_FOTO.includes(file.type)) {
      setErrorFoto("La foto tiene que ser PNG, JPG o WEBP.");
      return;
    }
    if (file.size > MAX_MB_FOTO * 1024 * 1024) {
      setErrorFoto(`La foto pesa más de ${MAX_MB_FOTO} MB. Elegí una más liviana.`);
      return;
    }
    try {
      handleChange("imagen", await reducirFoto(file));
    } catch (err) {
      setErrorFoto(err.message);
    }
  };

  const quitarFoto = () => {
    setErrorFoto("");
    handleChange("imagen", IMAGEN_POR_DEFECTO);
  };

  const handleLogin = async () => {
    const valid = validateForm(["email", "password"]);
    if (!valid) return;
    setLoading(true);
    limpiarAvisos();

    try {
      const loggedUser = await signIn(values.email, values.password);
      toast({
        title: "Login exitoso!",
        variant: "solid",
        isClosable: true,
        position: "bottom-left",
        status: "success",
      });
      if (loggedUser?.role === "admin") navigate("/dashboard");
      if (loggedUser?.role === "instructor") navigate("/instructor");
      if (loggedUser?.role === "professor") navigate("/professor");
      if (loggedUser?.role === "client") navigate("/home");

      handleCloseModal();
    } catch (err) {
      // El modal queda abierto con lo que se escribió, y el error se muestra adentro
      setErrorGeneral(err.message);
      setFaltaConfirmar(err.code === "email_not_confirmed");
    } finally {
      setLoading(false);
    }
  };

  const handleReenviarMail = async () => {
    setReenviando(true);
    try {
      const msg = await resendConfirmation(values.email);
      setFaltaConfirmar(false);
      setErrorGeneral("");
      toast({ title: msg, status: "success", position: "bottom-left", duration: 7000, isClosable: true });
    } catch (err) {
      setErrorGeneral(err.message);
    } finally {
      setReenviando(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/users/auth/google`;
  };

  const handleRegister = async () => {
    const fields = ["nombre", "apellido", "direccion", "celular", "email", "password", "confirmPassword"];
    if (tabIndex === 1) fields.push("nroMatricula", "esInstructor");
    const valid = validateForm(fields);
    if (!valid) {
      setErrorGeneral("Revisá los campos marcados en rojo.");
      return;
    }

    setLoading(true);
    limpiarAvisos();

    const rolUser = tabIndex === 1 ? (values.esInstructor ? "instructor" : "professor") : "client";

    try {
      const userData = {
        first_name: values.nombre.trim(),
        last_name: values.apellido.trim(),
        address: values.direccion.trim(),
        phone: values.celular.trim(),
        email: values.email.trim(),
        password: values.password,
        role: rolUser,
        // La foto es opcional: solo se manda si se eligió una
        ...(fotoPropia && { image: values.imagen }),
        ...(tabIndex === 1 && { registration_number: values.nroMatricula.trim() }),
      };
      const result = await signUp(userData);

      avisoAlCerrar.current = {
        icon: result.warnings?.length ? "warning" : "success",
        title: "¡Ya casi está!",
        html:
          `<p>${result.msg}</p>` +
          "<p style='font-size: 14px; color: #718096; margin-top: 8px;'>Tocá el link del mail para activar la cuenta. Si no lo ves, revisá la carpeta de spam.</p>" +
          (result.warnings || [])
            .map((w) => `<p style='font-size: 14px; color: #C05621; margin-top: 8px;'>${w}</p>`)
            .join(""),
      };
      handleCloseModal();
    } catch (err) {
      setErrorGeneral(err.message);
      if (err.errors) {
        const porCampo = {};
        for (const [campo, mensaje] of Object.entries(err.errors)) {
          if (CAMPOS_DEL_BACK[campo]) porCampo[CAMPOS_DEL_BACK[campo]] = mensaje;
        }
        setErrors((prev) => ({ ...prev, ...porCampo }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChangeRole = () => {
    handleResetForm(FORM_INICIAL);
    limpiarAvisos();
    setErrorFoto("");
    setTabIndex(tabIndex === 0 ? 1 : 0);
  };

  const handleCloseModal = () => {
    setIsLogin(true);
    setTabIndex(0);
    limpiarAvisos();
    setErrorFoto("");
    closeAuthModal();
    handleResetForm(FORM_INICIAL);
  };

  const cambiarModo = () => {
    limpiarAvisos();
    setIsLogin(!isLogin);
  };

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={handleCloseModal}
      isCentered
      size="xl"
      onCloseComplete={() => {
        if (!avisoAlCerrar.current) return;
        const aviso = avisoAlCerrar.current;
        avisoAlCerrar.current = null;
        Swal.fire(aviso);
      }}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader fontSize="md" textAlign="center">
          {isLogin ? "Login" : "Registro"}
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {errorGeneral && (
            <Alert status="error" rounded="md" mb={4} fontSize="sm" alignItems="flex-start">
              <AlertIcon />
              <Box>
                <AlertDescription>{errorGeneral}</AlertDescription>
                {faltaConfirmar && (
                  <Button
                    mt={2}
                    size="sm"
                    colorScheme="red"
                    variant="outline"
                    bg="white"
                    onClick={handleReenviarMail}
                    isLoading={reenviando}
                    loadingText="Enviando"
                    display="block"
                  >
                    Reenviar mail de confirmación
                  </Button>
                )}
              </Box>
            </Alert>
          )}

          <VStack spacing={4}>
            {isLogin ? (
              <>
                <ValidatedInput
                  field="email"
                  placeholder="Email"
                  type="email"
                  errors={errors}
                  values={values}
                  handleChange={handleChange}
                />
                <PasswordInput
                  field="password"
                  errors={errors}
                  values={values}
                  handleChange={handleChange}
                />
              </>
            ) : (
              <Tabs
                index={tabIndex}
                onChange={handleChangeRole}
                variant="soft-rounded"
                colorScheme="blue"
                isFitted
                isLazy
              >
                <TabList>
                  <Tab>Cliente</Tab>
                  <Tab>Profesor</Tab>
                </TabList>
                <TabPanels>
                  {[0, 1].map((idx) => (
                    <TabPanel key={idx}>
                      <VStack spacing={4}>
                        <Box textAlign="center">
                          <ImageInput handleSetImage={handleSetImage} previewUrl={values.imagen} />
                          <Text fontSize="xs" color={errorFoto ? "red.500" : "gray.500"} mt={1}>
                            {errorFoto || "Foto opcional (PNG, JPG o WEBP)."}
                            {fotoPropia && !errorFoto && (
                              <>
                                {" "}
                                <Button variant="link" size="xs" colorScheme="blue" onClick={quitarFoto}>
                                  Quitar foto
                                </Button>
                              </>
                            )}
                          </Text>
                        </Box>
                        <HStack align="flex-start">
                          <ValidatedInput
                            field="nombre"
                            placeholder="Nombre"
                            errors={errors}
                            values={values}
                            handleChange={handleChange}
                          />
                          <ValidatedInput
                            field="apellido"
                            placeholder="Apellido"
                            errors={errors}
                            values={values}
                            handleChange={handleChange}
                          />
                        </HStack>
                        <HStack align="flex-start">
                          <ValidatedInput
                            field="direccion"
                            placeholder="Dirección"
                            errors={errors}
                            values={values}
                            handleChange={handleChange}
                          />
                          <ValidatedInput
                            field="celular"
                            placeholder="Celular"
                            inputProps={{
                              InputRightElement: <FaPhoneAlt />,
                            }}
                            errors={errors}
                            values={values}
                            handleChange={handleChange}
                          />
                        </HStack>
                        <ValidatedInput
                          field="email"
                          placeholder="Email"
                          type="email"
                          errors={errors}
                          values={values}
                          handleChange={handleChange}
                        />
                        <PasswordInput
                          field="password"
                          errors={errors}
                          values={values}
                          handleChange={handleChange}
                        />
                        <PasswordInput
                          field="confirmPassword"
                          placeholder="Repetir contraseña"
                          errors={errors}
                          values={values}
                          handleChange={handleChange}
                        />
                        {tabIndex === 1 && (
                          <>
                            <ValidatedInput
                              type="nroMatricula"
                              field="nroMatricula"
                              placeholder="Numero de Matricula"
                              errors={errors}
                              values={values}
                              handleChange={handleChange}
                            />
                            <FormControl display="flex" alignItems="center">
                              <FormLabel htmlFor="instructor" mb="0">
                                Soy instructor (doy clases)
                              </FormLabel>
                              <Switch
                                id="instructor"
                                isChecked={values.esInstructor}
                                onChange={(e) => handleChange("esInstructor", e.target.checked)}
                              />
                            </FormControl>
                          </>
                        )}
                      </VStack>
                    </TabPanel>
                  ))}
                </TabPanels>
              </Tabs>
            )}
          </VStack>

          <Text
            my={2}
            fontSize="sm"
            textAlign="center"
            color="blue.500"
            cursor="pointer"
            onClick={cambiarModo}
          >
            {isLogin ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
          </Text>

          {/* Con Google la cuenta se crea como cliente: profesores e instructores
              necesitan matrícula, así que se registran con el formulario */}
          {(isLogin || tabIndex === 0) && (
            <VStack spacing={1} align="center" mt={2}>
              <Button
                mx="auto"
                w="100%"
                bg="white"
                color="gray.700"
                border="1px solid"
                borderColor="gray.300"
                leftIcon={<FcGoogle />}
                _hover={{
                  bg: "blue.600",
                  color: "white",
                }}
                _active={{
                  bg: "blue.700",
                  color: "white",
                }}
                onClick={handleGoogleLogin}
              >
                {isLogin ? "Iniciar sesión con Google" : "Registrarse con Google"}
              </Button>
              {!isLogin && (
                <Text fontSize="xs" color="gray.500">
                  Con Google te registrás como cliente.
                </Text>
              )}
            </VStack>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            colorScheme="blue"
            isLoading={loading}
            loadingText={isLogin ? "Iniciando..." : "Registrando..."}
            w="full"
            onClick={isLogin ? handleLogin : handleRegister}
            isDisabled={disabledSend}
          >
            {isLogin ? "Login" : "Registrar"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}