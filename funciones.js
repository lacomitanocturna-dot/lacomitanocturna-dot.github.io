// ===== CAMBIA ESTO =====
const TELEFONO = "50243163212"; // código de país + número, sin + ni espacios
const MONEDA = "Q";
const MINIMO_MAYOR = 3; // unidades desde las que aplica el "precio por mayor" (se puede cambiar por producto en la hoja)
const ENVIO = 35; // costo del envío a domicilio, por pedido
// Información que se muestra al final de la página.
// Lo que dejes vacío ("") no aparece.
const INFO = {
  pago: "Transferencia, depósito o efectivo al recoger",         
  tiempoEnvio: "Entregas en 2 a 3 días hábiles", 
  horario: "Lunes a sábado de 8am a 4:30pm",     
  ubicacion: "",    
  facebook: "https://www.facebook.com/profile.php?id=61596804963776"      
};
const PUNTO_RECOGIDA = ""; // opcional: dónde y cuándo pueden recoger. Ej: "Local 5, Zona 1. Lun a Sáb 9am-6pm"
// Pega aquí el enlace CSV de tu Google Sheets (entre las comillas).
// Si lo dejas vacío, se usa la lista PRODUCTOS de abajo.
const HOJA_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTIujmpKjZ1S3IvY950U1SoyQkzajbMER1vns9RoJ-QYoqaOt1wgMjidN3KjUIUZ4fQedn2I1W9OgUI/pub?output=csv";
const CATEGORIAS = [
  { id: "todo", nombre: "Todo", icono: "🏪" },
  { id: "coral", nombre: "Poncho coral", icono: "🧥" },
  { id: "borrego", nombre: "Poncho borrego", icono: "🐑" },
  { id: "luminoso", nombre: "Poncho luminoso", icono: "✨" },
  { id: "bebes", nombre: "Trajes de bebés", icono: "👶" },
  { id: "servilletas", nombre: "Servilletas", icono: "🧻" }
];

// "categoria" debe ser igual al id de arriba.
// Para usar foto: agrega  imagen: "imagenes/foto.jpg"
// "stock" son las unidades que tienes. Con 0 aparece como Agotado.
let PRODUCTOS = [
  { nombre: "Poncho coral (ejemplo)", precio: 100, emoji: "🧥", categoria: "coral", stock: 5 },
  { nombre: "Poncho borrego (ejemplo)", precio: 125, emoji: "🐑", categoria: "borrego", stock: 3 },
  { nombre: "Poncho luminoso (ejemplo)", precio: 150, emoji: "✨", categoria: "luminoso", stock: 0 },
  { nombre: "Trajes de bebés (ejemplo)", precio: 80, emoji: "👶", categoria: "bebes", stock: 8 },
  { nombre: "Servilletas (ejemplo)", precio: 20, emoji: "🧻", categoria: "servilletas", stock: 12 }
];
// =======================

let cantidades = PRODUCTOS.map(() => 0);
const $ = id => document.getElementById(id);
const dinero = n => MONEDA + n.toFixed(2);

function mostrarProductos() {
$("productos").innerHTML = "";
PRODUCTOS.forEach((p, i) => {
  const div = document.createElement("div");
  div.className = "producto";
  const stock = p.stock || 0;
  div.innerHTML = `
    <span class="estado ${stock ? "disponible" : "agotado"}">${stock ? "Disponible" : "Agotado"}</span>
    <div class="foto">${p.imagen ? `<img alt="${p.nombre}">` : p.emoji}</div>
    <h3>${p.nombre}</h3>
    ${tieneMayor(p)
      ? `<p class="precios"><span>Precio por unidad: <b>${dinero(p.precio)}</b></span><span>Precio por mayor: <b>${dinero(p.mayor)}</b> <small>(desde ${p.minimo} unidades)</small></span></p>`
      : `<p>${dinero(p.precio)}</p>`}
    <p class="stock">En stock: ${stock}</p>
    <button class="agregar">Agregar</button>`;
  div.querySelector(".agregar").disabled = !stock;
  div.querySelector(".agregar").onclick = e => { e.stopPropagation(); cambiar(i, 1); };
  div.onclick = () => ampliar(i);
  div.tabIndex = 0;
  div.onkeydown = e => { if (e.key === "Enter" && e.target === div) ampliar(i); };
  div.dataset.categoria = p.categoria;
  activarFotos(div, p);
  $("productos").appendChild(div);
});
}

// Menú: muestra solo los productos de la categoría elegida
function filtrar(id) {
  document.querySelectorAll(".producto").forEach(d => d.hidden = id !== "todo" && d.dataset.categoria !== id);
  document.querySelectorAll("#categorias button").forEach(b => b.classList.toggle("activa", b.dataset.id === id));
  $("actual").textContent = CATEGORIAS.find(c => c.id === id).nombre;
  abrirMenu(false); // la lista se esconde al elegir
}

function abrirMenu(abierto) {
  $("menu").classList.toggle("abierto", abierto);
  $("abrir-menu").setAttribute("aria-expanded", abierto);
}

$("abrir-menu").onclick = () => abrirMenu(!$("menu").classList.contains("abierto"));

CATEGORIAS.forEach(c => {
  const boton = document.createElement("button");
  boton.dataset.id = c.id;
  boton.innerHTML = `<span>${c.icono}</span> ${c.nombre}`;
  boton.onclick = () => filtrar(c.id);
  $("categorias").appendChild(boton);
});

// Varias fotos: se separan con punto y coma en "imagen"
function activarFotos(tarjeta, p) {
  const fotos = (p.imagen || "").split(/[;\n]/).map(f => f.trim()).filter(Boolean);
  if (!fotos.length) return;
  const caja = tarjeta.querySelector(".foto");
  const img = caja.querySelector("img");
  caja.querySelectorAll("button, small").forEach(e => e.remove());
  let n = 0;
  img.src = fotos[0];
  if (fotos.length === 1) return;
  const contador = document.createElement("small");
  const ver = paso => {
    n = (n + paso + fotos.length) % fotos.length;
    img.src = fotos[n];
    contador.textContent = (n + 1) + " / " + fotos.length;
  };
  [["‹", -1, "anterior"], ["›", 1, "siguiente"]].forEach(([signo, paso, clase]) => {
    const boton = document.createElement("button");
    boton.className = "flecha " + clase;
    boton.textContent = signo;
    boton.setAttribute("aria-label", "Foto " + clase);
    boton.onclick = e => { e.stopPropagation(); ver(paso); };
    caja.appendChild(boton);
  });
  caja.appendChild(contador);
  ver(0);
}

// Abre la tarjeta del producto en grande
function ampliar(i) {
  const copia = document.querySelectorAll("#productos .producto")[i].cloneNode(true);
  copia.removeAttribute("tabindex");
  if (PRODUCTOS[i].descripcion) {
    const texto = document.createElement("p");
    texto.textContent = PRODUCTOS[i].descripcion;
    copia.querySelector("h3").after(texto);
  }
  copia.querySelector(".agregar").onclick = () => { $("detalle").close(); cambiar(i, 1); };
  activarFotos(copia, PRODUCTOS[i]);
  $("detalle-contenido").replaceChildren(copia);
  $("detalle").showModal();
}

$("cerrar").onclick = () => $("detalle").close();
// Tocar fuera de la tarjeta también la cierra
$("detalle").onclick = e => { if (e.target === $("detalle")) $("detalle").close(); };

function cambiar(i, n) {
  const stock = PRODUCTOS[i].stock || 0;
  if (cantidades[i] + n > stock) {
    alert("Solo hay " + stock + " en stock de " + PRODUCTOS[i].nombre);
    return;
  }
  cantidades[i] = Math.max(0, cantidades[i] + n);
  pintar();
}

const entrega = () => document.querySelector('input[name="entrega"]:checked').value;
const costoEnvio = () => entrega() === "tienda" ? 0 : ENVIO;
const textoEnvio = () => entrega() === "tienda" ? "Recoger en tienda: sin costo" : "Envío: " + dinero(ENVIO);

// Precio por mayor: se aplica solo cuando se llega a la cantidad mínima
const tieneMayor = p => p.mayor > 0 && p.mayor < p.precio;
const esMayor = i => tieneMayor(PRODUCTOS[i]) && cantidades[i] >= PRODUCTOS[i].minimo;
const precioUnitario = i => esMayor(i) ? PRODUCTOS[i].mayor : PRODUCTOS[i].precio;

const total = () => PRODUCTOS.reduce((s, p, i) => s + precioUnitario(i) * cantidades[i], 0);

function pintar() {
  $("lista").innerHTML = "";
  PRODUCTOS.forEach((p, i) => {
    if (!cantidades[i]) return;
    const fila = document.createElement("div");
    fila.className = "linea";
    fila.innerHTML = `
      <span class="nombre-linea"><strong>${p.nombre}</strong><small>${dinero(precioUnitario(i))} c/u${esMayor(i) ? " · precio por mayor" : ""}</small>
        ${tieneMayor(p) && !esMayor(i) ? `<small class="pista">Lleva ${p.minimo - cantidades[i]} más y pagas ${dinero(p.mayor)} c/u</small>` : ""}</span>
      <span><button>−</button> ${cantidades[i]} <button>+</button></span>
      <span>${dinero(precioUnitario(i) * cantidades[i])}</span>`;
    const [menos, mas] = fila.querySelectorAll("button");
    menos.onclick = () => cambiar(i, -1);
    mas.onclick = () => cambiar(i, 1);
    $("lista").appendChild(fila);
  });
  const vacio = total() === 0;
  if (vacio) $("lista").textContent = "Todavía no has agregado productos.";
  $("total").innerHTML = vacio ? "" : `
    <small>Productos: ${dinero(total())}</small>
    <small>${textoEnvio()}</small>
    Total: ${dinero(total() + costoEnvio())}`;
  $("enviar").disabled = vacio;
  $("vaciar").hidden = vacio;
}

// Nombre y número son obligatorios
const CAMPOS = ["nombre", "contacto"];

function campoValido(id) {
  const valor = $(id).value.trim();
  if (id !== "contacto") return valor !== "";
  // Solo números (se permiten espacios, guiones y +), mínimo 8 dígitos
  return /^\+?[\d\s-]+$/.test(valor) && /^\d{8,15}$/.test(valor.replace(/\D/g, ""));
}

function validarDatos() {
  const faltan = CAMPOS.filter(id => !campoValido(id));
  CAMPOS.forEach(id => $(id).classList.toggle("falta", faltan.includes(id)));
  $("aviso").textContent = faltan.length ? "Completa los campos marcados en rojo. El número debe tener al menos 8 dígitos." : "";
  if (faltan.length) $(faltan[0]).focus();
  return faltan.length === 0;
}

CAMPOS.forEach(id => $(id).addEventListener("input", () => {
  if (campoValido(id)) $(id).classList.remove("falta");
  if (CAMPOS.every(c => !$(c).classList.contains("falta"))) $("aviso").textContent = "";
}));

$("enviar").onclick = () => {
  if (!/^\d{8,15}$/.test(TELEFONO)) {
    alert("Falta poner el número de WhatsApp en el código (TELEFONO).");
    return;
  }
  if (!validarDatos()) return;
  const lineas = PRODUCTOS
    .map((p, i) => cantidades[i] ? `• *${p.nombre}*\n     ${cantidades[i]} x ${dinero(precioUnitario(i))}${esMayor(i) ? " (precio por mayor)" : ""} = ${dinero(precioUnitario(i) * cantidades[i])}` : null)
    .filter(Boolean);
  let mensaje = "Hola *La comita nocturna*, quiero hacer este pedido:\n\n" + lineas.join("\n\n") +
    "\n\nProductos: " + dinero(total()) +
    "\n" + textoEnvio() +
    "\n*Total a pagar: " + dinero(total() + costoEnvio()) + "*";
  mensaje += "\n\nNombre: " + $("nombre").value.trim() +
    "\nContacto: " + $("contacto").value.trim();
  const enlace = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(mensaje)}`;
  window.open(enlace, "_blank");
  mostrarGracias(enlace);
};

// ===== Google Sheets =====
// Convierte el texto CSV en filas (respeta comas dentro de comillas)
function leerCSV(texto) {
  const filas = [[""]];
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i], fila = filas[filas.length - 1];
    if (c === '"') {
      if (comillas && texto[i + 1] === '"') { fila[fila.length - 1] += '"'; i++; }
      else comillas = !comillas;
    } else if (c === "," && !comillas) fila.push("");
    else if (c === "\n" && !comillas) filas.push([""]);
    else if (c !== "\r") fila[fila.length - 1] += c;
  }
  return filas;
}

// "Trajes de bebés" o "bebes" -> "bebes"
function idCategoria(texto) {
  const limpio = t => t.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const c = CATEGORIAS.find(c => limpio(c.id) === limpio(texto) || limpio(c.nombre) === limpio(texto));
  return c ? c.id : "";
}

async function iniciar() {
  if (HOJA_CSV) {
    $("productos").textContent = "Cargando productos...";
    $("enviar").disabled = true;
    try {
      const respuesta = await fetch(HOJA_CSV);
      if (!respuesta.ok) throw new Error(respuesta.status);
      const [titulos, ...filas] = leerCSV(await respuesta.text());
      const columnas = titulos.map(t => t.trim().toLowerCase());
      PRODUCTOS = filas
        .map(f => Object.fromEntries(columnas.map((c, i) => [c, (f[i] || "").trim()])))
        .filter(p => p.nombre)
        .map(p => ({
          nombre: p.nombre,
          precio: Number((p.precio || "").replace(/[^0-9.]/g, "")),
          categoria: idCategoria(p.categoria || ""),
          stock: parseInt(p.stock, 10) || 0,
          mayor: Number((p.mayor || "").replace(/[^0-9.]/g, "")) || 0,
          minimo: parseInt(p.minimo, 10) || MINIMO_MAYOR,
          imagen: p.imagen,
          emoji: "🛍️",
          descripcion: p.descripcion
        }));
    } catch (error) {
      // No mostramos la lista local: podría tener precios o stock viejos
      $("productos").textContent = "No se pudieron cargar los productos. Recarga la página.";
      $("lista").textContent = "";
      return;
    }
  }
  cantidades = PRODUCTOS.map(() => 0);
  mostrarProductos();
  filtrar("todo");
  recuperarPedido();
  pintar();
}

// ===== Guardar el pedido en el navegador =====
const LLAVE = "pedido-la-comita-nocturna";

function guardarPedido() {
  try {
    const items = {};
    PRODUCTOS.forEach((p, i) => { if (cantidades[i]) items[p.nombre] = cantidades[i]; });
    localStorage.setItem(LLAVE, JSON.stringify({
      items,
      entrega: entrega(),
      nombre: $("nombre").value,
      contacto: $("contacto").value
    }));
  } catch (error) { /* si el navegador no deja guardar, la página sigue funcionando */ }
}

function recuperarPedido() {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) || "null");
    if (!guardado) return;
    // Se busca por nombre y se respeta el stock actual de la hoja
    PRODUCTOS.forEach((p, i) => {
      cantidades[i] = Math.min(Number(guardado.items[p.nombre]) || 0, p.stock || 0);
    });
    const radio = document.querySelector(`input[name="entrega"][value="${guardado.entrega}"]`);
    if (radio) radio.checked = true;
    $("nombre").value = guardado.nombre || "";
    $("contacto").value = guardado.contacto || "";
  } catch (error) { /* datos dañados: se empieza de cero */ }
}

document.querySelectorAll('input[name="entrega"]').forEach(r => r.addEventListener("change", () => pintar()));
["nombre", "contacto"].forEach(id => $(id).addEventListener("input", guardarPedido));

$("vaciar").onclick = () => {
  if (!cantidades.some(n => n) || !confirm("¿Quitar todos los productos del pedido?")) return;
  cantidades = PRODUCTOS.map(() => 0);
  pintar();
};

// ===== Confirmación al enviar =====
function mostrarGracias(enlace) {
  $("gracias-titulo").textContent = "¡Gracias, " + $("nombre").value.trim() + "!";
  $("reabrir").href = enlace;
  $("gracias").showModal();
}

$("cerrar-gracias").onclick = () => $("gracias").close();
$("nuevo").onclick = () => {
  cantidades = PRODUCTOS.map(() => 0);
  pintar();
  $("gracias").close();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// ===== Información al final de la página =====
(function () {
  const caja = $("pie-info");
  const dato = (titulo, texto) => {
    if (!texto) return;
    const p = document.createElement("p");
    const b = document.createElement("b");
    b.textContent = titulo + ": ";
    p.append(b, texto);
    caja.appendChild(p);
  };
  dato("Formas de pago", INFO.pago);
  dato("Tiempo de envío", INFO.tiempoEnvio);
  dato("Horario de atención", INFO.horario);
  dato("Ubicación", INFO.ubicacion);
  const enlaces = document.createElement("div");
  enlaces.className = "enlaces";
  if (/^\d{8,15}$/.test(TELEFONO)) {
    const a = document.createElement("a");
    a.href = "https://wa.me/" + TELEFONO;
    a.target = "_blank"; a.rel = "noopener";
    a.textContent = "Escríbenos por WhatsApp";
    enlaces.appendChild(a);
  }
  if (/^https?:\/\//.test(INFO.facebook)) {
    const a = document.createElement("a");
    a.href = INFO.facebook;
    a.target = "_blank"; a.rel = "noopener";
    a.textContent = "Síguenos en Facebook";
    enlaces.appendChild(a);
  }
  caja.appendChild(enlaces);
})();

$("precio-envio").textContent = dinero(ENVIO);
$("punto-recogida").textContent = PUNTO_RECOGIDA;

// ===== Cantidad bien visible =====
const barra = document.createElement("button");
barra.id = "barra-pedido";
barra.hidden = true;
barra.onclick = () => $("carrito").scrollIntoView({ behavior: "smooth" });
document.body.appendChild(barra);

const pintarPedido = pintar;
pintar = function () {
  pintarPedido();

  // Aviso en cada tarjeta elegida
  document.querySelectorAll("#productos .producto").forEach((tarjeta, i) => {
    let aviso = tarjeta.querySelector(".elegidos");
    if (!aviso) {
      aviso = document.createElement("div");
      aviso.className = "elegidos";
      tarjeta.querySelector(".agregar").before(aviso);
    }
    aviso.textContent = cantidades[i] ? "✓ Llevas " + cantidades[i] : "";
    tarjeta.classList.toggle("elegido", cantidades[i] > 0);
  });

  guardarPedido();

  // Barra fija con el resumen
  const unidades = cantidades.reduce((s, n) => s + n, 0);
  barra.hidden = unidades === 0;
  barra.textContent = "🛒 " + unidades + (unidades === 1 ? " producto" : " productos") +
    " · " + dinero(total() + costoEnvio()) + " · Ver pedido ↓";
};

// ===== Categorías sin productos =====
const sinProductos = document.createElement("div");
sinProductos.id = "sin-productos";
sinProductos.hidden = true;
sinProductos.innerHTML = "<h3>Sin stock por el momento</h3><p></p>";
$("productos").after(sinProductos);

const filtrarCategoria = filtrar;
filtrar = function (id) {
  filtrarCategoria(id);
  const hay = [...document.querySelectorAll("#productos .producto")].some(d => !d.hidden);
  sinProductos.hidden = hay;
  if (!hay) {
    const nombre = CATEGORIAS.find(c => c.id === id).nombre;
    sinProductos.querySelector("p").textContent = id === "todo"
      ? "Estamos actualizando nuestros productos. Escríbenos por WhatsApp para consultar disponibilidad."
      : "Por ahora no tenemos productos disponibles en «" + nombre + "». Escríbenos por WhatsApp para preguntar cuándo llegan.";
  }
};

iniciar();