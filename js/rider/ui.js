import { initDevMode } from '../dev.js';
import { createRiderState } from './state.js';
import { buildRiderMessage } from './whatsapp.js';
import { updateStagePlot } from './stageplot.js';

const ERR_TEXT = 'Falta este dato para poder cotizar.';
const EMPTY_TEXT = 'Aún no has agregado equipos. Empieza con una plantilla.';
const TOAST_SUCCESS = 'Listo. Abrimos WhatsApp con tu solicitud.';

async function initRiderBuilder() {
  document.documentElement.classList.add('js-ready');
  await initDevMode();

  const app = document.getElementById('rider-app');
  if (!app) return;

  let catalog;
  try {
    const res = await fetch('/assets/data/rider-catalogo.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    catalog = await res.json();
  } catch {
    return;
  }

  app.hidden = false;
  const state = createRiderState(catalog);

  const tplId = new URLSearchParams(window.location.search).get('plantilla');
  if (tplId) state.applyTemplate(tplId);

  const els = {
    templates: document.getElementById('rider-templates'),
    tabs: document.getElementById('rider-cat-tabs'),
    catalog: document.getElementById('rider-catalog'),
    selected: document.getElementById('rider-selected'),
    empty: document.getElementById('rider-empty'),
    stagePlot: document.getElementById('stageplot-wrap'),
    errSummary: document.getElementById('rider-error-summary'),
    sendWa: document.getElementById('rider-send-wa'),
    copyBtn: document.getElementById('rider-copy'),
    mailto: document.getElementById('rider-mailto'),
    printBtn: document.getElementById('rider-print'),
    clearBtn: document.getElementById('rider-clear'),
    printDetails: document.getElementById('rider-print-details'),
    toast: document.getElementById('rider-toast'),
    fields: {
      banda: document.getElementById('ev-banda'),
      tipo: document.getElementById('ev-tipo'),
      ciudad: document.getElementById('ev-ciudad'),
      recinto: document.getElementById('ev-recinto'),
      fecha: document.getElementById('ev-fecha'),
      loadin: document.getElementById('ev-loadin'),
      servicio: document.getElementById('ev-servicio'),
      nombre: document.getElementById('ct-nombre'),
      contacto: document.getElementById('ct-telefono'),
      correo: document.getElementById('ct-correo')
    }
  };

  function readForm() {
    return {
      banda: els.fields.banda.value.trim(),
      tipo: els.fields.tipo.value.trim(),
      ciudad: els.fields.ciudad.value.trim(),
      recinto: els.fields.recinto.value.trim(),
      fecha: els.fields.fecha.value.trim(),
      loadin: els.fields.loadin.value.trim(),
      servicio: els.fields.servicio.value.trim(),
      nombre: els.fields.nombre.value.trim(),
      contacto: els.fields.contacto.value.trim(),
      correo: els.fields.correo.value.trim()
    };
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 5000);
  }

  function renderTemplates() {
    els.templates.replaceChildren();
    for (const tpl of catalog.plantillas) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'template-card';
      btn.dataset.templateId = tpl.id;

      const tag = document.createElement('span');
      tag.className = 'mono text-lima';
      tag.textContent = 'USAR PLANTILLA';

      const name = document.createElement('strong');
      name.textContent = tpl.nombre;

      const desc = document.createElement('span');
      desc.className = 'text-muted';
      desc.textContent = tpl.resumen;

      btn.append(tag, name, desc);
      btn.addEventListener('click', () => {
        state.applyTemplate(tpl.id);
        renderAll();
        showToast(`Plantilla aplicada: ${tpl.nombre}`);
      });
      els.templates.appendChild(btn);
    }
  }

  function renderTabs() {
    els.tabs.replaceChildren();
    const active = state.getActiveCategory();
    const tabs = [];
    for (const cat of catalog.categorias) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.className = 'chip';
      btn.textContent = cat.nombre;
      btn.setAttribute('aria-selected', cat.id === active ? 'true' : 'false');
      btn.addEventListener('click', () => {
        state.setActiveCategory(cat.id);
        renderTabs();
        renderCatalog();
      });
      tabs.push(btn);
      els.tabs.appendChild(btn);
    }
    tabs.forEach((btn, idx) => {
      btn.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        ev.preventDefault();
        const nextIdx = ev.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        const nextCat = catalog.categorias[nextIdx];
        if (!nextCat) return;
        state.setActiveCategory(nextCat.id);
        renderTabs();
        renderCatalog();
        els.tabs.children[nextIdx]?.focus();
      });
    });
  }

  function renderCatalog() {
    els.catalog.replaceChildren();
    const active = state.getActiveCategory();
    const cat = catalog.categorias.find((c) => c.id === active) || catalog.categorias[0];
    if (!cat) return;

    for (const item of cat.items) {
      const card = document.createElement('div');
      card.className = 'catalog-item';

      const head = document.createElement('div');
      head.className = 'catalog-item__head';

      const info = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = item.nombre;
      const status = document.createElement('span');
      status.className = 'mono text-muted';
      status.textContent = 'Sujeto a confirmación';
      info.append(title, status);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn--secondary btn--compact';
      addBtn.textContent = 'Agregar al rider';
      addBtn.addEventListener('click', () => {
        addBtn.classList.remove('is-latching');
        void addBtn.offsetWidth;
        addBtn.classList.add('is-latching');
        state.addItem(item.id, 1, '');
        renderSelected();
      });

      head.append(info, addBtn);
      card.appendChild(head);
      els.catalog.appendChild(card);
    }
  }

  function renderSelected() {
    const items = state.getSelected();
    els.selected.replaceChildren();
    els.empty.hidden = items.length > 0;

    for (const it of items) {
      const li = document.createElement('li');
      li.className = 'rider-selected-row';

      const top = document.createElement('div');
      top.className = 'rider-selected-row__top';

      const titleWrap = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = it.nombre;
      const badge = document.createElement('div');
      badge.className = 'mono text-muted';
      badge.textContent = 'Sujeto a confirmación';
      titleWrap.append(title, badge);

      const qtyCtrl = document.createElement('div');
      qtyCtrl.className = 'qty-control';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'qty-control__btn';
      minus.setAttribute('aria-label', `Disminuir cantidad de ${it.nombre}`);
      minus.textContent = '−';
      minus.addEventListener('click', () => {
        state.setQuantity(it.id, it.cantidad - 1);
        renderSelected();
      });

      const val = document.createElement('span');
      val.className = 'qty-control__val';
      val.textContent = String(it.cantidad);

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'qty-control__btn';
      plus.setAttribute('aria-label', `Aumentar cantidad de ${it.nombre}`);
      plus.textContent = '+';
      plus.addEventListener('click', () => {
        state.setQuantity(it.id, it.cantidad + 1);
        renderSelected();
      });

      qtyCtrl.append(minus, val, plus);
      top.append(titleWrap, qtyCtrl);

      const noteField = document.createElement('div');
      noteField.className = 'field';
      const noteLabel = document.createElement('label');
      noteLabel.className = 'field__label';
      const noteId = `nota-${it.id}`;
      noteLabel.setAttribute('for', noteId);
      noteLabel.textContent = `Nota opcional para ${it.nombre}`;
      const noteInput = document.createElement('input');
      noteInput.type = 'text';
      noteInput.id = noteId;
      noteInput.className = 'field__input';
      noteInput.maxLength = 140;
      noteInput.value = it.nota;
      noteInput.placeholder = 'Ej. configuración o detalle de rider';
      noteInput.addEventListener('input', () => {
        state.setNote(it.id, noteInput.value);
        syncOutputs();
      });
      noteField.append(noteLabel, noteInput);

      li.append(top, noteField);
      els.selected.appendChild(li);
    }

    updateStagePlot(els.stagePlot, state.getActiveZones());
    syncProgress(items.length);
    syncOutputs();
  }

  function syncProgress(itemCount) {
    const form = readForm();
    const steps = {
      1: itemCount > 0,
      2: itemCount > 0,
      3: Boolean(form.ciudad && form.fecha),
      4: Boolean(form.nombre && form.contacto)
    };
    for (const node of document.querySelectorAll('[data-step-ind]')) {
      const idx = Number(node.dataset.stepInd);
      node.classList.toggle('is-done', Boolean(steps[idx]));
    }
  }

  function syncOutputs() {
    const items = state.getSelected();
    const form = readForm();
    const msg = buildRiderMessage(items, form);
    els.mailto.href = msg.mailtoUrl;
    els.copyBtn.hidden = items.length === 0;

    // Actualizar tabla de impresión limpia
    els.printDetails.replaceChildren();
    const meta = document.createElement('p');
    meta.textContent = `Evento: ${form.tipo}${form.banda ? ' · ' + form.banda : ''} · Ciudad: ${form.ciudad || '—'} · Recinto: ${form.recinto || '—'} · Fecha: ${form.fecha || '—'} · Servicio: ${form.servicio}`;
    const contactP = document.createElement('p');
    contactP.textContent = `Solicitante: ${form.nombre || '—'} · Teléfono: ${form.contacto || '—'}${form.correo ? ' · Correo: ' + form.correo : ''}`;
    const tbl = document.createElement('table');
    tbl.className = 'print-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    for (const h of ['Cantidad', 'Equipo (genérico)', 'Nota', 'Estado']) {
      const th = document.createElement('th');
      th.textContent = h;
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    const tbody = document.createElement('tbody');
    for (const it of items) {
      const tr = document.createElement('tr');
      for (const c of [String(it.cantidad), it.nombre, it.nota || '—', 'Sujeto a confirmación']) {
        const td = document.createElement('td');
        td.textContent = c;
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    tbl.append(thead, tbody);
    els.printDetails.append(meta, contactP, tbl);
  }

  function setFieldError(inputEl, errId, hasError) {
    const errEl = document.getElementById(errId);
    if (hasError) {
      inputEl.setAttribute('aria-invalid', 'true');
      if (errEl) {
        errEl.textContent = ERR_TEXT;
        errEl.hidden = false;
      }
    } else {
      inputEl.removeAttribute('aria-invalid');
      if (errEl) errEl.hidden = true;
    }
  }

  function validateAndSend() {
    const items = state.getSelected();
    const form = readForm();
    const problems = [];
    let firstFocus = null;

    if (items.length === 0) {
      problems.push(EMPTY_TEXT);
      firstFocus = els.templates.querySelector('button') || els.tabs.querySelector('button');
    }

    const req = [
      [els.fields.ciudad, 'err-ev-ciudad', !form.ciudad, 'Ciudad'],
      [els.fields.fecha, 'err-ev-fecha', !form.fecha, 'Fecha del evento'],
      [els.fields.nombre, 'err-ct-nombre', !form.nombre, 'Tu nombre'],
      [els.fields.contacto, 'err-ct-telefono', !form.contacto, 'Teléfono o WhatsApp']
    ];

    for (const [el, errId, missing, label] of req) {
      setFieldError(el, errId, missing);
      if (missing) {
        problems.push(`${label}: ${ERR_TEXT}`);
        if (!firstFocus) firstFocus = el;
      }
    }

    if (problems.length > 0) {
      els.errSummary.replaceChildren();
      const title = document.createElement('strong');
      title.textContent = 'Revisa estos datos antes de enviar:';
      const ul = document.createElement('ul');
      for (const p of problems) {
        const li = document.createElement('li');
        li.textContent = p;
        ul.appendChild(li);
      }
      els.errSummary.append(title, ul);
      els.errSummary.hidden = false;
      if (firstFocus) firstFocus.focus();
      return;
    }

    els.errSummary.hidden = true;
    const msg = buildRiderMessage(items, form);
    syncOutputs();
    window.open(msg.waUrl, '_blank', 'noopener,noreferrer');
    showToast(TOAST_SUCCESS);
  }

  function renderAll() {
    renderTabs();
    renderCatalog();
    renderSelected();
  }

  for (const [key, field] of Object.entries(els.fields)) {
    const errMap = { ciudad: 'err-ev-ciudad', fecha: 'err-ev-fecha', nombre: 'err-ct-nombre', contacto: 'err-ct-telefono' };
    field.addEventListener('input', () => {
      if (errMap[key] && field.value.trim()) setFieldError(field, errMap[key], false);
      syncProgress(state.getSelected().length);
      syncOutputs();
    });
  }

  els.sendWa.addEventListener('click', validateAndSend);

  els.clearBtn.addEventListener('click', () => {
    state.clear();
    els.errSummary.hidden = true;
    renderSelected();
  });

  els.printBtn.addEventListener('click', () => {
    syncOutputs();
    window.print();
  });

  els.copyBtn.addEventListener('click', async () => {
    const msg = buildRiderMessage(state.getSelected(), readForm());
    try {
      await navigator.clipboard.writeText(msg.fullText);
      showToast('Resumen completo copiado al portapapeles.');
    } catch {
      showToast('No pudimos copiar automáticamente; usa el botón Enviar por correo.');
    }
  });

  renderTemplates();
  renderAll();
}

initRiderBuilder();
