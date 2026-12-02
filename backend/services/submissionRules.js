/**
 * Reglas de validación de las respuestas de un formulario censal.
 * Se usan al guardar un borrador, al enviar (RF-011) y en la validación de
 * datos del Técnico DAE (RF-012).
 */

function isEmpty(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

/**
 * Normaliza el valor según el tipo del campo. Devuelve { value, error }.
 */
function normalizeValue(field, raw) {
  if (isEmpty(raw)) return { value: null };

  switch (field.type) {
    case 'number': {
      const n = typeof raw === 'number' ? raw : Number(String(raw).replace(',', '.'));
      if (!Number.isFinite(n)) return { error: `"${field.label}" debe ser un número` };
      if (field.min !== undefined && field.min !== null && n < field.min) {
        return { error: `"${field.label}" debe ser mayor o igual a ${field.min}` };
      }
      if (field.max !== undefined && field.max !== null && n > field.max) {
        return { error: `"${field.label}" debe ser menor o igual a ${field.max}` };
      }
      return { value: n };
    }
    case 'boolean':
      if (typeof raw === 'boolean') return { value: raw };
      if (raw === 'true' || raw === 'false') return { value: raw === 'true' };
      return { error: `"${field.label}" debe ser Sí o No` };
    case 'select':
      if (!field.options.includes(String(raw))) return { error: `"${field.label}" tiene una opción no válida` };
      return { value: String(raw) };
    case 'date': {
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return { error: `"${field.label}" debe ser una fecha válida` };
      return { value: d.toISOString().slice(0, 10) };
    }
    default: {
      const s = String(raw).trim();
      if (s.length > 2000) return { error: `"${field.label}" no puede superar 2000 caracteres` };
      return { value: s };
    }
  }
}

/**
 * Convierte el objeto { fieldId: valor } recibido del cliente en el arreglo
 * de respuestas del documento, validando tipos y rangos.
 * Si strict = true, también exige los campos obligatorios (envío final).
 */
function buildResponses(form, input, { strict = false } = {}) {
  const errors = [];
  const responses = [];
  const source = input && typeof input === 'object' ? input : {};

  for (const field of form.fields) {
    const { value, error } = normalizeValue(field, source[field.fieldId]);
    if (error) {
      errors.push(error);
      continue;
    }
    if (strict && field.required && value === null) {
      errors.push(`"${field.label}" es obligatorio`);
      continue;
    }
    if (value !== null) responses.push({ fieldId: field.fieldId, value });
  }

  return { responses, errors };
}

/**
 * Validación de datos para el Técnico DAE (RF-012): ejecuta las reglas sobre
 * un envío y devuelve la lista de verificaciones con su resultado.
 */
function runChecks(form, submission) {
  const values = {};
  (submission.responses || []).forEach((r) => {
    values[r.fieldId] = r.value;
  });

  const checks = [];
  for (const field of form.fields) {
    const { error } = normalizeValue(field, values[field.fieldId]);
    if (field.required && isEmpty(values[field.fieldId])) {
      checks.push({ rule: `Obligatorio: ${field.label}`, passed: false, message: 'Campo obligatorio sin respuesta' });
    } else if (error) {
      checks.push({ rule: `Formato: ${field.label}`, passed: false, message: error });
    } else {
      checks.push({ rule: `Campo: ${field.label}`, passed: true, message: 'Correcto' });
    }
  }

  // Regla de coherencia: la matrícula por sexo debe sumar la matrícula total.
  const fieldIds = form.fields.map((f) => f.fieldId);
  if (['matricula_total', 'matricula_hombres', 'matricula_mujeres'].every((id) => fieldIds.includes(id))) {
    const total = Number(values.matricula_total);
    const sum = Number(values.matricula_hombres) + Number(values.matricula_mujeres);
    const passed = Number.isFinite(total) && Number.isFinite(sum) && total === sum;
    checks.push({
      rule: 'Coherencia: hombres + mujeres = matrícula total',
      passed,
      message: passed ? 'La matrícula por sexo coincide con el total' : `Suma por sexo (${sum}) distinta del total (${total})`,
    });
  }

  return checks;
}

module.exports = { buildResponses, runChecks, normalizeValue };
