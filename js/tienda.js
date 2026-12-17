/* =========================================================
   LÓGICA DE LA TIENDA (no es necesario editar este archivo)
   ========================================================= */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const pesos = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const buscar = (id) => PRODUCTOS.find((p) => p.id === id);

  /* ---------- Carrito guardado en el navegador ---------- */
  const CLAVE = "magic3d-carrito";
  let carrito = [];
  try { carrito = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { carrito = []; }
  carrito = carrito.filter((i) => buscar(i.id)); // quita productos que ya no existen

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(carrito)); } catch (e) {} };
  const total = () => carrito.reduce((s, i) => s + buscar(i.id).precio * i.cantidad, 0);
  const unidades = () => carrito.reduce((s, i) => s + i.cantidad, 0);

  function agregar(id, cantidad = 1) {
    const item = carrito.find((i) => i.id === id);
    if (item) item.cantidad += cantidad; else carrito.push({ id, cantidad });
    guardar(); pintarCarrito();
    const btn = $("#abrirCarrito");
    btn.classList.remove("rebote"); void btn.offsetWidth; btn.classList.add("rebote");
    avisar(`Agregaste ${buscar(id).nombre} al carrito`);
  }
  function cambiar(id, delta) {
    const item = carrito.find((i) => i.id === id);
    if (!item) return;
    item.cantidad += delta;
    if (item.cantidad <= 0) carrito = carrito.filter((i) => i.id !== id);
    guardar(); pintarCarrito();
  }
  function quitar(id) { carrito = carrito.filter((i) => i.id !== id); guardar(); pintarCarrito(); }

  /* ---------- Imagen o fondo de color ---------- */
  function imagenHTML(p, conTexto) {
    if (p.imagen) return `<img src="img/productos/${esc(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy">`;
    return `<div class="sin-foto"><div>${esc(p.nombre.charAt(0))}${conTexto ? "<small>Foto pronto</small>" : ""}</div></div>`;
  }

  /* ---------- Filtros y grilla ---------- */
  let categoriaActual = "Todos";
  function pintarFiltros() {
    const cats = ["Todos", ...new Set(PRODUCTOS.map((p) => p.categoria))];
    $("#filtros").innerHTML = cats.map((c) =>
      `<button class="filtro" role="tab" aria-selected="${c === categoriaActual}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }
  function pintarProductos() {
    const lista = categoriaActual === "Todos" ? PRODUCTOS : PRODUCTOS.filter((p) => p.categoria === categoriaActual);
    $("#grillaProductos").innerHTML = lista.map((p) => `
      <article class="tarjeta">
        <button class="tarjeta__imagen" data-ver="${esc(p.id)}" aria-label="Ver ${esc(p.nombre)}">
          ${imagenHTML(p, true)}
          ${p.destacado ? '<span class="insignia">Nuevo</span>' : ""}
        </button>
        <div class="tarjeta__cuerpo">
          <span class="tarjeta__categoria">${esc(p.categoria)}</span>
          <h3 class="tarjeta__nombre">${esc(p.nombre)}</h3>
          <div class="tarjeta__pie">
            <span class="precio">${pesos.format(p.precio)}</span>
            <button class="btn-agregar" data-agregar="${esc(p.id)}" aria-label="Agregar ${esc(p.nombre)} al carrito">+</button>
          </div>
        </div>
      </article>`).join("");
  }
  $("#filtros").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    categoriaActual = b.dataset.cat; pintarFiltros(); pintarProductos();
  });
  $("#grillaProductos").addEventListener("click", (e) => {
    const a = e.target.closest("[data-agregar]"); if (a) return agregar(a.dataset.agregar);
    const v = e.target.closest("[data-ver]"); if (v) abrirDetalle(v.dataset.ver);
  });

  /* ---------- Detalle de producto ---------- */
  let cantDetalle = 1;
  function abrirDetalle(id) {
    const p = buscar(id); cantDetalle = 1;
    $("#detalleProducto").innerHTML = `
      <div class="detalle">
        <div class="detalle__imagen">${imagenHTML(p, true)}</div>
        <div class="detalle__info">
          <span class="tarjeta__categoria">${esc(p.categoria)}</span>
          <h2>${esc(p.nombre)}</h2>
          <span class="precio">${pesos.format(p.precio)}</span>
          <p>${esc(p.descripcion)}</p>
          <div class="detalle__acciones">
            <div class="cantidad">
              <button type="button" data-det="-1" aria-label="Menos">−</button>
              <span id="cantDetalle">1</span>
              <button type="button" data-det="1" aria-label="Más">+</button>
            </div>
            <button class="btn btn--azul" data-agregar-det="${esc(p.id)}">Agregar al carrito</button>
          </div>
        </div>
      </div>`;
    $("#modalProducto").showModal();
  }
  $("#detalleProducto").addEventListener("click", (e) => {
    const d = e.target.closest("[data-det]");
    if (d) { cantDetalle = Math.max(1, cantDetalle + Number(d.dataset.det)); $("#cantDetalle").textContent = cantDetalle; }
    const a = e.target.closest("[data-agregar-det]");
    if (a) { agregar(a.dataset.agregarDet, cantDetalle); $("#modalProducto").close(); }
  });

  /* ---------- Panel del carrito ---------- */
  function pintarCarrito() {
    $("#contadorCarrito").textContent = unidades();
    $("#carritoTotal").textContent = pesos.format(total());
    $("#irAPagar").disabled = carrito.length === 0;
    if (!carrito.length) {
      $("#carritoItems").innerHTML = `<div class="carrito__vacio"><div>🛒</div><p>Tu carrito está vacío.</p><a href="#tienda" class="btn btn--borde-azul btn--chico" data-cerrar-carrito>Ver productos</a></div>`;
      return;
    }
    $("#carritoItems").innerHTML = carrito.map((i) => {
      const p = buscar(i.id);
      return `<div class="item">
        <div class="item__img">${imagenHTML(p, false)}</div>
        <div>
          <div class="item__nombre">${esc(p.nombre)}</div>
          <div class="item__precio">${pesos.format(p.precio)} c/u</div>
          <div class="cantidad">
            <button data-menos="${esc(p.id)}" aria-label="Menos">−</button>
            <span>${i.cantidad}</span>
            <button data-mas="${esc(p.id)}" aria-label="Más">+</button>
          </div>
        </div>
        <div class="item__derecha">
          <div class="item__subtotal">${pesos.format(p.precio * i.cantidad)}</div>
          <button class="item__quitar" data-quitar="${esc(p.id)}">Quitar</button>
        </div>
      </div>`;
    }).join("");
  }
  $("#carritoItems").addEventListener("click", (e) => {
    const t = e.target.closest("button, a"); if (!t) return;
    if (t.dataset.menos) cambiar(t.dataset.menos, -1);
    if (t.dataset.mas) cambiar(t.dataset.mas, 1);
    if (t.dataset.quitar) quitar(t.dataset.quitar);
    if (t.hasAttribute("data-cerrar-carrito")) cerrarCarrito();
  });

  function abrirCarrito() {
    $("#carrito").classList.add("abierto"); $("#carrito").setAttribute("aria-hidden", "false");
    $("#fondoOscuro").hidden = false; document.body.style.overflow = "hidden";
  }
  function cerrarCarrito() {
    $("#carrito").classList.remove("abierto"); $("#carrito").setAttribute("aria-hidden", "true");
    $("#fondoOscuro").hidden = true; document.body.style.overflow = "";
  }
  $("#abrirCarrito").addEventListener("click", abrirCarrito);
  $("#cerrarCarrito").addEventListener("click", cerrarCarrito);
  $("#fondoOscuro").addEventListener("click", cerrarCarrito);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarCarrito(); });

  /* ---------- Finalizar compra ---------- */
  const form = $("#formCheckout");
  $("#textoRetiro").textContent = CONFIG.envio.retiroTexto;
  $("#textoEnvio").textContent = CONFIG.envio.envioTexto;
  form.addEventListener("change", () => { $("#campoDireccion").hidden = form.entrega.value !== "envio"; });

  $("#irAPagar").addEventListener("click", () => {
    if (!carrito.length) return;
    cerrarCarrito();
    form.hidden = false; $("#confirmacion").hidden = true; $("#errorCheckout").hidden = true;
    $("#resumenCheckout").innerHTML = carrito.map((i) => {
      const p = buscar(i.id);
      return `<div><span>${i.cantidad} × ${esc(p.nombre)}</span><span>${pesos.format(p.precio * i.cantidad)}</span></div>`;
    }).join("") + `<div class="total"><span>Total</span><span>${pesos.format(total())}</span></div>`;
    $("#modalCheckout").showModal();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const obligatorios = ["nombre", "correo", "telefono"];
    if (form.entrega.value === "envio") obligatorios.push("direccion");
    let ok = true;
    obligatorios.forEach((n) => {
      const campo = form[n];
      const valido = campo.value.trim() !== "" && (n !== "correo" || /^\S+@\S+\.\S+$/.test(campo.value));
      campo.classList.toggle("invalido", !valido);
      if (!valido) ok = false;
    });
    $("#errorCheckout").hidden = ok;
    if (!ok) return;

    const datos = Object.fromEntries(new FormData(form));
    const hoy = new Date();
    const numero = "M3D-" + String(hoy.getFullYear()).slice(2) + String(hoy.getMonth() + 1).padStart(2, "0") +
      String(hoy.getDate()).padStart(2, "0") + "-" + Math.floor(100 + Math.random() * 900);
    const montoTotal = pesos.format(total());

    // Mensaje del pedido
    const lineas = carrito.map((i) => { const p = buscar(i.id); return `• ${i.cantidad} x ${p.nombre} — ${pesos.format(p.precio * i.cantidad)}`; });
    const mensaje = [
      `Hola Magic! Quiero confirmar mi pedido ${numero}`, "",
      ...lineas, `TOTAL: ${montoTotal}`, "",
      `Nombre: ${datos.nombre}`, `Correo: ${datos.correo}`, `Teléfono: ${datos.telefono}`,
      `Entrega: ${datos.entrega === "envio" ? "Envío a " + datos.direccion : "Retiro"}`,
      datos.notas ? `Comentarios: ${datos.notas}` : "", "",
      "Adjunto el comprobante de transferencia."
    ].filter((l, idx, arr) => l !== "" || arr[idx - 1] !== "").join("\n");

    $("#numeroPedido").textContent = numero;
    $("#totalTransferir").textContent = montoTotal;
    const b = CONFIG.banco;
    const filas = [["Titular", b.titular], ["RUT", b.rut], ["Banco", b.banco], ["Tipo de cuenta", b.tipoCuenta], ["N° de cuenta", b.numeroCuenta], ["Correo", b.correo], ["Monto", montoTotal], ["Asunto", numero]];
    $("#datosBanco").innerHTML = filas.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
    $("#copiarDatos").onclick = () => {
      const texto = filas.map(([k, v]) => `${k}: ${v}`).join("\n");
      (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(() => avisar("Datos copiados"), () => avisar("No se pudo copiar"));
    };
    $("#enviarWhatsapp").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;
    $("#enviarCorreo").href = `mailto:${CONFIG.correo}?subject=${encodeURIComponent("Pedido " + numero)}&body=${encodeURIComponent(mensaje)}`;

    form.hidden = true; $("#confirmacion").hidden = false;
    carrito = []; guardar(); pintarCarrito(); form.reset(); $("#campoDireccion").hidden = true;
  });

  /* ---------- Cerrar ventanas ---------- */
  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-cerrar]")) d.close(); });
  });

  /* ---------- Aviso flotante ---------- */
  let tAviso;
  function avisar(texto) {
    const a = $("#aviso"); a.textContent = texto; a.classList.add("visible");
    clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("visible"), 2200);
  }

  /* ---------- Contacto y pie ---------- */
  $("#botonContacto").href = `https://wa.me/${CONFIG.whatsapp}`;
  $("#pieContacto").innerHTML = `<a href="mailto:${esc(CONFIG.correo)}">${esc(CONFIG.correo)}</a> · <a href="https://instagram.com/${esc(CONFIG.instagram)}" target="_blank" rel="noopener">@${esc(CONFIG.instagram)}</a>`;
  $("#anio").textContent = new Date().getFullYear();

  pintarFiltros(); pintarProductos(); pintarCarrito();
})();
