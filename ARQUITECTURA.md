# 🏗️ Guía de Arquitectura - Sistema Completo

## Flujo Completo de la Aplicación

```
┌──────────────────────────────────────────────────────────────┐
│                    APLICACIÓN CARGADA                         │
│              (index.html + styles.css + app.js)              │
└───────────────────────┬────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  DOMContentLoaded event       │
        │  (document fully loaded)      │
        └───────────────┬───────────────┘
                        │
        ┌───────────────▼───────────────────────┐
        │  initializeDOMReferences()            │
        │  - Obtener referencias a elementos   │
        │    del DOM (input, buttons, list)    │
        └───────────────┬───────────────────────┘
                        │
        ┌───────────────▼────────────────┐
        │  loadFromLocalStorage()        │
        │  - Lee localStorage            │
        │  - Deserializa JSON            │
        │  - Carga en appState.tasks     │
        └───────────────┬────────────────┘
                        │
        ┌───────────────▼──────────────────────┐
        │  initializeEventListeners()          │
        │  - click en botón agregar            │
        │  - keypress (Enter) en input         │
        │  - click en filtros                  │
        │  - click en limpiar completadas      │
        └───────────────┬──────────────────────┘
                        │
        ┌───────────────▼────────────┐
        │  renderTasks()             │
        │  - Dibuja la lista         │
        └───────────────┬────────────┘
                        │
        ┌───────────────▼──────────────────┐
        │  updatePendingCount()            │
        │  - Actualiza el contador         │
        └─────────────────────────────────┘
                        │
                        ▼
        ┌──────────────────────────────────────┐
        │      APLICACIÓN LISTA PARA USAR      │
        └──────────────────────────────────────┘
```

---

## Ciclo de Vida de una Acción del Usuario

### 1️⃣ Usuario Agrega una Tarea

```
Usuario escribe "Comprar leche"
           │
           ▼
Presiona Enter o click en "Agregar"
           │
           ▼
  handleAddTask() ejecuta:
    │
    ├─ Leer taskInput.value
    │     → "Comprar leche"
    │
    ├─ Validar !text.trim()
    │     → ✅ Válido
    │
    ├─ createTask(text)
    │     → crea objeto
    │     → agrega a appState.tasks
    │     → retorna la tarea
    │
    ├─ saveToLocalStorage()
    │     → JSON.stringify()
    │     → localStorage.setItem()
    │
    ├─ taskInput.value = ''
    │     → Limpia input
    │
    ├─ renderTasks()
    │     → Redibuja la lista
    │
    └─ updatePendingCount()
          → Actualiza contador
           │
           ▼
   📋 Tarea visible en la lista
```

### 2️⃣ Usuario Marca como Completada

```
Usuario hizo click en checkbox
           │
           ▼
  onChange event dispara:
    │
    ├─ toggleTaskComplete(id)
    │     → Alterna task.completed
    │
    ├─ saveToLocalStorage()
    │     → Guarda cambio
    │
    ├─ renderTasks()
    │     → Redibuja lista
    │     → Tarea aparece tachada
    │
    └─ updatePendingCount()
          → Contador disminuye
           │
           ▼
   ✅ Tarea se muestra completada
```

### 3️⃣ Usuario Cambia Filtro

```
Usuario hizo click en "Activas"
           │
           ▼
  click event dispara:
    │
    ├─ appState.currentFilter = 'activas'
    │     → Cambia el filtro
    │
    ├─ updateFilterButtons()
    │     → Marca botón como activo
    │
    └─ renderTasks()
          → Obtiene getActiveTask()
          → Dibuja solo las activas
           │
           ▼
   📋 Lista se filtra dinámicamente
```

### 4️⃣ Usuario Elimina una Tarea

```
Usuario hizo click en 🗑️
           │
           ▼
  click event dispara:
    │
    ├─ deleteTask(id)
    │     → Filtra array
    │     → Remueve tarea
    │
    ├─ saveToLocalStorage()
    │     → Guarda cambio
    │
    ├─ renderTasks()
    │     → Redibuja sin esa tarea
    │
    └─ updatePendingCount()
          → Actualiza contador
           │
           ▼
   🗑️ Tarea desaparece
```

---

## Estructura de Datos

### appState (Estado Global)

```javascript
appState = {
    tasks: [
        {
            id: 1681234567890,
            text: 'Comprar leche',
            completed: false,
            createdAt: '2026-04-13T10:00:00.000Z'
        },
        {
            id: 1681234567891,
            text: 'Hacer ejercicio',
            completed: true,
            createdAt: '2026-04-13T09:00:00.000Z'
        },
        // ... más tareas
    ],
    currentFilter: 'todas'  // o 'activas' o 'completadas'
}
```

### localStorage

**Clave**: `'todo-app-tasks'`

**Valor (stringificado)**:
```json
{
    "tasks": [
        {
            "id": 1681234567890,
            "text": "Comprar leche",
            "completed": false,
            "createdAt": "2026-04-13T10:00:00.000Z"
        }
    ],
    "version": 1
}
```

### Elemento del DOM

```html
<li class="task-item" data-task-id="1681234567890">
    <div class="task-content">
        <input type="checkbox" class="task-checkbox">
        <span class="task-text">Comprar leche</span>
    </div>
    <div class="task-actions">
        <button class="task-delete-btn">🗑️</button>
    </div>
</li>
```

---

## Relaciones entre Módulos

```
┌─────────────────────────────────────────┐
│          USUARIOS                       │
│    (Interactúan con la UI)              │
└──────────────────┬──────────────────────┘
                   │
                   ▼
  ┌────────────────────────────────┐
  │    EVENT LISTENERS             │
  │  - click en botones            │
  │  - keypress en inputs          │
  │  - change en checkboxes        │
  └──────────┬─────────────────────┘
             │
             ▼
  ┌───────────────────────────────────┐
  │    HANDLERS (handleAddTask)       │
  │  - Validan entrada               │
  │  - Llaman funciones de estado    │
  └──────────┬────────────────────────┘
             │
             ▼
  ┌────────────────────────────────────┐
  │  FUNCIONES DE ESTADO               │
  │  - createTask()                    │
  │  - toggleTaskComplete()            │
  │  - deleteTask()                    │
  │  - Modifican appState.tasks        │
  └──────────┬───────────────────────┘
             │
             ▼
  ┌───────────────────────────────────┐
  │  FUNCIONES DE PERSISTENCIA        │
  │  - saveToLocalStorage()           │
  │  - JSON.stringify()               │
  │  - localStorage.setItem()         │
  └──────────┬────────────────────────┘
             │
             ▼
  ┌────────────────────────────────────┐
  │    FUNCIONES DE RENDERIZADO        │
  │  - renderTasks()                   │
  │  - createTaskElement()             │
  │  - appendChild()                   │
  │  - updatePendingCount()            │
  └──────────┬───────────────────────┘
             │
             ▼
  ┌────────────────────────────────────┐
  │           DOM ACTUALIZADO          │
  │      (El usuario ve cambios)       │
  └────────────────────────────────────┘
```

---

## Diferencia: Estado vs DOM

### Estado (appState)
- Datos en memoria
- Array de objetos JavaScript
- Es la "fuente de verdad"
- Se puede acceder en cualquier momento

```javascript
appState.tasks[0].text  // "Comprar leche"
```

### DOM
- Representación visual
- Los elementos HTML que ves
- Se crea a partir del estado
- Puede estar desincronizado (temporalmente)

```html
<li>Comprar leche</li>
```

### Flujo
```
Estado Cambia → Renderizado → DOM Actualiza
```

---

## Ciclo de Sincronización

```
Usuario Acción
    ↓
Cambio en Estado (appState.tasks)
    ↓
Guardar en localStorage
    ↓
Renderizar desde Estado
    ↓
DOM Actualizado
    ↓
Usuario ve Cambios
    ↓
Usuario toma nueva Acción
    ↓
(Vuelve al inicio)
```

---

## Ejemplo: Agregar una Tarea (Paso a Paso Detallado)

### Paso 1: Usuario Interactúa
```javascript
// Usuario escribe "Hola" y presiona Enter
taskInput.value = "Hola"
// Evento keypress dispara handleAddTask()
```

### Paso 2: Validación
```javascript
const taskText = taskInput.value;  // "Hola"
if (!taskText.trim()) {            // ¿Está vacío?
    return;                         // No, continúa
}
```

### Paso 3: Crear Tarea en Estado
```javascript
const newTask = {
    id: 1681234567890,
    text: "Hola",
    completed: false,
    createdAt: "2026-04-13T10:00:00.000Z"
};
appState.tasks.push(newTask);
// appState.tasks ahora tiene 1 elemento más
```

### Paso 4: Guardar en localStorage
```javascript
const data = {
    tasks: appState.tasks,
    version: 1
};
const json = JSON.stringify(data);
// json = '{"tasks":[...],"version":1}'
localStorage.setItem('todo-app-tasks', json);
// Datos guardados persistentemente
```

### Paso 5: Limpiar Input
```javascript
taskInput.value = '';  // Input vacío
taskInput.focus();      // Enfoque en input
```

### Paso 6: Renderizar
```javascript
// Obtener tareas a mostrar
const tasksToDisplay = getTasksByFilter('todas');  // [newTask]
tasksList.innerHTML = '';  // Limpiar lista
// Crear elemento para newTask
const li = createTaskElement(newTask);
tasklist.appendChild(li);   // Agregar al DOM
```

### Paso 7: Actualizar Contador
```javascript
const count = getPendingCount();  // 1
pendingCountElement.textContent = '1';
```

### Resultado
- Estado: Tiene 1 tarea
- localStorage: Guardó la tarea
- DOM: Muestra la tarea en la lista
- UI: Contador muestra 1
- Usuario: Ve la tarea agregada

---

## Validaciones en el Flujo

```
┌─────────────────────────┐
│  handleAddTask()        │
└────────────┬────────────┘
             │
    ┌────────▼────────┐
    │ Validar input   │
    │ ¿Vacío?         │
    └────┬────────┬───┘
       SÍ│        │NO
        │        │
        ▼        ▼
    return   createTask()
             │
    ┌────────▼────────┐
    │ Crear objeto    │
    └────────┬────────┘
             │
    ┌────────▼────────┐
    │ Validar ID      │
    │ ¿Existe?        │
    └────┬────────┬───┘
       SÍ│        │NO
        │        │
       ~~~   push()
             │
    ┌────────▼────────┐
    │ Guardar         │
    │ localStorage    │
    └────────┬────────┘
             │
    ┌────────▼────────┐
    │ Renderizar      │
    └─────────────────┘
```

---

## Puntos Clave de la Arquitectura

1. **Separación de Responsabilidades**
   - Estado: appState.tasks
   - Lógica: funciones de estado
   - Persistencia: localStorage
   - Renderizado: DOM manipulation

2. **Single Source of Truth**
   - appState es la fuente de verdad
   - El DOM se genera a partir del estado
   - localStorage es un backup

3. **Flujo Unidireccional**
   - Usuario → Evento → Estado → localStorage → DOM

4. **Sincronización Automática**
   - Cada cambio actualiza todo

5. **Sin Dependencias Externas**
   - Solo JavaScript puro (ES6+)
   - Sin frameworks ni librerías

---

## Debugging Tips

```javascript
// Ver flujo de ejecución
console.log('1. Usuario accionó');
console.log('2. appState:', appState);
console.log('3. localStorage:', localStorage.getItem('todo-app-tasks'));
console.log('4. DOM:', document.getElementById('tasksList').children.length);

// Rastrear cambios
function traceState() {
    console.group('Estado actual');
    console.log('Total:', getAllTasks().length);
    console.log('Activas:', getPendingCount());
    console.log('Completadas:', getCompletedTasks().length);
    console.log('Filtro:', appState.currentFilter);
    console.groupEnd();
}

// Usar regularmente
traceState();
```

---

## Conclusión

La arquitectura sigue los principios:
- ✅ Claro y comprensible
- ✅ Separación de preocupaciones
- ✅ Fácil de mantener
- ✅ Escalable
- ✅ Sin dependencias externas

**Resultado**: Una aplicación profesional de To-Do List completamente funcional.
