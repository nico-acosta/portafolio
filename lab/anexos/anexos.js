// Directorio de anexos · Nicolás Acosta · nicolasacosta.cl
(() => {
  const $ = (id) => document.getElementById(id);
  const q = $('ax-q'), selArea = $('ax-area'), lista = $('ax-lista'),
        vacio = $('ax-vacio'), cuenta = $('ax-n'), toast = $('ax-toast');
  let datos = [];

  // Quita tildes y pasa a minúsculas para comparar
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Resalta los términos buscados sin romper las tildes del texto original
  function resaltar(texto, terminos) {
    if (!terminos.length) return esc(texto);
    const n = norm(texto);
    const marcas = new Array(texto.length).fill(false);
    for (const t of terminos) {
      let i = n.indexOf(t);
      while (i !== -1) { for (let k = i; k < i + t.length; k++) marcas[k] = true; i = n.indexOf(t, i + 1); }
    }
    let out = '', abierto = false;
    for (let i = 0; i < texto.length; i++) {
      if (marcas[i] && !abierto) { out += '<mark>'; abierto = true; }
      if (!marcas[i] && abierto) { out += '</mark>'; abierto = false; }
      out += esc(texto[i]);
    }
    return out + (abierto ? '</mark>' : '');
  }

  function pintar() {
    const terminos = norm(q.value).split(/\s+/).filter(Boolean);
    const area = selArea.value;
    const grupos = new Map();
    let total = 0;
    for (const d of datos) {
      if (area && d.area !== area) continue;
      if (terminos.length && !terminos.every((t) => d._txt.includes(t))) continue;
      if (!grupos.has(d.area)) grupos.set(d.area, []);
      grupos.get(d.area).push(d);
      total++;
    }
    let html = '';
    if (!terminos.length && !area) {
      const dest = datos.filter((d) => d.destacado).sort((a, b) => a.destacado - b.destacado);
      html += `<div class="ax-dest"><h3>Más usados</h3><ul class="ax-dest-lista">${dest.map((d) =>
        `<li><span class="ax-dest-nom"><small>${esc(d.etiqueta || d.area)}</small>${esc(d.nombre)}</span><button type="button" class="ax-num" data-n="${esc(d.anexos[0])}" aria-label="Copiar ${esc(d.anexos[0])}">${esc(d.anexos[0])}</button></li>`).join('')}</ul></div>`;
    }
    for (const [nombreArea, filas] of grupos) {
      html += `<div class="ax-grupo"><h3>${resaltar(nombreArea, terminos)} <span>${filas.length}</span></h3><ul class="ax-tabla">`;
      for (const d of filas) {
        const nums = d.anexos.map((a) =>
          `<button type="button" class="ax-num${a.replace(/\D/g, '').length > 5 ? ' ax-ext' : ''}" data-n="${esc(a)}" aria-label="Copiar ${esc(a)}">${resaltar(a, terminos)}</button>`).join('');
        const extra = [d.nota ? esc(d.nota) : '', d.fuente === 'pared' ? '<span class="ax-tag">pared</span>' : '']
          .filter(Boolean).join(' ');
        html += `<li${d.destacado ? ' class="ax-fav"' : ''}><div class="ax-nom">${resaltar(d.nombre, terminos)}${extra ? `<small>${extra}</small>` : ''}</div><div class="ax-nums">${nums}</div></li>`;
      }
      html += '</ul></div>';
    }
    lista.innerHTML = html;
    vacio.hidden = total > 0;
    cuenta.textContent = `${total} ${total === 1 ? 'anexo' : 'anexos'}${grupos.size ? ` en ${grupos.size} ${grupos.size === 1 ? 'área' : 'áreas'}` : ''}`;
  }

  let tt;
  function aviso(msg) {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove('on'), 1600);
  }

  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); }
    catch {
      const t = document.createElement('textarea');
      t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
      t.remove();
    }
    aviso(`Copiado: ${texto}`);
  }

  lista.addEventListener('click', (e) => {
    const b = e.target.closest('.ax-num');
    if (b) copiar(b.dataset.n);
  });
  q.addEventListener('input', pintar);
  selArea.addEventListener('change', pintar);
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; pintar(); }
  });

  fetch('anexos.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((j) => {
      datos = j.entradas.map((d) => ({ ...d, _txt: norm([d.area, d.nombre, d.nota || '', ...d.anexos].join(' ')) }));
      const areas = [...new Set(datos.map((d) => d.area))].sort((a, b) => a.localeCompare(b, 'es'));
      selArea.insertAdjacentHTML('beforeend', areas.map((a) => `<option>${esc(a)}</option>`).join(''));
      if (j.actualizado) {
        const [y, m, d] = j.actualizado.split('-');
        $('ax-act').textContent = `Listado actualizado el ${d}-${m}-${y}.`;
      }
      pintar();
    })
    .catch(() => { lista.innerHTML = '<p class="hr-err">No pude cargar el listado. Recarga la página.</p>'; });
})();
