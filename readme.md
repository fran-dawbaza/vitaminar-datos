# 🚀 Vitaminar Datos - visualizador de Datos Universal (Vanilla JS)

Una solución ligera, modular y sin dependencias para añadir **Ordenación**, **Filtrado** y **Paginación** a cualquier conjunto de datos HTML.

Funciona perfectamente con:
- ✅ **Tablas HTML** (`<table>`)
- ✅ **Grids de Tarjetas** (`<div>` con CSS Grid/Flex)
- ✅ **Listas** (`<ul>`, `<ol>`)

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Size](https://img.shields.io/badge/size-<5kb-green.svg) ![Dependencies](https://img.shields.io/badge/dependencies-none-red.svg)

## ✨ Características

*   **Zero Dependencias:** Escrito en Vanilla JavaScript moderno (ES Modules). No requiere React, jQuery ni librerías externas.
*   **Polimorfismo:** Una sola función (`vitaminarDatos`) detecta automáticamente si estás usando una tabla o un grid y adapta su comportamiento.
*   **Paginación:** Navegación optimizada para grandes volúmenes de datos. Muestra enlaces al inicio, final, vecinos y permite saltar rápidamente a cualquier página. Puedes indicar el número de elementos por página en cualquier momento.
*   **Filtrado en Tiempo Real:** Búsqueda con *anti-rebote* (debounce) para no saturar el navegador.
*   **Ordenación Inteligente:** Detecta automáticamente si una columna contiene números, precios (moneda) o texto para ordenar correctamente (ej: `10` va después de `2`, no de `1`).
*   **Alto Rendimiento:** Usa `DocumentFragment` y Delegación de Eventos para manipular el DOM de forma eficiente.
*   **Responsive:** Ideal para convertir tablas en Grids de tarjetas en móviles sin perder funcionalidad.

## 📦 Instalación

Simplemente descarga el archivo `vitaminar-datos.js` o su versión minimizada (`vitaminar-datos-min.js`) e impórtalo en tu proyecto HTML como un módulo.

```html
<script type="module">
  import { vitaminarDatos } from './path/to/vitaminar-datos.js';
</script>
```

## 🛠️ Uso Básico

### 1. Tablas HTML
Para las tablas es automático. Solo asegúrate de tener un `<thead>` y un `<tbody>`. El script hará clickables las cabeceras (`<th>`).

```html
<table id="miTablaUsuarios">
  <thead>
    <tr>
      <th>Nombre</th>
      <th>Edad</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Ana</td><td>25</td></tr>
    <tr><td>Beto</td><td>30</td></tr>
    <!-- ... más filas ... -->
  </tbody>
</table>

<script type="module">
  import { vitaminarDatos } from './vitaminar-datos.js';
  
  // ¡Listo! Magia aplicada
  vitaminarDatos('miTablaUsuarios');
</script>
```

### 2. Grids (Divs) y Listas
Para elementos que no son tablas, necesitas dos cosas:
1.  Definir qué clase tienen tus items (ej: `.tarjeta`).
2.  Usar atributos `data-` para la ordenación (ya que no hay cabeceras).

```html
<!-- Contenedor -->
<div id="miGridProductos" class="grid-container">
  
  <!-- Item 1: Nota los atributos data-precio y data-nombre -->
  <div class="tarjeta" data-precio="1200" data-nombre="Laptop">
    <h3>Laptop Pro</h3>
    <span>1200 €</span>
  </div>

  <!-- Item 2 -->
  <div class="tarjeta" data-precio="800" data-nombre="Movil">
    <h3>Móvil X</h3>
    <span>800 €</span>
  </div>

</div>

<script type="module">
  import { vitaminarDatos } from './vitaminar-datos.js';

  vitaminarDatos('miGridProductos', {
    itemsPorPagina: 6,
    selectorItems: '.tarjeta', // IMPORTANTE: Clase de cada item
    camposOrden: [             // Genera un menú desplegable
      { clave: 'precio', etiqueta: 'Precio' },
      { clave: 'nombre', etiqueta: 'Nombre del Producto' }
    ]
  });
</script>
```

## ⚙️ Configuración (API)

La función acepta un segundo argumento con opciones:

`vitaminarDatos(idContenedor, opciones)`

| Opción | Tipo | Default | Descripción |
| :--- | :--- | :--- | :--- |
| `itemsPorPagina` | `Number` | `5` | Número de elementos a mostrar por página. |
| `selectorItems` | `String` | `'tbody tr'` o `'li'` | Selector CSS para identificar qué elementos se paginan (necesario en Grids). |
| `camposOrden` | `Array` | `[]` | Lista de objetos `{clave, etiqueta}` para generar el dropdown de ordenación en Grids/Listas. |
| `vecinos` | `Number` | `2` | Cuántas páginas mostrar adyacentes a la actual en la paginación. |
| `tiempoEspera` | `Number` | `300` | Tiempo en ms para el *debounce* del buscador (espera a que dejes de escribir). |
| `autoEstilos` | `Boolean` | `true` | Si es `false` no inyecta CSS y debes poner el tuyo propio. |
### Ejemplo de configuración avanzada

```javascript
vitaminarDatos('miGrid', {
  itemsPorPagina: 12,
  selectorItems: '.card-producto',
  tiempoEspera: 500, // Medio segundo de espera al buscar
  camposOrden: [
    { clave: 'fecha', etiqueta: 'Fecha de Publicación' },
    { clave: 'votos', etiqueta: 'Valoración' }
  ]
});
```

## 🧪 Utilería de Pruebas (Generador de Datos)

El repositorio incluye un archivo `generador-datos.js` para poblar tus tablas o grids con datos falsos y probar el rendimiento.

```javascript
import { generarDatosPrueba } from './generador-datos.js';

// Genera 500 filas / 3000 tarjetas automáticamente detectando el tipo de contenedor
generarDatosPrueba('miTabla', 500); 
generarDatosPrueba('miGrid', 3000);
```

## 🎨 Estilos

El script inyecta automáticamente una hoja de estilos mínima y funcional en el `<head>` del documento (`id="vd-estilos"`).
Puedes sobrescribir estos estilos en tu propio CSS usando las clases:
*   `.vd-panel-top`: Contenedor del buscador y filtros.
*   `.vd-panel-bottom`: Contenedor de la paginación.
*   `.vd-paginacion button`: Botones de número de página.
*   `.vd-paginacion button.activo`: Página actual.


## 🎨 Personalización de Estilos (CSS)

Por defecto, la biblioteca inyecta estilos limpios y funcionales. Si prefieres usar **tu propia hoja de estilos** para adaptar la paginación a tu marca:

1.  Configura la opción `autoEstilos: false`.
2.  Añade las siguientes clases en tu CSS:

### Ejemplo de CSS Base

Copia y pega esto en tu hoja de estilos y modifícalo a tu gusto:

```css
/* --- Contenedor Superior (Buscador y Filtros) --- */
.vd-panel-top { 
    display: flex; gap: 10px; margin-bottom: 20px; 
}
.vd-input { 
    padding: 10px; border: 1px solid #ccc; flex-grow: 1; 
}
.vd-cantidad {
    /* Contenedor del input de cantidad */
    display: flex; align-items: center;
}
.vd-input-num {
    padding: 10px; width: 80px; text-align: center;
}

/* --- Contenedor Inferior (Paginación) --- */
.vd-panel-bottom {
    display: flex; justify-content: space-between; 
    margin-top: 20px; padding: 10px; background: #f9f9f9;
}

/* --- Botones de Paginación (<< < > >>) --- */
.vd-btn-pag {
    padding: 5px 12px;
    background: white;
    border: 1px solid #ddd;
    cursor: pointer;
}
.vd-btn-pag:hover { background: #eee; }
.vd-btn-pag:disabled { opacity: 0.5; cursor: default; }

/* --- Select de Página (Página X de Y) --- */
.vd-page-selector-group { margin: 0 10px; }
.vd-page-select { padding: 5px; font-weight: bold; }

/* --- Tablas: Flechas de ordenación --- */
th.vd-ordenable { cursor: pointer; position: relative; padding-right: 20px; }
th.vd-asc::after { content: '▲'; position: absolute; right: 5px; }
th.vd-desc::after { content: '▼'; position: absolute; right: 5px; }
```


## 🚀 Rendimiento y Detalles Técnicos

1.  **Manipulación del DOM:** Usa `DocumentFragment` para insertar filas. Al cambiar de página, saca los elementos del DOM (no los oculta con CSS), lo que mantiene la memoria baja y el renderizado rápido.
2.  **Delegación de Eventos:** Usa un solo `EventListener` para toda la barra de paginación, en lugar de uno por botón.
3.  **Ordenación Natural:** Utiliza `localeCompare` con la opción `{numeric: true}`. Esto asegura que "Item 10" aparezca después de "Item 2" y no después de "Item 1".


## 💡 Consejos Pro

*   **Moneda Europea:** El script detecta automáticamente precios como `1.250,50 €` y los ordena numéricamente de forma correcta.
*   **Mejor Rendimiento:** Para tablas muy grandes, añade el atributo `data-valor="1250.50"` en tus `<td>` numéricos. El script priorizará este valor sobre el texto visible, haciendo la ordenación más rápida y precisa.
*   **UX del Datalist:** El campo de "Items por página" se vacía automáticamente al hacer clic para mostrarte todas las opciones disponibles. Si sales sin elegir nada, restaura el valor anterior.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - siéntete libre de usarlo en proyectos personales o comerciales.
```
