/**
 * Generador de Datos Masivos Universal.
 * Detecta si el destino es una Tabla, un Grid o una Lista y genera el HTML adecuado.
 * 
 * MEJORAS APLICADAS:
 * - Inclusión de atributos data-valor en celdas de tabla para ordenación precisa.
 */
export function generarDatosPrueba(idContenedor, cantidad = 50) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) {
        console.error(`Generador: No existe el contenedor #${idContenedor}`);
        return;
    }

    // Bancos de datos aleatorios
    const productos = ["Laptop", "Smartphone", "Monitor", "Teclado", "Ratón", "Auriculares", "Tablet", "Impresora", "Cámara", "Reloj", "Consola", "Altavoz", "Micro", "Router", "Disco Duro"];
    const adjetivos = ["Pro", "Air", "Ultra", "Gamer", "Slim", "Básico", "Plus", "Max", "Mini", "Studio", "X", "Y", "Z", "Alpha", "Omega"];
    const categorias = ["Electrónica", "Oficina", "Gaming", "Accesorios", "Audio", "Fotografía"];
    const estados = ["En Stock", "Agotado", "Oferta", "Reacondicionado"];

    // Utils
    const aleatorio = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const numeroAleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const formatoMoneda = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 });

    // Detección de tipo
    const esTabla = contenedor.tagName === 'TABLE';
    const esLista = contenedor.tagName === 'UL' || contenedor.tagName === 'OL';
    
    // Si es tabla, buscamos o creamos el tbody
    let destinoDOM = contenedor;
    if (esTabla) {
        let tbody = contenedor.querySelector('tbody');
        if (!tbody) {
            tbody = document.createElement('tbody');
            contenedor.appendChild(tbody);
        }
        destinoDOM = tbody;
    }

    // Fragmento para rendimiento
    const fragmento = document.createDocumentFragment();

    for (let i = 0; i < cantidad; i++) {
        // Datos del item actual
        const nombreBase = aleatorio(productos);
        const nombreCompleto = `${nombreBase} ${aleatorio(adjetivos)} ${numeroAleatorio(100, 900)}`;
        const categoria = aleatorio(categorias);
        const precioNum = numeroAleatorio(20, 2500);
        const precioFmt = formatoMoneda.format(precioNum);
        const estado = aleatorio(estados);
        const id = i + 1;

        // --- OPCIÓN A: Generar Fila de Tabla ---
        if (esTabla) {
            const tr = document.createElement('tr');
            // MEJORA: Añadimos data-valor en columnas numéricas para evitar errores de ordenación (ej: 1.000 vs 20)
            tr.innerHTML = `
                <td data-valor="${id}">${id}</td>
                <td>${nombreCompleto}</td>
                <td>${categoria}</td>
                <td>${estado}</td>
                <td data-valor="${precioNum}" style="text-align:right; font-weight:bold;">${precioFmt}</td>
            `;
            fragmento.append(tr);
        } 
        
        // --- OPCIÓN B: Generar Item de Lista ---
        else if (esLista) {
            const li = document.createElement('li');
            // Añadimos data-attributes para ordenar
            li.dataset.nombre = nombreCompleto;
            li.dataset.precio = precioNum;
            
            li.innerHTML = `
                <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
                    <div>
                        <strong>${nombreCompleto}</strong> <small style="color:#666">(${categoria})</small>
                    </div>
                    <div>
                        <span style="font-size:0.85em; background:#eee; padding:2px 6px; border-radius:4px; margin-right:10px;">${estado}</span>
                        <span style="color:#28a745; font-weight:bold;">${precioFmt}</span>
                    </div>
                </div>
            `;
            fragmento.append(li);
        } 
        
        // --- OPCIÓN C: Generar Tarjeta para Grid (DIVs) ---
        else {
            const div = document.createElement('div');
            div.className = 'tarjeta'; 
            
            // Añadimos atributos data- para que funcione la ordenación del gestor
            div.dataset.precio = precioNum;
            div.dataset.nombre = nombreCompleto;
            div.dataset.categoria = categoria;

            const colorEstado = estado === 'Oferta' ? '#ffc107' : (estado === 'Agotado' ? '#dc3545' : '#28a745');

            div.innerHTML = `
                <div style="border-bottom:1px solid #eee; padding-bottom:5px; margin-bottom:5px; display:flex; justify-content:space-between;">
                    <small>ID: ${id}</small>
                    <small style="color:${colorEstado}; font-weight:bold;">${estado}</small>
                </div>
                <h3 style="margin:5px 0; font-size:1.1em; color:#007bff;">${nombreCompleto}</h3>
                <p style="margin:5px 0; color:#555; font-size:0.9em;">Categoría: ${categoria}</p>
                <div style="margin-top:10px; font-weight:bold; font-size:1.2em; color:#333; text-align:right;">
                    ${precioFmt}
                </div>
            `;
            fragmento.append(div);
        }
    }

    destinoDOM.append(fragmento);
}