const REGLAS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  nombre: /^[\p{L}' -]{2,50}$/u,
  telefono: /^[0-9]{7,15}$/,
  matricula: /^[A-Za-z0-9-]{2,30}$/,
};

export const AYUDA = {
  first_name: "Solo letras, de 2 a 50.",
  last_name: "Solo letras, de 2 a 50.",
  phone: "Opcional. Solo números, de 7 a 15.",
  address: "Opcional. De 5 a 120 caracteres.",
  email: "Por ejemplo: nombre@mail.com",
  password: "Mínimo 6 caracteres, con 2 mayúsculas y 1 número.",
  registration_number: "Letras, números o guiones (2 a 30).",
};

export const limpiar = (valor) => String(valor ?? "").trim().replace(/\s+/g, " ");
export const soloNumeros = (valor) => limpiar(valor).replace(/[\s-]/g, "");

const passwordValida = (p) =>
  p.length >= 6 && (p.match(/[A-Z]/g) || []).length >= 2 && /[0-9]/.test(p);

export const validarUsuario = (form, { pideMatricula = false, conCuenta = false } = {}) => {
  const errores = {};
  if (!REGLAS.nombre.test(limpiar(form.first_name)))
    errores.first_name = "El nombre solo puede tener letras (2 a 50)";
  if (!REGLAS.nombre.test(limpiar(form.last_name)))
    errores.last_name = "El apellido solo puede tener letras (2 a 50)";
  if (form.phone && !REGLAS.telefono.test(soloNumeros(form.phone)))
    errores.phone = "El celular solo puede tener números (7 a 15)";
  const direccion = limpiar(form.address);
  if (direccion && (direccion.length < 5 || direccion.length > 120))
    errores.address = "La dirección debe tener entre 5 y 120 caracteres";
  if (pideMatricula && !REGLAS.matricula.test(limpiar(form.registration_number)))
    errores.registration_number = "La matrícula es obligatoria (letras, números o guiones)";
  if (conCuenta) {
    if (!REGLAS.email.test(limpiar(form.email))) errores.email = "El email no es válido";
    if (!passwordValida(form.password || ""))
      errores.password = "La contraseña debe tener 6 caracteres, 2 mayúsculas y un número";
  }
  return errores;
};
