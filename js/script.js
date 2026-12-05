// 1. SELECCIÓN DE ELEMENTOS DEL DOM

//Botones y ventana modal (dialog)
const btnAbrirModal = document.getElementById('btn-abrir-modal');
const btnCancelarModal = document.getElementById('btn-cancelar');
const modalTarea = document.getElementById('modal-tarea');
const formTarea = document.getElementById('form-tarea'); 

//Secciones y contenedores dinámicos
const estadoVacio = document.getElementById('estado-vacio');
const seccionTareas = document.getElementById('seccion-tareas');
const listaTareas = document.getElementById('lista-tareas');
const contadorTareas = document.getElementById('contador-tareas');

//Botones de filtro
const botonesFiltro = document.querySelectorAll('.btn-filtro');

console.log('DOM conectado correctamente')

// 2. Carga de informacion de local storage

const CLAVE_STORAGE = 'taskflow_tareas'

// Cargamos las tareas guardadas en el navegador, si no hay iniciarmos
// con un arreglo vacio []
let tareas = JSON.parse(localStorage.getItem(CLAVE_STORAGE)) || [];

// Filtro activo por defecto ('todas', 'pendiente' o 'completadas')
let filtroActual = 'todas';

// Función para guardar el arreglo actualizado en localStorage
function guardarEnStorage(){
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(tareas));
}

// 3. Control del modal

// Abrir el modal al hacer clic en "+ Nueva tarea"
btnAbrirModal.addEventListener('click', () => {
    formTarea.reset();
    modalTarea.showModal();
});

// Cerrar el modal al hacer clic en "Cancelar"
btnCancelarModal.addEventListener('click', () => {
    modalTarea.close();
})

// Cerrar el modal si el usuario hace clic por fuera
modalTarea.addEventListener('click', (evento) => {
    if (evento.target == modalTarea) {
        modalTarea.close();
    }
})

// 4 Capturar la informacion del formulario y crear las tareas

formTarea.addEventListener('submit', (evento) => {
    evento.preventDefault(); //Evita que el formulario recargue la página

    //Capturar la información desde el DOM
    const titulo = document.getElementById('titulo').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const fecha = document.getElementById('fecha').value
    const categoria = document.getElementById('categoria').value
    const prioridad = document.querySelector('input[name="prioridad"]:checked').value
    const urgente = document.getElementById('urgente').checked;

    // Construccion del objeto tarea 
    const nuevaTarea = {
        id: Date.now(), 
        titulo,
        descripcion,
        fecha,
        categoria,
        prioridad, 
        urgente,
        completada: false
    }

    tareas.unshift(nuevaTarea);  //agrega la tarea al inicio
    guardarEnStorage();

    console.log('Tarea guardada en memoria: ', nuevaTarea);

    modalTarea.close();
    renderizarTarea();
})

// 5. Renderizado dinámico del DOM
function renderizarTarea(){
    console.log('Renderizando tareas')
    // 1. Si  no hay tareas, mostramos el section de estado-vacio
    if (tareas.length === 0){
        estadoVacio.hidden = false;
        seccionTareas.hidden = true;
        return;    
    }

    estadoVacio.hidden = true;
    seccionTareas.hidden = false;

    // 2. Filtramos segun la pestaña activa ('todas', 'pendientes', 'completadas')
    const tareasFiltradas = tareas.filter((tarea) => {
        if (filtroActual === 'pendientes') return !tarea.completada;
        if (filtroActual === 'completadas') return tarea.completada;
        return true;
    });

    // 3. Actualizar el contador de tareas pendiente
    const pendientes = tareas.filter((t) => !t.completada).length;
    contadorTareas.textContent = `${pendientes}`;

    // 4. Limpiamos la lista anterior antes de volver a dibujarla
    listaTareas.innerHTML = '';

    // 5. Construimos cada tarjeta <li>
    const fragmento = document.createDocumentFragment();

    tareasFiltradas.forEach((tarea) => {
        const item = document.createElement('li')
        item.className = `tarjeta-tarea ${tarea.completada ? 'completada' : ''}`;
        item.dataset.id = tarea.id; 

        //Checkbox para marcar completada
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'check-completar';
        checkbox.checked = tarea.completada;
        checkbox.setAttribute('arial-label', `Marcar "${tarea.titulo}" como completada`);

        //contenedor principal de la tarjeta: tarea-cuerpo
        const cuerpo = document.createElement('div')
        cuerpo.className = 'tarea-cuerpo'

        //Encabezado: Titulo + Boton Eliminar
        const encabezado = document.createElement('div')
        encabezado.className = 'tarea-encabezado'

        //Titulo
        const titulo = document.createElement('h3');
        titulo.className = 'tarea-titulo'
        titulo.textContent = tarea.titulo

        //Boton eliminar
        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.className = 'btn-eliminar';
        btnEliminar.textContent = '🗑️'
        btnEliminar.setAttribute('arial-label', `Eliminar tarea "${tarea.titulo}"`);

        encabezado.append(titulo, btnEliminar);

        const meta = document.createElement('div');
        meta.className = 'tarea-meta';

        if (tarea.fecha) {
            const spanFecha = document.createElement('span');
            spanFecha.textContent = `Fecha: ${tarea.fecha}`;
            meta.appendChild(spanFecha);
        }

        const badgeCategoria = document.createElement('span');
        badgeCategoria.className = 'badge badge-categoria';
        badgeCategoria.textContent = tarea.categoria;

        const badgePrioridad = document.createElement('span');
        badgePrioridad.className = `badge badge-${tarea.prioridad.toLowerCase()}`;
        badgePrioridad.textContent = `Prioridad ${tarea.prioridad}`;

        meta.append(badgeCategoria, badgePrioridad);

        if (tarea.urgente){
            const badgeUrgente = document.createElement('span');
            badgeUrgente.className = 'badge badge-urgente';
            badgeUrgente.textContent = 'Urgente';
            meta.appendChild(badgeUrgente);
        }

        cuerpo.append(encabezado, meta);

        if (tarea.descripcion){
            const desc = document.createElement('p');
            desc.className = 'tarea-desc';
            desc.textContent = tarea.descripcion;
            cuerpo.appendChild(desc);
        }

        item.append(checkbox, cuerpo);
        fragmento.appendChild(item);
    });

    listaTareas.appendChild(fragmento);
}

// 6. Interacciones en la lista y filtros

listaTareas.addEventListener('click', (evento) => {

    const tarjeta = evento.target.closest('.tarjeta-tarea');
    if (!tarjeta) return;

    const idTarea = Number(tarjeta.dataset.id);

    //Caso A. Clic en el checkbox
    if (evento.target.classList.contains('check-completar')) {
        tareas = tareas.map((tarea) => 
        tarea.id === idTarea ? {...tarea, completada: !tarea.completada } : tarea 
        );
        guardarEnStorage();
        renderizarTarea();
    }

    //Caso B. CLic en el boton eliminar
    if (evento.target.classList.contains('btn-eliminar')) {
        tareas = tareas.filter((tarea) => tarea.id !== idTarea);
        guardarEnStorage();
        renderizarTarea();
    }
});

    // Control de filtros (Todas, Pendientes, Completadas)
    botonesFiltro.forEach((boton) => {
        boton.addEventListener('click', () => {

            botonesFiltro.forEach((b) => b.classList.remove('activo')); //quitar el activo a los botones
            boton.classList.add('activo');

            filtroActual = boton.dataset.filtro;
            renderizarTarea();

        });
});

renderizarTarea();