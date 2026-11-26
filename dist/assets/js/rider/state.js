const STORAGE_KEY = 'rodante_rider_items_v1';

export function createRiderState(catalog) {
  const itemsById = new Map();
  for (const cat of catalog.categorias) {
    for (const item of cat.items) {
      itemsById.set(item.id, { ...item, categoria: cat.nombre });
    }
  }

  let selected = loadSavedItems(itemsById);
  let activeCategory = catalog.categorias[0]?.id || '';

  function persist() {
    try {
      const compact = selected.map(({ id, cantidad, nota }) => ({ id, cantidad, nota }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Sin almacenamiento local disponible: continúa en memoria
    }
  }

  function getSelected() {
    return selected.map((s) => ({ ...s }));
  }

  function addItem(id, cantidad = 1, nota = '') {
    const def = itemsById.get(id);
    if (!def) return;
    const existing = selected.find((s) => s.id === id);
    if (existing) {
      existing.cantidad = clampQty(existing.cantidad + cantidad);
      if (nota) existing.nota = nota;
    } else {
      selected.push({
        id: def.id,
        nombre: def.nombre,
        zona: def.zona,
        categoria: def.categoria,
        cantidad: clampQty(cantidad),
        nota: String(nota || '').slice(0, 140)
      });
    }
    persist();
  }

  function setQuantity(id, nextQty) {
    const idx = selected.findIndex((s) => s.id === id);
    if (idx === -1) return;
    if (nextQty <= 0) {
      selected.splice(idx, 1);
    } else {
      selected[idx].cantidad = clampQty(nextQty);
    }
    persist();
  }

  function setNote(id, nota) {
    const item = selected.find((s) => s.id === id);
    if (!item) return;
    item.nota = String(nota || '').slice(0, 140);
    persist();
  }

  function applyTemplate(templateId) {
    const tpl = catalog.plantillas.find((p) => p.id === templateId);
    if (!tpl) return false;
    selected = [];
    for (const entry of tpl.items) {
      const def = itemsById.get(entry.id);
      if (!def) continue;
      selected.push({
        id: def.id,
        nombre: def.nombre,
        zona: def.zona,
        categoria: def.categoria,
        cantidad: clampQty(entry.cantidad),
        nota: String(entry.nota || '').slice(0, 140)
      });
    }
    persist();
    return true;
  }

  function clear() {
    selected = [];
    persist();
  }

  function getActiveZones() {
    const zones = new Set();
    for (const s of selected) {
      if (s.zona && s.zona !== 'accesorios') zones.add(s.zona);
    }
    return zones;
  }

  function getActiveCategory() {
    return activeCategory;
  }

  function setActiveCategory(catId) {
    activeCategory = catId;
  }

  return {
    getSelected,
    addItem,
    setQuantity,
    setNote,
    applyTemplate,
    clear,
    getActiveZones,
    getActiveCategory,
    setActiveCategory
  };
}

function clampQty(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return 1;
  return Math.max(1, Math.min(99, Math.round(num)));
}

function loadSavedItems(itemsById) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out = [];
    for (const row of parsed) {
      const def = itemsById.get(row?.id);
      if (!def) continue;
      out.push({
        id: def.id,
        nombre: def.nombre,
        zona: def.zona,
        categoria: def.categoria,
        cantidad: clampQty(row.cantidad),
        nota: String(row.nota || '').slice(0, 140)
      });
    }
    return out;
  } catch {
    return [];
  }
}
