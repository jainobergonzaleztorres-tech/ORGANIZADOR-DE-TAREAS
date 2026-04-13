// ============================================================
// GESTOR DE TAREAS - APLICACIÓN COMPLETA
// TODO el JavaScript en un solo archivo
// ============================================================
// Estructura:
// 1. Configuración y Constantes
// 2. Estado de la Aplicación
// 3. Funciones de Gestión del Estado
// 4. Funciones de Persistencia (localStorage)
// 5. Funciones de Renderizado del DOM
// 6. Event Listeners
// 7. Inicialización de la Aplicación
// ============================================================

// ============================================================
// 1. CONFIGURACIÓN Y CONSTANTES
// ============================================================

/** Clave para localStorage */
const STORAGE_KEY = 'todo-app-tasks';

/** Datos iniciales por defecto */
const INITIAL_TASKS = [
    {
        id: Date.now(),
        text: 'Aprender HTML semántico',
        completed: false,
        createdAt: new Date().toISOString()
    },
    {
        id: Date.now() + 1,
        text: 'Practicar CSS Grid y Flexbox',
        completed: true,
        createdAt: new Date().toISOString()
    },
    {
        id: Date.now() + 2,
        text: 'Implementar funcionalidad en JavaScript',
        completed: false,
        createdAt: new Date().toISOString()
    }
];

// ============================================================
// 2. ESTADO DE LA APLICACIÓN
// ============================================================

/**
 * Objeto que almacena el estado global de la aplicación
 * Se actualiza con cada operación CRUD
 * Se persiste en localStorage
 */
const appState = {
    tasks: [],
    currentFilter: 'todas'
};

// ============================================================
// 3. FUNCIONES DE GESTIÓN DEL ESTADO
// ============================================================

/**
 * Obtiene todas las tareas
 */
function getAllTasks() {
    return appState.tasks;
}

/**
 * Obtiene solo tareas activas (no completadas)
 */
function getActiveTasks() {
    return appState.tasks.filter(task => !task.completed);
}

/**
 * Obtiene solo tareas completadas
 */
function getCompletedTasks() {
    return appState.tasks.filter(task => task.completed);
}

/**
 * Obtiene tareas según el filtro actual
 */
function getTasksByFilter(filter) {
    switch (filter.toLowerCase()) {
        case 'activas':
            return getActiveTasks();
        case 'completadas':
            return getCompletedTasks();
        case 'todas':
        default:
            return getAllTasks();
    }
}

/**
 * Obtiene el número de tareas pendientes
 */
function getPendingCount() {
    return getActiveTasks().length;
}

/**
 * Crea una nueva tarea
 * @param {string} text - Texto de la tarea
 * @returns {Object} La tarea creada
 */
function createTask(text) {
    const task = {
        id: Date.now(), // ID único usando timestamp
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    appState.tasks.push(task);
    return task;
}

/**
 * Encuentra una tarea por su ID
 * @param {number} id - ID de la tarea
 * @returns {Object|undefined} La tarea encontrada
 */
function findTaskById(id) {
    return appState.tasks.find(task => task.id === id);
}

/**
 * Actualiza una tarea existente
 * @param {number} id - ID de la tarea
 * @param {Object} updates - Propiedades a actualizar
 * @returns {Object|null} La tarea actualizada o null
 */
function updateTask(id, updates) {
    const task = findTaskById(id);
    if (task) {
        Object.assign(task, updates);
        return task;
    }
    return null;
}

/**
 * Alterna el estado completado de una tarea
 * @param {number} id - ID de la tarea
 */
function toggleTaskComplete(id) {
    const task = findTaskById(id);
    if (task) {
        task.completed = !task.completed;
        return true;
    }
    return false;
}

/**
 * Elimina una tarea por su ID
 * @param {number} id - ID de la tarea
 * @returns {boolean} true si se eliminó, false si no existe
 */
function deleteTask(id) {
    const initialLength = appState.tasks.length;
    appState.tasks = appState.tasks.filter(task => task.id !== id);
    return appState.tasks.length < initialLength;
}

/**
 * Elimina todas las tareas completadas
 * @returns {number} Cantidad de tareas eliminadas
 */
function deleteAllCompleted() {
    const initialLength = appState.tasks.length;
    appState.tasks = getActiveTasks();
    return initialLength - appState.tasks.length;
}

// ============================================================
// 4. FUNCIONES DE PERSISTENCIA (localStorage)
// ============================================================

/**
 * Guarda el estado de tareas en localStorage
 * Serializa el array a JSON
 * @returns {boolean} true si se guardó exitosamente
 */
function saveToLocalStorage() {
    try {
        const dataToSave = {
            tasks: appState.tasks,
            version: 1
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
        console.log('✅ Estado guardado en localStorage');
        return true;
    } catch (error) {
        console.error('❌ Error al guardar en localStorage:', error);
        return false;
    }
}

/**
 * Carga el estado de tareas desde localStorage
 * Deserializa el JSON y lo asigna al estado
 * Si no hay datos, usa datos iniciales
 * @returns {boolean} true si se cargó desde localStorage, false si usa datos iniciales
 */
function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        
        if (!savedData) {
            console.log('📭 No hay datos guardados, usando datos iniciales');
            appState.tasks = JSON.parse(JSON.stringify(INITIAL_TASKS));
            return false;
        }
        
        const data = JSON.parse(savedData);
        appState.tasks = data.tasks || [];
        console.log(`✅ Cargadas ${appState.tasks.length} tareas desde localStorage`);
        return true;
    } catch (error) {
        console.error('⚠️ Error al cargar localStorage, usando datos iniciales:', error);
        appState.tasks = JSON.parse(JSON.stringify(INITIAL_TASKS));
        return false;
    }
}

/**
 * Limpia completamente localStorage
 * @returns {boolean} true si se limpió exitosamente
 */
function clearLocalStorage() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        console.log('🗑️ localStorage limpiado');
        return true;
    } catch (error) {
        console.error('Error al limpiar localStorage:', error);
        return false;
    }
}

// ============================================================
// 5. FUNCIONES DE RENDERIZADO DEL DOM
// ============================================================

/**
 * Referencias a elementos del DOM
 * Se inicializan después de que el DOM está listo
 */
let taskInput;
let addTaskBtn;
let tasksList;
let filterBtns;
let clearCompletedBtn;
let pendingCountElement;

/**
 * Inicializa las referencias del DOM
 * Se llama una sola vez al cargar la aplicación
 */
function initializeDOMReferences() {
    taskInput = document.getElementById('taskInput');
    addTaskBtn = document.getElementById('addTaskBtn');
    tasksList = document.getElementById('tasksList');
    filterBtns = document.querySelectorAll('.filter-btn');
    clearCompletedBtn = document.getElementById('clearCompleted');
    pendingCountElement = document.getElementById('pendingCount');
}

/**
 * Renderiza la lista completa de tareas en el DOM
 * PASOS:
 * 1. Obtiene tareas según el filtro actual
 * 2. Limpia la lista anterior
 * 3. Si no hay tareas, muestra mensaje vacío
 * 4. Recorre cada tarea y crea su elemento
 * 5. Agrega cada elemento al DOM
 */
function renderTasks() {
    // Obtener tareas según filtro
    const tasksToDisplay = getTasksByFilter(appState.currentFilter);
    
    // Limpiar lista anterior
    tasksList.innerHTML = '';
    
    // Si no hay tareas, mostrar mensaje vacío
    if (tasksToDisplay.length === 0) {
        tasksList.innerHTML = `
            <li class="empty-state">
                <p>📭 No hay tareas ${appState.currentFilter !== 'todas' ? `${appState.currentFilter}` : ''}. 
                ${appState.currentFilter === 'todas' ? '¡Comienza escribiendo una tarea!' : ''}</p>
            </li>
        `;
        return;
    }
    
    // Renderizar cada tarea
    tasksToDisplay.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
}

/**
 * Crea el elemento HTML para una tarea individual
 * @param {Object} task - La tarea a renderizar
 * @returns {HTMLElement} El elemento <li> con la tarea
 */
function createTaskElement(task) {
    const li = document.createElement('li');
    
    // Clases CSS según estado
    li.className = `task-item ${task.completed ? 'task-item--completed' : ''}`;
    
    // Guardar ID en atributo data para identificar la tarea
    li.dataset.taskId = task.id;
    
    // Crear contenido HTML
    li.innerHTML = `
        <div class="task-content">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
            >
            <span class="task-text">${escapeHTML(task.text)}</span>
        </div>
        <div class="task-actions">
            <button class="task-delete-btn" title="Eliminar tarea">🗑️</button>
        </div>
    `;
    
    // Event listener para checkbox (marcar/desmarcar como completada)
    const checkbox = li.querySelector('.task-checkbox');
    checkbox.addEventListener('change', () => {
        toggleTaskComplete(task.id);
        saveToLocalStorage();
        renderTasks();
        updatePendingCount();
    });
    
    // Event listener para botón eliminar
    const deleteBtn = li.querySelector('.task-delete-btn');
    deleteBtn.addEventListener('click', () => {
        deleteTask(task.id);
        saveToLocalStorage();
        renderTasks();
        updatePendingCount();
    });
    
    return li;
}

/**
 * Escapa caracteres especiales HTML para prevenir XSS
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Actualiza el contador de tareas pendientes
 */
function updatePendingCount() {
    const count = getPendingCount();
    pendingCountElement.textContent = count;
}

/**
 * Actualiza el estado del botón de filtro activo
 * @param {string} filter - El filtro a activar
 */
function updateFilterButtons(filter) {
    filterBtns.forEach(btn => {
        const isActive = btn.dataset.filter === filter;
        btn.classList.toggle('filter-btn--active', isActive);
    });
}

// ============================================================
// 6. EVENT LISTENERS
// ============================================================

/**
 * Inicializa todos los event listeners
 * Se llama una sola vez al cargar la aplicación
 */
function initializeEventListeners() {
    // Agregar tarea con botón
    addTaskBtn.addEventListener('click', handleAddTask);
    
    // Agregar tarea con Enter
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    });
    
    // Botones de filtro
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            appState.currentFilter = btn.dataset.filter;
            updateFilterButtons(appState.currentFilter);
            renderTasks();
        });
    });
    
    // Botón limpiar completadas
    clearCompletedBtn.addEventListener('click', () => {
        const deleted = deleteAllCompleted();
        if (deleted > 0) {
            saveToLocalStorage();
            renderTasks();
            updatePendingCount();
            console.log(`🗑️ Se eliminaron ${deleted} tareas completadas`);
        }
    });
}

/**
 * Maneja la creación de una nueva tarea
 * PASOS:
 * 1. Lee el valor del input
 * 2. Valida que no esté vacío
 * 3. Crea la tarea en el estado
 * 4. Guarda en localStorage
 * 5. Limpia el input
 * 6. Renderiza la lista
 * 7. Actualiza el contador
 */
function handleAddTask() {
    // Leer valor del input
    const taskText = taskInput.value;
    
    // Validar que no esté vacío
    if (!taskText.trim()) {
        console.warn('⚠️ El input está vacío');
        taskInput.focus();
        return;
    }
    
    // Crear la tarea en el estado
    const newTask = createTask(taskText);
    console.log('✅ Tarea creada:', newTask);
    
    // Guardar en localStorage
    saveToLocalStorage();
    
    // Limpiar el input
    taskInput.value = '';
    taskInput.focus();
    
    // Renderizar la lista
    renderTasks();
    
    // Actualizar contador
    updatePendingCount();
    
    // Mostrar número total de tareas
    console.log(`📊 Total de tareas: ${getAllTasks().length}`);
}

// ============================================================
// 7. INICIALIZACIÓN DE LA APLICACIÓN
// ============================================================

/**
 * Se ejecuta cuando el DOM está completamente cargado
 * Orden:
 * 1. Inicializa referencias al DOM
 * 2. Carga datos desde localStorage
 * 3. Inicializa event listeners
 * 4. Renderiza la interfaz
 * 5. Actualiza el contador
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando aplicación...');
    
    // 1. Obtener referencias al DOM
    initializeDOMReferences();
    console.log('✅ Referencias al DOM inicializadas');
    
    // 2. Cargar datos desde localStorage
    loadFromLocalStorage();
    console.log('✅ Datos cargados');
    
    // 3. Inicializar event listeners
    initializeEventListeners();
    console.log('✅ Event listeners inicializados');
    
    // 4. Renderizar la interfaz inicial
    renderTasks();
    console.log('✅ Tareas renderizadas');
    
    // 5. Actualizar contador
    updatePendingCount();
    console.log('✅ Contador actualizado');
    
    // Mostrar resumen en consola
    console.log(`
╔════════════════════════════════════════╗
║     GESTOR DE TAREAS INICIALIZADO      ║
╠════════════════════════════════════════╣
║ Total de tareas: ${getAllTasks().length}
║ Tareas activas: ${getPendingCount()}
║ Tareas completadas: ${getCompletedTasks().length}
║ Filtro actual: ${appState.currentFilter}
╚════════════════════════════════════════╝
    `);
});

// ============================================================
// FUNCIONES AUXILIARES PARA DEBUGGING EN CONSOLA
// ============================================================

/**
 * Muestra el estado completo en consola
 */
function debugState() {
    console.log('📊 ESTADO ACTUAL:');
    console.log('Tareas:', appState.tasks);
    console.log('Filtro:', appState.currentFilter);
    console.log('Total:', getAllTasks().length);
    console.log('Activas:', getPendingCount());
    console.log('Completadas:', getCompletedTasks().length);
}

/**
 * Agrega una tarea de prueba
 */
function testAddTask(text = 'Tarea de prueba') {
    createTask(text);
    saveToLocalStorage();
    renderTasks();
    updatePendingCount();
}

/**
 * Limpia todo y reinicia
 */
function resetApp() {
    if (confirm('¿Deseas limpiar todo? Esta acción no se puede deshacer.')) {
        clearLocalStorage();
        appState.tasks = [];
        renderTasks();
        updatePendingCount();
        console.log('🔄 Aplicación reiniciada');
    }
}

// ============================================================
// FIN DEL ARCHIVO
// ============================================================
// 
// README PARA DESARROLLADORES:
//
// Esta es una aplicación completa de To-Do List desarrollada
// con JavaScript puro (sin frameworks ni librerías externas).
//
// Para usar o modificar la aplicación:
//
// 1. Ver estado actual:
//    debugState();
//
// 2. Agregar una tarea de prueba:
//    testAddTask('Mi nueva tarea');
//
// 3. Reiniciar la aplicación:
//    resetApp();
//
// 4. Ver datos en localStorage:
//    console.log(JSON.parse(localStorage.getItem('todo-app-tasks')));
//
// La aplicación está completamente funcional y persiste datos
// en localStorage de forma automática.
//
// ============================================================
