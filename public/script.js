// ===============================================
// public/script.js
// LÓGICA DE INTERFAZ, VALIDACIÓN Y CONEXIÓN API
// ===============================================

// --- 1. LÓGICA DE GESTIÓN DE VISTAS Y MODALES ---

// Función principal para cambiar entre vistas (Login, Register, Ventanilla)
function showView(viewId) {
    // 1. Ocultar todas las vistas
    document.querySelectorAll('.view-container').forEach(view => {
        view.classList.remove('active-view');
        view.classList.add('hidden-view');
    });

    // 2. Mostrar la vista solicitada
    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.remove('hidden-view');
        targetView.classList.add('active-view');
    }
}

// Cierra cualquier modal que se le pase por ID
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Muestra el modal de ayuda con el icono '?'
function showHelpModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

/**
 * Muestra el modal de respuesta general (Éxito, Error 409, etc.).
 * El mensaje se inyecta dentro del div de color azul.
 * @param {string} message - El texto principal a mostrar.
 * @param {Array<{text: string, action: string}>} actions - Array de botones de acción.
 */
function displayModal(message, actions) {
    const modal = document.getElementById('modalResponse');
    // Inyecta el mensaje dentro del contenedor azul
    document.getElementById('modalMessageContainer').textContent = message; 
    
    const actionsDiv = document.getElementById('modalActions');
    actionsDiv.innerHTML = ''; // Limpia botones anteriores

    actions.forEach(action => {
        const button = document.createElement('button');
        button.textContent = action.text;
        
        // Asignación de clase basada en el texto (para estilizar Agregar vs Imprimir)
        button.className = action.text.includes('Imprimir') || action.text.includes('Guardar') 
            ? 'btn-primary btn-modal' 
            : 'btn-secondary btn-modal'; 
        
        // Esto ejecuta el código JavaScript y cierra el modal
        button.setAttribute('onclick', action.action + '; closeModal("modalResponse")'); 
        actionsDiv.appendChild(button);
    });

    modal.style.display = 'flex';
}

// Funciones Dummy (para ser llamadas por los botones de los modales)
function printTicket() {
    console.log("Función: Imprimir ticket.");
    // Aquí iría la lógica de impresión
}

function addCongreso() {
    console.log("Función: Agregar congreso.");
    // Aquí iría la lógica para agregar un congreso a un usuario existente
}


// --- 2. LÓGICA DE VALIDACIÓN Y GLOW DE CONTRASEÑAS ---

/**
 * Aplica la clase de glow (input-valid/input-invalid) a un elemento
 */
function applyGlow(element, isValid) {
    if (isValid) {
        element.classList.remove('input-invalid');
        element.classList.add('input-valid');
    } else {
        element.classList.remove('input-valid');
        element.classList.add('input-invalid');
    }
}

/**
 * Valida que las contraseñas coincidan y aplica glow.
 */
function validatePasswordFields() {
    const pass1 = document.getElementById('nuevaContrasena');
    const pass2 = document.getElementById('repiteContrasena');
    const messageDiv = document.getElementById('verificarContrasena');
    
    const filled = pass1.value.length > 0 && pass2.value.length > 0;
    const match = pass1.value === pass2.value && pass1.value.length >= 6; // Asumir 6 min

    if (filled) {
        if (match) {
            applyGlow(pass1, true);
            applyGlow(pass2, true);
            messageDiv.style.display = 'none';
            return true;
        } else {
            applyGlow(pass1, false);
            applyGlow(pass2, false);
            messageDiv.textContent = 'Verifica contraseña';
            messageDiv.style.display = 'block';
            return false;
        }
    } else {
        // Quitar glow si no hay contenido
        pass1.classList.remove('input-valid', 'input-invalid');
        pass2.classList.remove('input-valid', 'input-invalid');
        messageDiv.style.display = 'none';
        return false; // No es válido si no está lleno al momento del submit
    }
}


// --- 3. LÓGICA DE CAMPOS DINÁMICOS (NUEVO CONGRESISTA) ---

let customFieldCount = 0;

/**
 * Agrega un nuevo campo de texto al formulario
 */
function addCustomField() {
    customFieldCount++;
    const container = document.getElementById('dynamic-fields-container');
    const fieldId = `custom-field-${customFieldCount}`;
    
    const div = document.createElement('div');
    div.classList.add('input-group-dynamic');
    div.id = `group-${fieldId}`;
    div.innerHTML = `
        <input type="text" id="${fieldId}" placeholder="Escribe tu nuevo campo" class="dynamic-input" required>
        <div class="dynamic-actions">
            <span class="remove-icon" onclick="showDeleteConfirm('${fieldId}')">❌</span>
        </div>
    `;
    // Aseguramos que se añada antes del mensaje de error de contraseña
    container.appendChild(div);
    
    document.getElementById(fieldId).focus();
}

/**
 * Muestra el modal de confirmación de eliminación
 */
function showDeleteConfirm(fieldId) {
    const modal = document.getElementById('modalConfirmDelete');
    
    // Clonar para limpiar listeners anteriores
    const oldBtn = document.getElementById('btnConfirmDelete');
    const newBtn = oldBtn.cloneNode(true);
    oldBtn.parentNode.replaceChild(newBtn, oldBtn);
    
    // Asignar el evento de eliminación al botón 'Eliminar' del modal
    newBtn.addEventListener('click', () => {
        removeCustomField(fieldId);
        closeModal('modalConfirmDelete');
    }, { once: true }); // Solo se ejecuta una vez

    modal.style.display = 'flex';
}

/**
 * Elimina el campo dinámico (se llama desde la confirmación)
 */
function removeCustomField(fieldId) {
    const element = document.getElementById(`group-${fieldId}`);
    if (element) {
        element.remove();
        console.log(`Campo ${fieldId} eliminado.`);
    }
}


// --- 4. MANEJO DE EVENTOS (LISTENERS) ---

document.addEventListener('DOMContentLoaded', () => {
    
    // Listeners de navegación (Login View)
    document.getElementById('btnCongresista')?.addEventListener('click', () => {
        showView('registerView');
    });

    document.getElementById('btnVentanilla')?.addEventListener('click', () => {
        showView('ventanillaView');
    });

    // Listeners de validación de contraseñas (Register View)
    document.getElementById('nuevaContrasena')?.addEventListener('input', validatePasswordFields);
    document.getElementById('repiteContrasena')?.addEventListener('input', validatePasswordFields);

    // Listener del botón '+ Agregar más campos' (Register View)
    document.getElementById('btnAddFields')?.addEventListener('click', addCustomField);
    
    // --- MANEJO DEL SUBMIT DE REGISTRO DE CONGRESISTA ---
    document.getElementById('formNuevoCongresista')?.addEventListener('submit', async function(e) {
        e.preventDefault();

        // 1. Re-validación final de contraseñas
        if (!validatePasswordFields()) {
            // Ya se muestra el mensaje de error con validatePasswordFields
            return;
        }

        // 2. Recolección de campos dinámicos
        const dynamicFields = {};
        document.querySelectorAll('#dynamic-fields-container input.dynamic-input').forEach(input => {
            // Usamos el ID del campo como clave si no hay placeholder
            dynamicFields[input.placeholder || input.id] = input.value;
        });

        // 3. Objeto de datos FINAL (Incluyendo campos extra)
        const formData = {
            nombre: document.getElementById('nombre').value,
            apellidos: document.getElementById('apellidos').value,
            licenciatura: document.getElementById('licenciatura').value,
            nombreCongreso: document.getElementById('nombreCongreso').value,
            nuevaContrasena: document.getElementById('nuevaContrasena').value,
            // Los campos dinámicos, incluyendo "Institucion" si existe
            ...dynamicFields
        };

        // 4. Envío al Backend
        try {
            const response = await fetch('/api/register-congresista', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) { // Código 201 (Éxito)
                // Éxito: (image_653f02.png)
                displayModal(
                    result.message || 'Ha sido registrado con éxito el nuevo congresista',
                    [{ text: 'Imprimir ticket', action: 'printTicket()' }]
                );
            } else if (response.status === 409) { 
                // Error: Usuario ya registrado (image_b93cd0.png)
                displayModal(
                    result.message, 
                    [
                        { text: 'Agregar congreso', action: 'addCongreso()' },
                        { text: 'Imprimir ticket', action: 'printTicket()' }
                    ]
                );
            } else {
                alert('Error en el registro: ' + result.message);
            }

        } catch (error) {
            console.error('Error de conexión:', error);
            alert('No se pudo conectar con el servidor. Asegúrate que Node.js esté corriendo.');
        }
    });

    // --- MANEJO DEL SUBMIT DE LOGIN (PENDIENTE DE IMPLEMENTAR) ---
    document.getElementById('loginForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        // Lógica de autenticación: fetch('/api/login', ...)
        console.log("Intento de inicio de sesión. Pendiente de implementar la lógica de autenticación.");
    });
});