// frontend/js/loginOperador.js

document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('login-section');
    const optionsSection = document.getElementById('client-options-section');
    const loginForm = document.getElementById('client-login-form');
    const logoutBtn = document.getElementById('logout-btn');
    const welcomeUserSpan = document.getElementById('welcome-user');

    // Verificar si ya hay sesión activa
    const userData = localStorage.getItem('user');
    if (userData) {
        const user = JSON.parse(userData);
        console.log('✅ Usuario ya autenticado:', user);
        
        // Verificar que sea operario
        if (user.rolId === 2) {
            showOperarioOptions(user);
        } else {
            localStorage.removeItem('user');
        }
    }

    // Manejar submit del formulario
    if (!loginForm) {
        console.error('❌ Formulario client-login-form no encontrado');
        return;
    }

    console.log('✅ Formulario encontrado, registrando evento submit');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('🔄 Submit del formulario interceptado');

        const usuario = document.getElementById('usuario').value.trim();
        const contrasena = document.getElementById('contrasena').value;

        if (!usuario || !contrasena) {
            showAlert('Por favor, completa todos los campos', 'warning');
            return;
        }

        try {
            console.log('📤 Enviando credenciales:', { usuario });

            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ usuario, contrasena })
            });

            const data = await response.json();
            console.log('📥 Respuesta del servidor:', data);

            if (response.ok) {
                console.log('✅ Login exitoso:', data);

                // Verificar que sea operario (rolId = 2)
                if (data.user.rolId !== 2) {
                    showAlert('Acceso denegado. Solo operarios pueden ingresar aquí.', 'danger');
                    return;
                }

                // Guardar datos del usuario
                localStorage.setItem('user', JSON.stringify(data.user));

                // Mostrar mensaje de éxito
                showAlert(`¡Bienvenido, ${data.user.username}!`, 'success');

                // Mostrar opciones después de 1 segundo
                setTimeout(() => {
                    showOperarioOptions(data.user);
                }, 1000);

            } else {
                showAlert(data.error || 'Credenciales incorrectas', 'danger');
            }

        } catch (error) {
            console.error('❌ Error en login:', error);
            showAlert('Error de conexión con el servidor. Verifica que el backend esté corriendo.', 'danger');
        }
    });

    // Función para mostrar las opciones del operario
    function showOperarioOptions(user) {
        // Ocultar login
        if (loginSection) {
            loginSection.style.display = 'none';
        }

        // Mostrar opciones
        if (optionsSection) {
            optionsSection.style.display = 'block';
        }

        // Actualizar nombre de bienvenida
        if (welcomeUserSpan) {
            welcomeUserSpan.textContent = user.nombreCompleto || user.username;
        }

        console.log('✅ Opciones del operario mostradas');
    }

    // Manejar logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
                localStorage.removeItem('user');
                
                // Mostrar login nuevamente
                if (loginSection) {
                    loginSection.style.display = 'block';
                }
                if (optionsSection) {
                    optionsSection.style.display = 'none';
                }

                // Limpiar formulario
                if (loginForm) {
                    loginForm.reset();
                }

                showAlert('Sesión cerrada correctamente', 'info');
                console.log('🔓 Sesión cerrada');
            }
        });
    }

    // Toggle para mostrar/ocultar contraseña
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('contrasena');
    
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.innerHTML = type === 'password' 
                ? '<i class="fas fa-eye"></i>' 
                : '<i class="fas fa-eye-slash"></i>';
        });
    }
});

// Función para mostrar alertas
function showAlert(message, type = 'info') {
    const existingAlert = document.querySelector('.custom-alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} custom-alert`;
    alertDiv.style.cssText = `
        border-radius: 10px;
        padding: 1rem 1.5rem;
        margin-bottom: 1.5rem;
        border-left: 4px solid ${type === 'success' ? '#198754' : 
                                   type === 'warning' ? '#ffc107' : 
                                   type === 'info' ? '#0dcaf0' :
                                   '#dc3545'};
        background: ${type === 'success' ? 'rgba(25, 135, 84, 0.1)' : 
                      type === 'warning' ? 'rgba(255, 193, 7, 0.1)' :
                      type === 'info' ? 'rgba(13, 202, 240, 0.1)' :
                      'rgba(220, 53, 69, 0.1)'};
        animation: fadeIn 0.3s ease;
    `;

    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'warning' ? 'fa-exclamation-triangle' :
                 type === 'info' ? 'fa-info-circle' :
                 'fa-exclamation-circle';

    alertDiv.innerHTML = `
        <i class="fas ${icon} me-2"></i>${message}
    `;

    // Insertar en la sección visible
    const visibleSection = document.getElementById('login-section').style.display !== 'none' 
        ? document.querySelector('#login-section .container')
        : document.querySelector('#client-options-section .container');
    
    if (visibleSection) {
        visibleSection.insertBefore(alertDiv, visibleSection.firstChild);
    }

    // Auto-remover después de 4 segundos (excepto success que tarda menos)
    const timeout = type === 'success' ? 1500 : 4000;
    setTimeout(() => {
        if (alertDiv.parentElement) {
            alertDiv.style.opacity = '0';
            alertDiv.style.transition = 'opacity 0.3s';
            setTimeout(() => alertDiv.remove(), 300);
        }
    }, timeout);
}


// document.addEventListener('DOMContentLoaded', function() { // Asegurarse de que el DOM esté completamente cargado
//     // Verificar si hay una sesión activa al cargar la página
//     const loggedInUser = localStorage.getItem('loggedInUser'); // Obtener el usuario logueado del almacenamiento local
//     if (loggedInUser) {
//         const user = JSON.parse(loggedInUser);
//         const loginSection = document.getElementById('login-section');
//         const clientOptionsSection = document.getElementById('client-options-section'); //Referencia a la sección de opciones del cliente
//         if (loginSection && clientOptionsSection && welcomeUser) {
//             loginSection.style.display = 'none';
//             clientOptionsSection.style.display = 'block';
//             welcomeUser.textContent = user.username;
//         } else {
//             console.error('Elementos HTML no encontrados:', { loginSection, clientOptionsSection, welcomeUser });
//         }
//     }

//     // Toggle para mostrar/ocultar contraseña
//     const togglePassword = document.getElementById('togglePassword');
//     const passwordInput = document.getElementById('contrasena');
//     if (togglePassword && passwordInput) {
//         togglePassword.addEventListener('click', function() {
//             const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
//             passwordInput.setAttribute('type', type);
//             this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
//         });
//     }

//     // Manejo del formulario de login
//     const loginForm = document.getElementById('client-login-form');
//     if (loginForm) {
//         loginForm.addEventListener('submit', async function(e) {
//             e.preventDefault();
//             const usuario = document.getElementById('usuario').value.trim();
//             const contrasena = document.getElementById('contrasena').value.trim();

//             if (!usuario || !contrasena) {
//                 showAlert('Usuario y contraseña son obligatorios', 'warning');
//                 return;
//             }

//             try {
//                 console.log('Enviando solicitud a /api/auth/login con:', { usuario, contrasena }); // Depuración añadida
//                 const response = await fetch('http://localhost:3000/api/auth/login', {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json' },
//                     body: JSON.stringify({ usuario, contrasena })
//                 });
//                 const data = await response.json();
//                 console.log('Respuesta del servidor:', data); // Depuración añadida

//                 if (response.ok) {
//                     if (data.message && data.message.includes('Login exitoso')) {
//                         localStorage.setItem('loggedInUser', JSON.stringify(data.user));
//                         const loginSection = document.getElementById('login-section');
//                         const clientOptionsSection = document.getElementById('client-options-section');
//                         const welcomeUser = document.getElementById('welcome-user');
//                         if (loginSection && clientOptionsSection && welcomeUser) {
//                             loginSection.style.display = 'none';
//                             clientOptionsSection.style.display = 'block';
//                             welcomeUser.textContent = data.user.username;
//                         } else {
//                             console.error('Elementos HTML no encontrados después del login');
//                         }
//                     } else {
//                         showAlert(data.error || 'Credenciales incorrectas', 'danger');
//                     }
//                 } else {
//                     showAlert(data.error || 'Error en el servidor', 'danger');
//                 }
//             } catch (error) {
//                 console.error('Error de conexión:', error);
//                 showAlert('No se pudo conectar al servidor', 'danger');
//             }
//         });
//     } else {
//         console.error('Formulario client-login-form no encontrado');
//     }

//     // Manejo del botón de logout
//     const logoutBtn = document.getElementById('logout-btn'); //Aquí se referencia el botón de logout
//     if (logoutBtn) {
//         logoutBtn.addEventListener('click', function() {
//             localStorage.removeItem('loggedInUser');        // Eliminar la sesión del almacenamiento local
//             const clientOptionsSection = document.getElementById('client-options-section'); //Referencia a la sección de opciones del cliente
//             const loginSection = document.getElementById('login-section');
//             if (clientOptionsSection && loginSection) {
//                 clientOptionsSection.style.display = 'none';
//                 loginSection.style.display = 'block';
//                 document.getElementById('client-login-form').reset();
//             } else {
//                 console.error('Elementos HTML no encontrados en logout');
//             }
//         });
//     } else {
//         console.error('Botón logout-btn no encontrado');
//     }

//     // Función auxiliar para mostrar alertas (puedes moverla a utils.js)
//     function showAlert(message, type) {
//         const existingAlert = document.querySelector('.alert-danger');
//         if (existingAlert) existingAlert.remove();
//         const alertDiv = document.createElement('div');
//         alertDiv.className = `alert alert-${type} alert-custom mt-3`;
//         alertDiv.innerHTML = `<i class="fas fa-exclamation-circle me-2"></i>${message}`;
//         document.querySelector('.login-card')?.appendChild(alertDiv);
//         if (type !== 'danger') {
//             setTimeout(() => alertDiv.remove(), 3000);
//         }
//     }
// });