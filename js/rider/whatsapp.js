const WA_BASE = 'https://wa.me/573187160458?text=';
const EMAIL_TO = 'backlinerodante@gmail.com';
const MAX_WA_CHARS = 1500;

export function buildRiderMessage(items, form) {
  const lines = [
    'Hola Backline Rodante, quiero cotizar backline.'
  ];

  const evParts = [form.tipo];
  if (form.banda) evParts.push(`Banda/Artista: ${form.banda}`);
  lines.push(`Evento: ${evParts.filter(Boolean).join(' · ')}`);

  const placeParts = [form.ciudad, form.recinto].filter(Boolean);
  if (placeParts.length) lines.push(`Lugar: ${placeParts.join(' · ')}`);

  const dateParts = [form.fecha, form.loadin ? `Load-in ${form.loadin}` : ''].filter(Boolean);
  if (dateParts.length) lines.push(`Fecha: ${dateParts.join(' · ')}`);

  if (form.servicio) lines.push(`Servicio: ${form.servicio}`);

  lines.push('Equipos solicitados (Sujeto a confirmación):');
  for (const it of items) {
    const notePart = it.nota ? ` [Nota: ${it.nota}]` : '';
    lines.push(`- ${it.cantidad}x ${it.nombre}${notePart}`);
  }

  const contactParts = [form.nombre, form.contacto, form.correo].filter(Boolean);
  if (contactParts.length) lines.push(`Contacto: ${contactParts.join(' · ')}`);

  const fullText = lines.join('\n');
  const isLong = fullText.length > MAX_WA_CHARS;

  let waText = fullText;
  if (isLong) {
    const compact = [
      'Hola Backline Rodante, quiero cotizar backline.',
      `Evento: ${form.tipo}${form.banda ? ' · ' + form.banda : ''}`,
      `Lugar: ${placeParts.join(' · ')} | Fecha: ${form.fecha}`,
      `Servicio: ${form.servicio}`,
      `Equipos (${items.length} líneas, Sujeto a confirmación):`
    ];
    for (const it of items) {
      const next = `- ${it.cantidad}x ${it.nombre}`;
      if ((compact.join('\n').length + next.length + 110) > MAX_WA_CHARS) break;
      compact.push(next);
    }
    compact.push('(... lista completa y notas copiadas aparte)');
    compact.push(`Contacto: ${[form.nombre, form.contacto].filter(Boolean).join(' · ')}`);
    waText = compact.join('\n');
  }

  return {
    fullText,
    waText,
    isLong,
    waUrl: `${WA_BASE}${encodeURIComponent(waText)}`,
    mailtoUrl: `mailto:${EMAIL_TO}?subject=${encodeURIComponent('Solicitud de backline - ' + (form.ciudad || 'Colombia'))}&body=${encodeURIComponent(fullText)}`
  };
}
