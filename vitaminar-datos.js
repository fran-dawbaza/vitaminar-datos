/**
 * Módulo Universal para Vitaminar Datos.
 * Versión: Enterprise (Paginación completa) + UX Datalist + Estilos Opcionales.
 */

export function vitaminarDatos(objetivo, opciones = {}) {
    
    // Soporte para NodeList o Array de elementos
    if (objetivo instanceof NodeList || objetivo instanceof HTMLCollection || Array.isArray(objetivo)) {
        objetivo.forEach(el => vitaminarDatos(el, opciones));
        return;
    }

    if (typeof objetivo === 'string') {
        const elemento = document.getElementById(objetivo);
        if (elemento) {
            iniciarInstancia(elemento, opciones);
            return;
        }
        const lista = document.querySelectorAll(objetivo);
        if (lista.length > 0) {
            lista.forEach(el => vitaminarDatos(el, opciones));
            return;
        }
        return;
    }

    if (objetivo instanceof HTMLElement) {
        iniciarInstancia(objetivo, opciones);
    }
}

function iniciarInstancia(contenedor, opciones) {
    
    // Generar ID único
    if (!contenedor.id) contenedor.id = 'vd-' + Math.random().toString(36).substring(2, 9);
    const idUnico = contenedor.id;

    // Sólo se iniciará este contenedor una vez
    if (contenedor.dataset.vdIniciado) return; 
    contenedor.dataset.vdIniciado = "true";

    const esTabla = contenedor.tagName === 'TABLE';
    
    const config = {
        itemsPorPagina: 10,
        cantidadesPagina: [5, 10, 20, 50, 100], 
        tiempoEspera: 300,
        selectorItems: esTabla ? 'tbody tr' : 'li', 
        camposOrden: [], 
        autoEstilos: true, // NUEVO: Permite desactivar los estilos por defecto
        ...opciones
    };

    // Asegurar coherencia en el datalist de cantidad
    if (!config.cantidadesPagina.includes(config.itemsPorPagina)) {
        config.cantidadesPagina.push(config.itemsPorPagina);
    }
    config.cantidadesPagina.sort((a, b) => a - b);

    const estado = {
        todosLosItems: [],
        itemsFiltrados: [],
        paginaActual: 1,
        itemsPorPagina: config.itemsPorPagina,
        ordenActual: null,
        direccion: 'asc'
    };

    let contenedorItems; 
    if (esTabla) {
        contenedorItems = contenedor.querySelector('tbody');
        if (!contenedorItems) return;
    } else {
        contenedorItems = contenedor; 
    }

    // Anti-FOUC  (Flash of Unstyled Content)
    contenedorItems.style.opacity = '0';
    contenedorItems.style.transition = 'opacity 0.2s ease-in-out';

    // Anti-rebote o debounce
    const antiRebote = (callBack, ms) => {
        let t; 
        return (...args) => { 
            if (t) clearTimeout(t); 
            t = setTimeout(callBack, ms, ...args);
        };
    };
    // filtrarConEspera no se ejecutará antes del tiempo de espera
    const filtrarConEspera = antiRebote(
                                    filtro => filtrar(filtro),
                                    config.tiempoEspera
                            );


    // Carga inicial de elementos
    if (esTabla) {
        // En tablas, rows ya nos da las filas directas del tbody
        estado.todosLosItems = Array.from(contenedorItems.rows);
    } else {
        // En grids/listas, cogemos hijos directos que cumplan TU selector
        estado.todosLosItems = Array
                                .from(contenedorItems.children)
                                .filter(
                                    el => el.matches(config.selectorItems)
                                );
    }
    
    estado.itemsFiltrados = [...estado.todosLosItems];

    // INYECCIÓN CONDICIONAL DE ESTILOS
    if (config.autoEstilos) {
        inyectarEstilos();
    }
    
    crearControlesSuperiores();
    if (esTabla) configurarCabecerasTabla(); 
    
    renderizarItems();
    crearControlesInferiores();
    actualizarPaginacion();


    // --- CONTROLES SUPERIORES ---
    function crearControlesSuperiores() {
        const divTop = document.createElement('div');
        divTop.className = 'vd-panel-top';

        // 1. Buscador
        const inputBuscar = document.createElement('input');
        inputBuscar.type = 'text';
        inputBuscar.placeholder = 'Buscar...';
        inputBuscar.className = 'vd-input';
        inputBuscar.setAttribute('aria-label', 'Filtrar resultados');
        inputBuscar.addEventListener('input', e=>filtrarConEspera(e.target.value));

        divTop.append(inputBuscar);

        // 2. Cantidad por página (Datalist mejorado)
        const cantidadPPagina = document.createElement('div');
        cantidadPPagina.className = 'vd-cantidad';
        
        const idDatalist = `${idUnico}-list-cant`;
        
        const inputCant = document.createElement('input');
        inputCant.type = 'number';
        inputCant.min = '1';
        inputCant.value = estado.itemsPorPagina;
        inputCant.className = 'vd-input-num';
        inputCant.setAttribute('list', idDatalist);
        inputCant.setAttribute('aria-label', 'Cantidad de items por página');
        inputCant.title = "Items por página";

        const datalist = document.createElement('datalist');
        datalist.id = idDatalist;
        config.cantidadesPagina.forEach(cant => {
            const opt = document.createElement('option');
            opt.value = cant;
            datalist.appendChild(opt);
        });

        // Lógica Focus/Blur/Change
        let valorAntesDeFoco = estado.itemsPorPagina;

        inputCant.addEventListener('focus', () => {
            valorAntesDeFoco = inputCant.value;
            inputCant.value = ''; // Vaciar para mostrar opciones
        });

        inputCant.addEventListener('blur', () => {
            if (inputCant.value.trim() === '' || parseInt(inputCant.value) < 1) {
                inputCant.value = valorAntesDeFoco; // Restaurar si inválido
            }
        });

        inputCant.addEventListener('change', (e) => {
            const nuevoValor = parseInt(e.target.value);
            if (isNaN(nuevoValor) || nuevoValor < 1) {
                inputCant.value = valorAntesDeFoco;
                return;
            }

            if (nuevoValor !== estado.itemsPorPagina) {
                estado.itemsPorPagina = nuevoValor;
                estado.paginaActual = 1;
                valorAntesDeFoco = nuevoValor;

                // Añadir dinámicamente si es un valor custom
                if (!config.cantidadesPagina.includes(nuevoValor)) {
                    const newOpt = document.createElement('option');
                    newOpt.value = nuevoValor;
                    datalist.appendChild(newOpt);
                    config.cantidadesPagina.push(nuevoValor);
                }

                renderizarItems();
                actualizarPaginacion();
            }
        });

        cantidadPPagina.append(inputCant, datalist);
        divTop.append(cantidadPPagina);

        // 3. Orden (Solo Grid/Lista)
        if (!esTabla && config.camposOrden.length > 0) {
            const selectOrden = document.createElement('select');
            selectOrden.className = 'vd-select';
            selectOrden.setAttribute('aria-label', 'Ordenar por');
            selectOrden.innerHTML = '<option value="">Ordenar por...</option>';
            config.camposOrden.forEach(c => {
                selectOrden.innerHTML += `<option value="${c.clave}:asc">${c.etiqueta} (Asc)</option>`;
                selectOrden.innerHTML += `<option value="${c.clave}:desc">${c.etiqueta} (Desc)</option>`;
            });
            selectOrden.addEventListener('change', (e) => {
                if (!e.target.value) return;
                const [clave, dir] = e.target.value.split(':');
                estado.ordenActual = clave;
                estado.direccion = dir;
                ordenarPorAtributo();
                renderizarItems();
            });
            divTop.append(selectOrden);
        }
        
        contenedor.before(divTop);
    }

    // --- CONTROLES INFERIORES ---
    function crearControlesInferiores() {
        const divBot = document.createElement('div');
        divBot.id = `${idUnico}-paginacion`;
        divBot.className = 'vd-panel-bottom';
        divBot.innerHTML = `
            <span class="vd-info"></span>
            <div class="vd-paginacion-controls"></div>
        `;

        // Delegación de eventos (Botones)
        divBot.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn || btn.disabled) return;
            
            const accion = btn.dataset.accion;
            const total = Math.ceil(estado.itemsFiltrados.length / estado.itemsPorPagina);
            let nueva = estado.paginaActual;

            if (accion === 'first') nueva = 1;
            else if (accion === 'prev') nueva--;
            else if (accion === 'next') nueva++;
            else if (accion === 'last') nueva = total;

            if (nueva >= 1 && nueva <= total && nueva !== estado.paginaActual) {
                estado.paginaActual = nueva;
                renderizarItems();
                actualizarPaginacion();
            }
        });

        // Delegación de eventos (Select Página)
        divBot.addEventListener('change', (e) => {
            if (e.target.classList.contains('vd-page-select')) {
                const nuevaPag = parseInt(e.target.value);
                if (nuevaPag !== estado.paginaActual) {
                    estado.paginaActual = nuevaPag;
                    renderizarItems();
                    actualizarPaginacion();
                }
            }
        });

        contenedor.after(divBot);
    }

    // --- LÓGICA CORE ---
    function filtrar(texto) {
        const query = texto.toLowerCase();
        estado.itemsFiltrados = estado.todosLosItems.filter(item => {
            return item.textContent.toLowerCase().includes(query);
        });
        
        if (estado.ordenActual !== null) { 
            esTabla ? ordenarPorColumnaTabla() : ordenarPorAtributo(); 
        }
        
        estado.paginaActual = 1;
        renderizarItems();
        actualizarPaginacion();
    }

    function configurarCabecerasTabla() {
        const cabeceras = contenedor.querySelectorAll('thead th');
        cabeceras.forEach((th, idx) => {
            th.classList.add('vd-ordenable');
            th.addEventListener('click', () => {
                if (estado.ordenActual === idx) {
                    estado.direccion = estado.direccion === 'asc' ? 'desc' : 'asc';
                } else { 
                    estado.ordenActual = idx; 
                    estado.direccion = 'asc'; 
                }
                
                cabeceras.forEach(t => t.classList.remove('vd-asc', 'vd-desc'));
                th.classList.add(estado.direccion === 'asc' ? 'vd-asc' : 'vd-desc');
                
                ordenarPorColumnaTabla();
                renderizarItems();
            });
        });
    }

    function ordenarPorColumnaTabla() {
        const idx = estado.ordenActual;
        const dir = estado.direccion === 'asc' ? 1 : -1;
        estado.itemsFiltrados.sort((a, b) => {
            const celdaA = a.children[idx];
            const celdaB = b.children[idx];
            // Prioridad: 1. data-valor, 2. data-order, 3. textContent
            const valA = celdaA.dataset.valor || celdaA.dataset.order || celdaA.textContent;
            const valB = celdaB.dataset.valor || celdaB.dataset.order || celdaB.textContent;
            return comparar(valA, valB) * dir;
        });
    }

    function ordenarPorAtributo() {
        const clave = estado.ordenActual;
        const dir = estado.direccion === 'asc' ? 1 : -1;
        estado.itemsFiltrados.sort((a, b) => comparar(a.dataset[clave], b.dataset[clave]) * dir);
    }

    function comparar(vA, vB) {
        vA = vA ? vA.toString().trim() : ''; 
        vB = vB ? vB.toString().trim() : '';

        const tieneLetras = /[a-zA-Z]/.test(vA) || /[a-zA-Z]/.test(vB);
        if (tieneLetras) {
            return vA.localeCompare(vB, undefined, { numeric: true, sensitivity: 'base' });
        }

        const parsearNumero = (val) => {
            if (!val) return -Infinity;
            if (!isNaN(val)) return Number(val);
            const esFormatoEU = val.includes(',') && (!val.includes('.') || val.indexOf('.') < val.indexOf(','));
            let limpio;
            if (esFormatoEU) limpio = val.replace(/[^0-9,-]/g, '').replace(/\./g, '').replace(',', '.');
            else limpio = val.replace(/[^0-9.-]/g, '');
            const num = parseFloat(limpio);
            return isNaN(num) ? null : num;
        };

        const nA = parsearNumero(vA);
        const nB = parsearNumero(vB);

        if (nA !== null && nB !== null) return nA - nB;
        return vA.localeCompare(vB, undefined, { numeric: true, sensitivity: 'base' });
    }

    function renderizarItems() {
    // 1. Ocultamos el contenedor momentáneamente (reseteamos la animación)
    // Esto es necesario para que el navegador detecte el cambio de 0 a 1 después
    contenedorItems.style.opacity = '0';
    contenedorItems.style.transition = 'none'; 

    // 2. Calculamos los datos
    const inicio = (estado.paginaActual - 1) * estado.itemsPorPagina;
    const visibles = estado.itemsFiltrados.slice(inicio, inicio + estado.itemsPorPagina);
    
    // 3. ACTUALIZACIÓN ATÓMICA DEL DOM (La parte optimizada)
    if (visibles.length === 0) {
        const vacio = document.createElement(esTabla ? 'tr' : 'div');
        vacio.className = 'gd-sin-resultados';
        
        if (esTabla) {
            vacio.innerHTML = '<td colspan="100%" style="text-align:center; padding:20px;">Sin resultados</td>';
        } else {
            vacio.textContent = "Sin resultados";
            vacio.style.textAlign = 'center';
            vacio.style.padding = '20px';
            vacio.style.width = '100%';
        }
        
        contenedorItems.replaceChildren(vacio);
    } else {
        // Usamos spread (...) para insertar todos los nodos de golpe
        contenedorItems.replaceChildren(...visibles);
    }
    
    // 4. ANIMACIÓN 
    // Forzamos reflow al preguntar por la altura, el estado actual (opacidad 0)
    void contenedorItems.offsetHeight;
    contenedorItems.style.transition = 'opacity 0.2s ease-in-out';
    contenedorItems.style.opacity = '1';
    }

    function actualizarPaginacion() {
        const div = document.getElementById(`${idUnico}-paginacion`);
        if (!div) return;

        const totalItems = estado.itemsFiltrados.length;
        const totalPags = Math.ceil(totalItems / estado.itemsPorPagina) || 1;
        const actual = estado.paginaActual;

        // Info Text
        const inicio = totalItems ? ((actual - 1) * estado.itemsPorPagina) + 1 : 0;
        const fin = Math.min(inicio + estado.itemsPorPagina - 1, totalItems);
        div.querySelector('.vd-info').textContent = `${inicio}-${fin} de ${totalItems} items`;

        // Controles
        const contenedorControles = div.querySelector('.vd-paginacion-controls');
        contenedorControles.innerHTML = '';
        
        const frag = document.createDocumentFragment();
        
        const crearBtn = (html, accion, disabled, title) => {
            const b = document.createElement('button');
            b.innerHTML = html;
            b.dataset.accion = accion;
            b.disabled = disabled;
            b.title = title;
            b.setAttribute('aria-label', title)
            b.className = 'vd-btn-pag';
            return b;
        };

        frag.append(crearBtn('&laquo;', 'first', actual === 1, 'Primera página'));
        frag.append(crearBtn('&lsaquo;', 'prev', actual === 1, 'Página anterior'));

        const spanSelect = document.createElement('span');
        spanSelect.className = 'vd-page-selector-group';
        spanSelect.append('Página ');
        
        const select = document.createElement('select');
        select.className = 'vd-page-select';
        select.setAttribute('aria-label', 'Seleccionar página');
        
        const optFrag = document.createDocumentFragment();
        for (let i = 1; i <= totalPags; i++) {
            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = i;
            if (i === actual) opt.selected = true;
            optFrag.append(opt);
        }
        select.append(optFrag);
        spanSelect.append(select);
        spanSelect.append(` de ${totalPags}`);
        
        frag.append(spanSelect);

        frag.append(crearBtn('&rsaquo;', 'next', actual === totalPags, 'Página siguiente'));
        frag.append(crearBtn('&raquo;', 'last', actual === totalPags, 'Última página'));

        contenedorControles.append(frag);
    }

    function inyectarEstilos() {
        if (document.getElementById('vd-estilos')) return;
        const css = `
            .vd-panel-top { display: flex; gap: 10px; margin-bottom: 15px; align-items: center; flex-wrap: wrap; }
            .vd-panel-bottom { 
                display: flex; justify-content: space-between; align-items: center; 
                margin-top: 15px; flex-wrap: wrap; gap: 10px; 
                font-family: system-ui, -apple-system, sans-serif; font-size: 0.9em; 
                background: #f8f9fa; padding: 10px; border-radius: 6px; border: 1px solid #eee;
            }
            .vd-input { padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; flex-grow: 1; outline: none; transition: border 0.2s; min-width: 150px; }
            .vd-input:focus { border-color: #007bff; box-shadow: 0 0 0 2px rgba(0,123,255,0.1); }
            
            .vd-cantidad { position: relative; display: flex; align-items: center; }
            .vd-input-num { padding: 8px; border: 1px solid #ddd; border-radius: 4px; width: 70px; text-align: center; }
            .vd-input-num::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
            .vd-input-num { -moz-appearance: textfield; }

            .vd-select { padding: 8px 25px 8px 10px; border: 1px solid #ddd; border-radius: 4px; background: white; cursor: pointer; }
            
            .vd-paginacion-controls { display: flex; align-items: center; gap: 5px; }
            .vd-btn-pag { 
                padding: 5px 10px; border: 1px solid #ddd; background: white; 
                cursor: pointer; border-radius: 4px; min-width: 32px; 
                color: #555; font-weight: bold; font-size: 1.1em; line-height: 1; transition: all 0.2s;
            }
            .vd-btn-pag:hover:not(:disabled) { background: #e9ecef; border-color: #adb5bd; color: #333; }
            .vd-btn-pag:disabled { color: #ccc; cursor: default; background: #fdfdfd; border-color: #eee; }

            .vd-page-selector-group { display: flex; align-items: center; gap: 8px; margin: 0 10px; color: #555; }
            .vd-page-select { padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font-weight: 600; color: #333; cursor: pointer; }

            .vd-sin-resultados { width: 100%; text-align: center; padding: 30px; color: #777; font-style: italic; background: #fafafa; border-radius: 4px; border: 1px dashed #ddd; }
            th.vd-ordenable { cursor: pointer; padding-right: 20px; position: relative; user-select: none; transition: background 0.1s; }
            th.vd-ordenable:hover { background: rgba(0,0,0,0.05); }
            th.vd-asc::after { content: '▲'; position: absolute; right: 8px; opacity: 0.7; font-size: 0.8em; }
            th.vd-desc::after { content: '▼'; position: absolute; right: 8px; opacity: 0.7; font-size: 0.8em; }
            
            @media (max-width: 600px) { 
                .vd-panel-top { flex-direction: column; align-items: stretch; }
                .vd-panel-bottom { flex-direction: column; gap: 15px; }
                .vd-input-num { width: 100%; }
            }
        `;
        const style = document.createElement('style');
        style.id = 'vd-estilos';
        style.textContent = css;
        document.head.append(style);
    }
}
