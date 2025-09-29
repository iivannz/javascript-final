// Variables globales
let reservas = [];

// Elementos del DOM
const reservaForm = document.getElementById('reservaForm');
const fechaInput = document.getElementById('fecha');
const horaInput = document.getElementById('hora');

// Configuración de Toastify
Toastify({
    text: "Sistema de reservas iniciado",
    duration: 2000,
    gravity: "top",
    position: "right",
    backgroundColor: "#B22222",
    className: "toastify-success"
}).showToast();

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    try {
        initializeReservas();
    } catch (error) {
        showErrorMessage('Error al inicializar el sistema de reservas. Por favor, recarga la página.');
    }
});

// Función principal de inicialización
function initializeReservas() {
    // Configurar fecha mínima (hoy)
    setMinDate();
    
    // Cargar reservas existentes
    loadReservasFromStorage();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Mostrar toast de bienvenida
    showWelcomeToast();
}

// Configurar fecha mínima
function setMinDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const minDate = `${year}-${month}-${day}`;
    
    fechaInput.min = minDate;
    fechaInput.value = minDate;
}

// Configurar event listeners
function setupEventListeners() {
    // Event listener para el formulario
    reservaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        procesarReserva();
    });
    
    // Event listeners para validación en tiempo real
    fechaInput.addEventListener('change', validateFecha);
    horaInput.addEventListener('change', validateHora);
    
    // Event listener para validar si es hoy
    fechaInput.addEventListener('change', function() {
        if (isToday()) {
            setMinTime();
        } else {
            resetMinTime();
        }
    });
}

// Validar fecha
function validateFecha() {
    const fecha = new Date(fechaInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (fecha < today) {
        showErrorToast('No se pueden hacer reservas para fechas pasadas');
        fechaInput.value = formatDate(today);
        return false;
    }
    
    return true;
}

// Validar hora
function validateHora() {
    const hora = horaInput.value;
    const [hours, minutes] = hora.split(':').map(Number);
    const horaMinima = 10;
    const horaMaxima = 23;
    
    if (hours < horaMinima || hours > horaMaxima) {
        showErrorToast('El horario de atención es de 10:00 a 23:00');
        horaInput.value = '10:00';
        return false;
    }
    
    // Si es hoy, validar que no sea una hora pasada
    if (isToday()) {
        const now = new Date();
        const selectedTime = new Date();
        selectedTime.setHours(hours, minutes, 0, 0);
        
        if (selectedTime <= now) {
            showErrorToast('No se pueden hacer reservas para horas pasadas');
            const nextHour = now.getHours() + 1;
            horaInput.value = `${String(nextHour).padStart(2, '0')}:00`;
            return false;
        }
    }
    
    return true;
}

// Verificar si la fecha seleccionada es hoy
function isToday() {
    const selectedDate = new Date(fechaInput.value);
    const today = new Date();
    
    return selectedDate.toDateString() === today.toDateString();
}

// Establecer hora mínima si es hoy
function setMinTime() {
    const now = new Date();
    const nextHour = now.getHours() + 1;
    const minTime = `${String(nextHour).padStart(2, '0')}:00`;
    
    horaInput.min = minTime;
    
    if (horaInput.value && horaInput.value < minTime) {
        horaInput.value = minTime;
    }
}

// Resetear hora mínima
function resetMinTime() {
    horaInput.min = '10:00';
}

// Procesar reserva
async function procesarReserva() {
    try {
        // Validar formulario
        if (!validateForm()) {
            return;
        }
        
        // Obtener datos del formulario
        const reservaData = getFormData();
        
        // Verificar disponibilidad
        if (!checkDisponibilidad(reservaData)) {
            return;
        }
        
        // Mostrar confirmación
        const confirmed = await showConfirmationModal(reservaData);
        
        if (confirmed) {
            // Guardar reserva
            saveReserva(reservaData);
            
            // Mostrar éxito
            showSuccessModal(reservaData);
            
            // Limpiar formulario
            resetForm();
        }
        
    } catch (error) {
        showErrorMessage('Error al procesar la reserva. Por favor, intenta nuevamente.');
    }
}

// Validar formulario completo
function validateForm() {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const fecha = fechaInput.value;
    const hora = horaInput.value;
    const personas = parseInt(document.getElementById('personas').value);
    
    // Validar nombre
    if (!nombre || nombre.length < 2) {
        showErrorToast('El nombre debe tener al menos 2 caracteres');
        return false;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        showErrorToast('Por favor, ingresa un email válido');
        return false;
    }
    
    // Validar fecha
    if (!fecha || !validateFecha()) {
        return false;
    }
    
    // Validar hora
    if (!hora || !validateHora()) {
        return false;
    }
    
    // Validar personas
    if (!personas || personas < 1 || personas > 6) {
        showErrorToast('La cantidad de personas debe ser entre 1 y 6');
        return false;
    }
    
    return true;
}

// Obtener datos del formulario
function getFormData() {
    return {
        id: generateReservaId(),
        nombre: document.getElementById('nombre').value.trim(),
        email: document.getElementById('email').value.trim(),
        fecha: fechaInput.value,
        hora: horaInput.value,
        personas: parseInt(document.getElementById('personas').value),
        mensaje: document.getElementById('mensaje').value.trim(),
        fechaCreacion: new Date().toISOString(),
        estado: 'confirmada'
    };
}

// Verificar disponibilidad
function checkDisponibilidad(reservaData) {
    const reservasExistentes = getReservasDelDia(reservaData.fecha);
    
    // Simular verificación de disponibilidad
    // En un sistema real, esto consultaría la base de datos
    if (reservasExistentes.length >= 20) {
        showErrorToast('No hay disponibilidad para esta fecha. Por favor, elige otra fecha.');
        return false;
    }
    
    return true;
}

// Obtener reservas del día
function getReservasDelDia(fecha) {
    return reservas.filter(reserva => reserva.fecha === fecha);
}

// Mostrar modal de confirmación
async function showConfirmationModal(reservaData) {
    const result = await Swal.fire({
        title: 'Confirmar Reserva',
        html: `
            <div class="text-start">
                <p><strong>Nombre:</strong> ${reservaData.nombre}</p>
                <p><strong>Email:</strong> ${reservaData.email}</p>
                <p><strong>Fecha:</strong> ${formatDateForDisplay(reservaData.fecha)}</p>
                <p><strong>Hora:</strong> ${reservaData.hora}</p>
                <p><strong>Personas:</strong> ${reservaData.personas}</p>
                ${reservaData.mensaje ? `<p><strong>Mensaje:</strong> ${reservaData.mensaje}</p>` : ''}
            </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Confirmar Reserva',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#B22222',
        cancelButtonColor: '#6c757d'
    });
    
    return result.isConfirmed;
}

// Guardar reserva
function saveReserva(reservaData) {
    reservas.push(reservaData);
    
    // Mantener solo las últimas 50 reservas
    if (reservas.length > 50) {
        reservas = reservas.slice(-50);
    }
    
    // Guardar en localStorage
    localStorage.setItem('reservasRestoIvan', JSON.stringify(reservas));
    
    // Mostrar toast de confirmación
    showSuccessToast('Reserva confirmada exitosamente');
}

// Mostrar modal de éxito
function showSuccessModal(reservaData) {
    Swal.fire({
        title: '¡Reserva Confirmada!',
        html: `
            <div class="text-center">
                <p>Su reserva ha sido confirmada exitosamente.</p>
                <p><strong>Código de reserva:</strong> ${reservaData.id}</p>
                <p>Recibirá un email de confirmación en <strong>${reservaData.email}</strong></p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#B22222'
    });
}

// Limpiar formulario
function resetForm() {
    reservaForm.reset();
    setMinDate();
    resetMinTime();
}

// Generar ID único para reserva
function generateReservaId() {
    return 'RES-' + Date.now().toString(36).toUpperCase();
}

// Cargar reservas desde localStorage
function loadReservasFromStorage() {
    try {
        const savedReservas = localStorage.getItem('reservasRestoIvan');
        if (savedReservas) {
            reservas = JSON.parse(savedReservas);
        }
    } catch (error) {
        reservas = [];
    }
}

// Mostrar toast de bienvenida
function showWelcomeToast() {
    Toastify({
        text: "¡Bienvenido! Complete el formulario para hacer su reserva",
        duration: 3000,
        gravity: "top",
        position: "right",
        backgroundColor: "#28a745",
        className: "toastify-info"
    }).showToast();
}

// Mostrar toast de error
function showErrorToast(message) {
    Toastify({
        text: message,
        duration: 4000,
        gravity: "top",
        position: "right",
        backgroundColor: "#dc3545",
        className: "toastify-error"
    }).showToast();
}

// Mostrar toast de éxito
function showSuccessToast(message) {
    Toastify({
        text: message,
        duration: 3000,
        gravity: "top",
        position: "right",
        backgroundColor: "#28a745",
        className: "toastify-success"
    }).showToast();
}

// Mostrar mensaje de error con SweetAlert
function showErrorMessage(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: '#B22222'
    });
}

// Formatear fecha para display
function formatDateForDisplay(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Formatear fecha para input
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
