import { useEffect, useState } from "react";
import { API_URL } from "../config/api";

export const MAX_CLASES_A_LA_VEZ = 2;

export const LIMITES_CLASE = {
  name: { min: 2, max: 40 },
  description: { max: 500 },
  capacity: { min: 1, max: 500 },
};

export const limpiar = (valor) => String(valor ?? "").trim().replace(/\s+/g, " ");

export const aMinutos = (hora) => {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(hora ?? "").trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
};

export const horaCorta = (hora) => (hora ? String(hora).slice(0, 5) : "");

export const validarClase = (datos, { pedirInstructor = true } = {}) => {
  const { name, description, startTime, endTime, capacity, instructorId } = datos;
  const errores = {};
  const { name: limNombre, description: limDesc, capacity: limCupo } = LIMITES_CLASE;

  const tipo = limpiar(name);
  if (!tipo) errores.name = "El tipo de clase es obligatorio";
  else if (tipo.length < limNombre.min || tipo.length > limNombre.max)
    errores.name = `El tipo debe tener entre ${limNombre.min} y ${limNombre.max} caracteres`;
  else if (!/\p{L}/u.test(tipo)) errores.name = "El tipo tiene que incluir letras";
  else if (!/^[\p{L}\d .&/-]+$/u.test(tipo))
    errores.name = "Solo se permiten letras, números, espacios y - . & /";

  if (description && limpiar(description).length > limDesc.max)
    errores.description = `La descripción no puede superar los ${limDesc.max} caracteres`;

  const inicio = aMinutos(startTime);
  const fin = aMinutos(endTime);
  if (!startTime) errores.startTime = "Indicá la hora de inicio";
  else if (inicio === null) errores.startTime = "Hora no válida";
  if (!endTime) errores.endTime = "Indicá la hora de fin";
  else if (fin === null) errores.endTime = "Hora no válida";
  else if (inicio !== null && fin <= inicio)
    errores.endTime = "Tiene que ser posterior al inicio";

  const cupo = Number(capacity);
  if (capacity === "" || capacity === null || capacity === undefined)
    errores.capacity = "El cupo es obligatorio";
  else if (!Number.isInteger(cupo)) errores.capacity = "El cupo tiene que ser un número entero";
  else if (cupo < limCupo.min || cupo > limCupo.max)
    errores.capacity = `El cupo debe estar entre ${limCupo.min} y ${limCupo.max}`;

  if (pedirInstructor && !instructorId)
    errores.instructorId = "Elegí el instructor que dicta la clase";

  return errores;
};

export const useTiposDeClase = (activo = true) => {
  const [tipos, setTipos] = useState([]);

  useEffect(() => {
    if (!activo) return;
    let cancelado = false;
    fetch(`${API_URL}/activities`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (cancelado) return;
        const porClave = new Map();
        for (const a of Array.isArray(data) ? data : []) {
          const nombre = limpiar(a?.name);
          if (nombre && !porClave.has(nombre.toLowerCase())) porClave.set(nombre.toLowerCase(), nombre);
        }
        setTipos([...porClave.values()].sort((a, b) => a.localeCompare(b)));
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [activo]);

  return tipos;
};