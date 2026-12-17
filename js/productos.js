/* =========================================================
   CATÁLOGO DE PRODUCTOS
   Para agregar un producto, copia un bloque { ... } y cambia los datos.
   - imagen: pon la foto en la carpeta img/productos/ y escribe su nombre.
     Si la dejas vacía ("") se muestra un fondo de color.
   - precio: en pesos chilenos, sin puntos.
   - destacado: true para que aparezca con la etiqueta "Nuevo".
   ESTOS PRODUCTOS SON DE EJEMPLO: reemplázalos por los tuyos.
   ========================================================= */
const PRODUCTOS = [
  {
    id: "maceta-geo",
    nombre: "Maceta geométrica",
    categoria: "Hogar",
    precio: 8990,
    descripcion: "Maceta facetada ideal para suculentas. Incluye plato. Disponible en varios colores.",
    imagen: "",
    destacado: true
  },
  {
    id: "lampara-luna",
    nombre: "Lámpara luna",
    categoria: "Hogar",
    precio: 19990,
    descripcion: "Lámpara con textura lunar y luz cálida LED. Cable USB incluido.",
    imagen: "",
    destacado: true
  },
  {
    id: "dragon-articulado",
    nombre: "Dragón articulado",
    categoria: "Figuras",
    precio: 12990,
    descripcion: "Dragón flexible impreso en una sola pieza. Se mueve sin armar nada.",
    imagen: "",
    destacado: false
  },
  {
    id: "llavero-nombre",
    nombre: "Llavero con tu nombre",
    categoria: "Personalizados",
    precio: 3990,
    descripcion: "Llavero personalizado con el nombre o palabra que quieras (hasta 10 letras).",
    imagen: "",
    destacado: false
  },
  {
    id: "soporte-celular",
    nombre: "Soporte de celular",
    categoria: "Escritorio",
    precio: 5990,
    descripcion: "Soporte firme y ajustable para celular o tablet pequeña.",
    imagen: "",
    destacado: false
  },
  {
    id: "organizador",
    nombre: "Organizador de escritorio",
    categoria: "Escritorio",
    precio: 10990,
    descripcion: "Organizador modular para lápices, clips y tarjetas.",
    imagen: "",
    destacado: false
  }
];
