import { useState } from "react";

// opciones.passwordFuerte: si es false (login), la contraseña solo tiene que no estar vacía.
// Las reglas de 6 caracteres, 2 mayúsculas y un número son para crear la cuenta.
export function useFormValidation(initialValues = {}, { passwordFuerte = true } = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  // Campos que la persona ya tocó: solo esos muestran error mientras escribe
  const [touched, setTouched] = useState({});

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password) =>
    /.{6,}/.test(password) &&
    (password.match(/[A-Z]/g) || []).length >= 2 &&
    /[0-9]/.test(password);
  // Mismas reglas que valida el back al registrar (users.controller.js)
  const validateAddress = (address) => {
    const largo = String(address || "").trim().length;
    return largo >= 5 && largo <= 120;
  };
  const validateMatricula = (mat) => /^[A-Za-z0-9-]{2,30}$/.test(String(mat || "").trim());
  const validateName = (name) => /^[\p{L}' -]{2,50}$/u.test(String(name || "").trim());
  const validatePhone = (phone) => /^[0-9]{7,15}$/.test(String(phone || "").replace(/[\s-]/g, ""));

  const validateForm = (fields = Object.keys(values), valuesToValidate = values) => {
    const newErrors = {};

    fields.forEach((field) => {
      const value = valuesToValidate[field];
      switch (field) {
        case "email":
          if (!value) newErrors.email = "El email es obligatorio";
          else if (!validateEmail(value)) newErrors.email = "Email inválido";
          break;
        case "password":
          if (!value) newErrors.password = "La contraseña es obligatoria";
          else if (passwordFuerte && !validatePassword(value))
            newErrors.password =
              "Contraseña debe tener 6 caracteres, 2 mayúsculas y un número";
          break;
        case "confirmPassword":
          if (!value) newErrors.confirmPassword = "Repetí la contraseña";
          else if (value !== valuesToValidate.password)
            newErrors.confirmPassword = "Las contraseñas no coinciden";
          break;
        case "nombre":
        case "apellido": {
          const etiqueta = field === "nombre" ? "El nombre" : "El apellido";
          if (!value || !String(value).trim()) newErrors[field] = `${etiqueta} es obligatorio`;
          else if (!validateName(value))
            newErrors[field] = `${etiqueta} solo puede tener letras (2 a 50)`;
          break;
        }
        case "celular":
          if (!value || !String(value).trim()) newErrors.celular = "El celular es obligatorio";
          else if (!validatePhone(value))
            newErrors.celular = "El celular solo puede tener números (7 a 15)";
          break;
        case "direccion":
          if (!value || !String(value).trim()) newErrors.direccion = "La dirección es obligatoria";
          else if (!validateAddress(value))
            newErrors.direccion = "La dirección debe tener entre 5 y 120 caracteres";
          break;
        case "imagen":
          // La foto es opcional: no se valida acá (el tipo y el tamaño se controlan al elegirla)
          break;
        case "nroMatricula":
          if (!value) newErrors.nroMatricula = "La matrícula es obligatoria";
          else if (!validateMatricula(value)) {
            newErrors.nroMatricula =
              "Matrícula: letras, números o guiones (2 a 30)";
          }
          break;
        case "esInstructor":
          if (typeof value !== "boolean")
            newErrors.esInstructor = "Debe ser verdadero o falso";
          break;
        default:
          break;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    const newValues = { ...values, [field]: value };
    const newTouched = { ...touched, [field]: true };
    setValues(newValues);
    setTouched(newTouched);
    validateForm(Object.keys(newTouched), newValues);
  };

  const handleResetForm = (initialValues) => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };

  return {
    values,
    errors,
    handleChange,
    validateForm,
    setValues,
    setErrors,
    handleResetForm,
  };
}