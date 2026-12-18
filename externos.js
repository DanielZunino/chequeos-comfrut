
/* CONDUCTORES EXTERNOS (18-12-2026) · Creado por Daniel Zunino · Integra Prevención SpA
   Furgones y buses: los puede chequear un conductor que no es de COMFRUT (transportista).
   Tractores y comedores: solo personal de la nómina. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function') return;
  const LICS = ['B', 'A1', 'A2', 'A2 Ley 18.290 (antigua)', 'A3', 'A4', 'A5'];
  const st = document.createElement('style');
  st.textContent = '.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.chips button{border:2px solid var(--line);background:#fff;border-radius:99px;padding:9px 14px;font:inherit;font-weight:800;font-size:14px;color:var(--mut);cursor:pointer}.chips button.on{border-color:var(--dark2);background:var(--soft);color:var(--dark2)}.extbox{border:2.5px dashed var(--dark2);border-radius:14px;padding:12px;margin-top:12px;background:#F3F5FF}.extbadge{display:inline-block;background:#E8EDFF;color:#0B1A8C;border-radius:99px;padding:4px 10px;font-size:12.5px;font-weight:800;margin-top:6px}';
  document.head.appendChild(st);
  let ULT = null, X = null;
  const _api = window.api;
  window.api = async function (fn, arg) { const d = await _api(fn, arg); if (fn === 'apiOperador') ULT = d; return d; };
  const rutV = () => ((document.getElementById('rut') || {}).value || '');
  const vence = s => { const d = dias(s); return d != null && d < 0; };

  // ---------- después de escribir el RUT
  const _ep = window.elegirPersona;
  window.elegirPersona = async function (id) {
    ULT = null; await _ep(id);
    const err = document.getElementById('errRut');
    if (ULT && ULT.error === 'externo_rechazado' && err) {
      err.innerHTML = '🚫 <b>' + esc(ULT.nombre || '') + ', no estás autorizado como conductor externo.</b><br>Habla con la jefatura de COMFRUT.'; err.className = 'info x';
      const ins = document.getElementById('inscribir'); if (ins) ins.classList.add('hide'); S._noRut = false; VOZ.say('No estás autorizado como conductor externo. Habla con la jefatura de COMFRUT.'); return;
    }
    if (ULT && ULT.error === 'rut') cajaExterno(id);
    if (ULT && ULT.ok && S.persona && S.persona.ext && (vence(S.persona.licVence) || !S.persona.licFoto)) abrirExterno(true);
  };
  function cajaExterno(id) {
    const card = document.getElementById('inscribir'); if (!card || document.getElementById('extBox')) return;
    const d = document.createElement('div'); d.className = 'extbox'; d.id = 'extBox';
    d.innerHTML = '<b>🚐 ¿Eres conductor externo de furgón o bus?</b><p class="m" style="margin:4px 0 10px">Si manejas un furgón o bus que traslada personal de COMFRUT y <b>no eres trabajador de la empresa</b>, puedes hacer el chequeo del vehículo igual. Solo te pedimos tus datos y tu licencia una vez.</p><button class="btn" id="bExt" onclick="abrirExterno()">Soy conductor externo</button>';
    card.parentNode.insertBefore(d, card.nextSibling);
    VOZ.say('No encontramos ese rut en la nómina. Si eres conductor externo de furgón o bus, toca soy conductor externo.');
  }

  // ---------- formulario del conductor externo (una sola vez; se repite solo si vence la licencia)
  window.abrirExterno = function (renovar) {
    const p = renovar && S.persona ? S.persona : null;
    X = { rut: p ? (lsRut() || rutV()) : rutV(), nombre: p ? p.nombre : '', empresa: p ? p.empresa : '', tel: '', lic: p && p.licTxt ? p.licTxt.split(/\s*,\s*/).filter(x => LICS.indexOf(x) >= 0) : [], vence: '', foto: '', renovar: !!renovar };
    pintaExt();
    VOZ.say(renovar ? 'Tu licencia está vencida o falta su foto. Sube la licencia vigente para continuar.' : 'Completa tus datos de conductor externo. Se piden una sola vez.');
  };
  const lsRut = () => { try { return localStorage.getItem('cf_rut') || ''; } catch (e) { return ''; } };
  function pintaExt() {
    $('#foot').classList.add('hide');
    $('#app').innerHTML = '<div class="card"><div class="bh"><div class="ic">🚐</div><div><h2>Conductor externo</h2><div class="mut small">Furgones y buses de traslado de personal</div></div></div>' +
      (X.renovar ? '<div class="info w">⚠️ Tu licencia está <b>vencida</b> o falta su foto. Sube la licencia vigente para seguir.</div>' : '<p class="m">Tus datos quedan guardados: la próxima vez entras solo con tu RUT.</p>') +
      '<label class="l">RUT</label><input value="' + esc(X.rut) + '" disabled style="text-align:center;font-weight:800">' +
      '<label class="l">Nombre y apellidos</label><input id="x-nom" value="' + esc(X.nombre) + '" placeholder="Por ejemplo: Juan Pérez Soto" oninput="xSet(\'nombre\',this.value)"' + (X.renovar ? ' disabled' : '') + '>' +
      '<label class="l">Empresa de transporte</label><input id="x-emp" value="' + esc(X.empresa) + '" placeholder="Por ejemplo: Transportes Los Robles" oninput="xSet(\'empresa\',this.value)">' +
      '<label class="l">Teléfono celular</label><input id="x-tel" inputmode="numeric" value="' + esc(X.tel) + '" placeholder="9 1234 5678" oninput="this.value=this.value.replace(/\\D/g,\'\').slice(0,9);xSet(\'tel\',this.value)">' +
      '<label class="l">Clase de licencia (puedes marcar varias)</label><div class="chips" id="x-lic">' + LICS.map(l => '<button class="' + (X.lic.indexOf(l) >= 0 ? 'on' : '') + '" onclick="xLic(this,\'' + l + '\')">' + esc(l) + '</button>').join('') + '</div>' +
      '<label class="l">Vencimiento de la licencia</label><input id="x-ven" type="date" value="' + esc(X.vence) + '" onchange="xSet(\'vence\',this.value)">' +
      '<div class="ph" style="margin-top:12px"><label>📷 ' + (X.foto ? 'Cambiar foto' : 'Foto de la licencia (por delante)') + '<input type="file" accept="image/*" capture="environment" class="hide" onchange="xFoto(this)"></label>' + (X.foto ? '<img src="data:image/jpeg;base64,' + X.foto + '">' : '<span class="small mut">Obligatoria</span>') + '</div>' +
      '<div id="x-err" class="info x hide"></div><div style="height:12px"></div><button class="btn am" id="x-ok" onclick="xEnviar()">Continuar →</button><div style="height:8px"></div><button class="btn gh" onclick="xVolver()">← Volver</button></div>' +
      '<div class="pie">Creado por Daniel Zunino · Integra Prevención SpA</div>';
    window.scrollTo(0, 0);
  }
  window.xSet = (k, v) => { X[k] = v; };
  window.xLic = (b, l) => { const i = X.lic.indexOf(l); if (i >= 0) X.lic.splice(i, 1); else X.lic.push(l); b.classList.toggle('on', X.lic.indexOf(l) >= 0); };
  window.xFoto = inp => { const f = inp.files && inp.files[0]; if (!f) return; const im = new Image(), u = URL.createObjectURL(f);
    im.onload = () => { const m = 1400, r = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); X.foto = c.toDataURL('image/jpeg', 0.72).split(',')[1]; pintaExt(); };
    im.onerror = () => alertaUI('No se pudo leer la foto. Intenta de nuevo.'); im.src = u; };
  window.xVolver = () => { X = null; S.persona = null; S.paso = 0; render(); };
  const xErr = t => { const e = document.getElementById('x-err'); if (e) { e.textContent = t; e.classList.remove('hide'); e.scrollIntoView({ behavior: 'smooth', block: 'center' }); } VOZ.say(t); };
  window.xEnviar = async function () {
    if (!rutValido(X.rut)) return xErr('El RUT no es válido. Vuelve atrás y revísalo.');
    if (String(X.nombre).trim().split(/\s+/).length < 2) return xErr('Escribe tu nombre y al menos un apellido.');
    if (!String(X.empresa).trim()) return xErr('Escribe la empresa de transporte para la que trabajas.');
    if (String(X.tel).length !== 9) return xErr('Escribe tu celular con 9 números (por ejemplo 9 1234 5678).');
    if (!X.lic.length) return xErr('Marca la clase de tu licencia.');
    if (!X.vence) return xErr('Indica la fecha de vencimiento de tu licencia.');
    const ven = dd(aFecha(X.vence)); if (vence(ven)) return xErr('Tu licencia está vencida: no puedes conducir hasta renovarla.');
    if (!X.foto) return xErr('Saca una foto de tu licencia.');
    const b = document.getElementById('x-ok'); b.disabled = true; b.textContent = 'Guardando…';
    try {
      const d = await (await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify({ api: 'externo', rut: X.rut, nombre: X.nombre, empresa: X.empresa, tel: X.tel, lic: X.lic.join(', '), licVence: ven, foto: X.foto }) })).json();
      if (!d.ok) { b.disabled = false; b.textContent = 'Continuar →';
        return xErr(d.error === 'en_nomina' ? 'Tu RUT está en la nómina de COMFRUT: vuelve atrás y entra normalmente con tu RUT.' : d.error === 'externo_rechazado' ? 'No estás autorizado como conductor externo. Habla con la jefatura de COMFRUT.' : (d.error || 'No se pudo guardar. Intenta de nuevo.')); }
      try { localStorage.setItem('cf_rut', X.rut); } catch (e) {}
      Object.assign(S, VACIO(), { persona: d.persona, enc: d.encargados || [], equipos: d.equipos || [] }); S.rep = S.enc.map(g => g.key); S.paso = 1; X = null; render();
      VOZ.say('Listo. Ahora elige el vehículo que vas a revisar.');
    } catch (e) { b.disabled = false; b.textContent = 'Continuar →'; xErr('Sin conexión. Revisa tu señal e intenta de nuevo.'); }
  };

  // ---------- el externo solo ve furgón y minibús
  const _vTipo = window.vTipo;
  window.vTipo = function () { let h = _vTipo(); if (!(S.persona && S.persona.ext)) return h;
    h = h.replace(/<button class="eq[^"]*" onclick="(?:elegirTipo|atajo)\('?(tractor|comedor)'?\)">[\s\S]*?<\/button>/g, '');
    return h.replace('<h3>¿Qué vas a revisar?</h3>', '<h3>¿Qué vas a revisar?</h3><div class="info" style="margin-bottom:10px">🚐 Como <b>conductor externo</b> puedes chequear furgones y buses de traslado de personal.</div>')
      .replace(/(<div class="mut small">[^<]*<\/div>)/, '$1<div class="extbadge">Conductor externo' + (S.persona.extEstado === 'Pendiente' ? ' · por autorizar' : '') + '</div>'); };
  const _elT = window.elegirTipo;
  window.elegirTipo = function (t) { if (S.persona && S.persona.ext && t !== 'furgon' && t !== 'minibus') { alertaUI('Los conductores externos solo pueden chequear furgones y buses.'); return; } _elT(t); };
  const _ev = window.evaluar;
  window.evaluar = function () { const E = _ev();
    if (S.persona && S.persona.ext && S.persona.extEstado === 'Pendiente' && !E.al.some(a => a.item === 'Conductor externo por autorizar')) {
      E.al.push({ nivel: 'Documento', item: 'Conductor externo por autorizar', det: 'No es de la nómina de COMFRUT; Daniel o Alexandra deben autorizarlo' });
      if (E.resultado === 'APTO') { E.resultado = 'APTO CON OBSERVACIONES'; E.mensaje = 'Se puede usar con precaución. Las observaciones deben corregirse pronto.'; } }
    return E; };

  // ---------- enlace del correo: ?externo=TOKEN&ok=1 / 0
  const q = new URLSearchParams(location.search);
  if (q.get('externo')) { const _rr = window.render; window.render = function () { if (window.__extLink) return; _rr(); }; window.__extLink = true; }
  if (q.get('externo')) (async () => {
    $('#app').innerHTML = '<div class="card center"><div class="spin"></div><p class="mut">Procesando…</p></div>';
    try { const d = await (await fetch(SCRIPT_URL + '?' + new URLSearchParams({ api: 'externo_ok', tok: q.get('externo'), ok: q.get('ok') }))).json();
      $('#app').innerHTML = '<div class="card center"><div class="big">' + (!d.ok ? '⚠️' : d.aprobado ? '✅' : '❌') + '</div><h2>Conductor externo</h2><p class="m" style="font-size:16px">' + esc(d.msg || d.error || '') + '</p><a class="btn gh" href="' + location.pathname + '" target="_self" style="text-decoration:none">Ir a los chequeos</a></div>';
    } catch (e) { $('#app').innerHTML = '<div class="card info x">No se pudo conectar con el servidor. Intenta de nuevo.</div>'; }
  })();
})();
