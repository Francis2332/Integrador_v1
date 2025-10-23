// frontend/js/utils.js

// ⚠️ REMOVIDO: export (no es compatible con <script> normal)
function showAlert(message, type = 'info', timeout = 4000) {
    // Remover alertas existentes
    const existingAlert = document.querySelector('.custom-alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    // Crear nueva alerta
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} custom-alert`;
    alertDiv.style.cssText = `
        border-radius: 10px;
        padding: 1rem 1.5rem;
        margin-bottom: 1.5rem;
        border-left: 4px solid ${type === 'success' ? '#198754' : 
                                   type === 'warning' ? '#ffc107' : 
                                   '#dc3545'};
        background: ${type === 'success' ? 'rgba(25, 135, 84, 0.1)' : 
                      type === 'warning' ? 'rgba(255, 193, 7, 0.1)' : 
                      'rgba(220, 53, 69, 0.1)'};
        color: #333;
        animation: fadeIn 0.3s ease;
    `;

    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'warning' ? 'fa-exclamation-triangle' : 
                 'fa-exclamation-circle';

    alertDiv.innerHTML = `
        <i class="fas ${icon}"></i> ${message}
    `;

    const cardBody = document.querySelector('.card-body');
    const form = document.querySelector('form');
    
    if (cardBody && form) {
        cardBody.insertBefore(alertDiv, form);
    }

    // Auto-remover
    if (type !== 'success') {
        setTimeout(() => {
            if (alertDiv.parentElement) {
                alertDiv.style.opacity = '0';
                alertDiv.style.transition = 'opacity 0.3s';
                setTimeout(() => alertDiv.remove(), 300);
            }
        }, timeout);
    }
}

function setupPasswordToggle(toggleId, inputId) {
    const toggle = document.getElementById(toggleId);
    const input = document.getElementById(inputId);
    
    if (toggle && input) {
        toggle.addEventListener('click', function() {
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.innerHTML = type === 'password' 
                ? '<i class="fas fa-eye"></i>' 
                : '<i class="fas fa-eye-slash"></i>';
        });
    }
}

// Guardar sesión
function saveUserSession(userData) {
    localStorage.setItem('user', JSON.stringify(userData));
}

// Obtener sesión
function getUserSession() {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
}

// Cerrar sesión
function logout() {
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}


export function setupPasswordToggle(toggleId, inputId) {
  // Tu código de toggle
}