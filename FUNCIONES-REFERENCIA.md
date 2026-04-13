# 🗒️ Referencia Rápida de Funciones

## Funciones de Consulta (No modifican estado)

### Ver Estado Completo
```javascript
debugState();
// Muestra en consola:
// - Todas las tareas
// - Filtro actual
// - Totales (total, activas, completadas)
```

### Obtener Tareas
```javascript
// Todas las tareas
getAllTasks();

// Solo activas
getActiveTasks();

// Solo completadas
getCompletedTasks();

// Según filtro
getTasksByFilter('activas');
getTasksByFilter('completadas');
getTasksByFilter('todas');

// Contar pendientes
getPendingCount();
```

### Buscar una Tarea
```javascript
// Por ID
findTaskById(1681234567890);
```

---

## Funciones de Modificación (Cambian estado)

### Crear Tarea
```javascript
// Crear directamente
createTask('Mi nueva tarea');

// A través del input (recomendado)
// Escribe en el input y presiona Enter

// O por código
taskInput.value = 'Mi tarea';
handleAddTask();
```

### Marcar Completada
```javascript
// Toggle (cambia estado)
toggleTaskComplete(1681234567890);

// O desde la UI
// Haz click en el checkbox
```

### Actualizar Tarea
```javascript
updateTask(1681234567890, {
    text: 'Nuevo texto',
    completed: true
});
```

### Eliminar Tarea
```javascript
// Una tarea
deleteTask(1681234567890);

// Todas las completadas
deleteAllCompleted();
```

---

## Funciones de Persistencia

### Guardar
```javascript
// Se guarda automáticamente después de cada cambio
// Pero puedes guardar manualmente:
saveToLocalStorage();
```

### Cargar
```javascript
// Se carga automáticamente al iniciar
// Pero puedes cargar manualmente:
loadFromLocalStorage();
```

### Limpiar localStorage
```javascript
// Borra TODO (no se puede deshacer)
clearLocalStorage();
```

---

## Funciones de Renderizado

### Renderizar Lista
```javascript
// Se actualiza automáticamente
// Pero puedes renderizar manualmente:
renderTasks();
```

### Actualizar Contador
```javascript
// Se actualiza automáticamente
// Pero puedes actualizar manualmente:
updatePendingCount();
```

---

## Funciones de Testing

### Agregar Tarea de Prueba
```javascript
// Una tarea
testAddTask('Mi tarea');

// Varias tareas
testAddTask('Tarea 1');
testAddTask('Tarea 2');
testAddTask('Tarea 3');
```

### Reiniciar (⚠️ PELIGRO)
```javascript
// Borra TODO y pregunta confirmación
resetApp();
```

---

## Ejemplos de Uso en Consola

### Ejemplo 1: Flujo Típico
```javascript
// Ver estado
debugState();

// Agregar tareas
testAddTask('Aprender JavaScript');
testAddTask('Hacer ejercicio');
testAddTask('Comprar comida');

// Ver cuántas hay
getPendingCount();  // 3

// Completar una
toggleTaskComplete(appState.tasks[0].id);

// Ver nuevamente
debugState();
getPendingCount();  // 2

// Ver solo activas
getActiveTasks();
```

### Ejemplo 2: Filtrar en Consola
```javascript
// Solo tareas que contienen "JavaScript"
getAllTasks().filter(t => t.text.includes('JavaScript'));

// Solo completadas
getCompletedTasks();

// Más largas que 20 caracteres
getAllTasks().filter(t => t.text.length > 20);

// Creadas hoy
getAllTasks().filter(t => {
    const today = new Date().toDateString();
    const created = new Date(t.createdAt).toDateString();
    return today === created;
});
```

### Ejemplo 3: Estadísticas
```javascript
// Estadísticas completas
const total = getAllTasks().length;
const active = getPendingCount();
const completed = getCompletedTasks().length;
const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

console.log(`
Total: ${total}
Activas: ${active}
Completadas: ${completed}
Progreso: ${percent}%
`);
```

### Ejemplo 4: Búsqueda Avanzada
```javascript
// Buscar tareas por patrón
function buscarTareas(patron) {
    const regex = new RegExp(patron, 'i');
    return getAllTasks().filter(t => regex.test(t.text));
}

// Uso:
buscarTareas('javascript');  // Busca "javascript" (case-insensitive)
buscarTareas('^Aprend');     // Comienza con "Aprend"
```

### Ejemplo 5: Exportar Datos
```javascript
// Crear JSON para descargar
const datos = JSON.stringify(appState.tasks, null, 2);

// Copiar al portapapeles
navigator.clipboard.writeText(datos);

// O mostrar
console.log(datos);
```

### Ejemplo 6: Importar Datos
```javascript
// Pega el JSON aquí
const nuevasTareas = JSON.parse(`
[
  {
    "id": 1,
    "text": "Tarea importada",
    "completed": false,
    "createdAt": "2026-04-13T00:00:00.000Z"
  }
]
`);

// Agregar al estado
appState.tasks = [...appState.tasks, ...nuevasTareas];
saveToLocalStorage();
renderTasks();
updatePendingCount();
```

---

## Atajos Útiles

### Agregar múltiples tareas rápido
```javascript
function agregarVarias(...tareas) {
    tareas.forEach(t => createTask(t));
    saveToLocalStorage();
    renderTasks();
    updatePendingCount();
}

// Uso:
agregarVarias('Tarea 1', 'Tarea 2', 'Tarea 3');
```

### Completar todas
```javascript
function completarTodas() {
    getAllTasks().forEach(t => updateTask(t.id, { completed: true }));
    saveToLocalStorage();
    renderTasks();
    updatePendingCount();
}

completarTodas();
```

### Eliminar todas (PELIGRO)
```javascript
function eliminarTodas() {
    if (confirm('¿Deseas eliminar TODAS las tareas?')) {
        clearLocalStorage();
        appState.tasks = [];
        renderTasks();
        updatePendingCount();
    }
}

eliminarTodas();
```

---

## Información del Estado Global

```javascript
// Acceso directo al estado
appState.tasks       // Array de todas las tareas
appState.currentFilter // 'todas', 'activas' o 'completadas'

// Información de localStorage
localStorage.getItem('todo-app-tasks');

// Ver si localStorage está disponible
typeof(Storage) !== "undefined";
```

---

## Debugging de localStorage

```javascript
// Ver localStorage completo
console.log(localStorage);

// Ver solo nuestra app
JSON.parse(localStorage.getItem('todo-app-tasks'));

// Tamaño aproximado
new Blob([localStorage.getItem('todo-app-tasks')]).size + ' bytes';

// Limpiar (toda la app)
localStorage.clear();

// Limpiar (solo nuestros datos)
localStorage.removeItem('todo-app-tasks');
```

---

## Monitoreo en Tiempo Real

```javascript
// Logging cada vez que cambia el estado
const originalSave = saveToLocalStorage;
saveToLocalStorage = function() {
    console.log('💾 Guardando...', appState.tasks);
    return originalSave();
};

// Ahora cada cambio se loguea automáticamente
```

---

## Notas Importantes

⚠️ **resetApp()** borra todo sin posibilidad de recuperar
⚠️ **localStorage.clear()** borra todos los datos de la app
✅ Siempre hay una confirmación antes de acciones destructivas
✅ Los cambios se guardan automáticamente
✅ Puedes deshacer recargando (Ctrl+Z en la app)
