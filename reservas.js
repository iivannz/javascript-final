
let reservas = [];

const reservaForm = document.getElementById('reservaForm');
const fechaInput = document.getElementById('fecha');
const horaInput = document.getElementById('hora');


Toastify({
    text: "Sistema de reservas iniciado",
    duration: 2000,
    gravity: "top",
    position: "right",
    backgroundColor: "#B22222",
    className: "toastify-success"
}).showToast();


document.addEventListener('DOMContentLoaded', function() {
    try {
        initializeReservas();
    } catch (error) {
        showErrorMessage('Error al inicializar el sistema de reservas. Por favor, recarga la página.');
    }
});


function initializeReservas() {

    setMinDate();
    

    loadReservasFromStorage();
    

    setupEventListeners();
    

    showWelcomeToast();
}


function setMinDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const minDate = `${year}-${month}-${day}`;
    
    fechaInput.min = minDate;
    fechaInput.value = minDate;
}


function setupEventListeners() {
    reservaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        procesarReserva();
    });
    fechaInput.addEventListener('change', validateFecha);
    horaInput.addEventListener('change', validateHora);
    fechaInput.addEventListener('change', function() {
        if (isToday()) {
            setMinTime();
        } else {
            resetMinTime();
        }
    });
}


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


function resetMinTime() {
    horaInput.min = '10:00';
}


async function procesarReserva() {
    try {
        if (!validateForm()) {
            return;
        }
        
        const reservaData = getFormData();
        
        if (!checkDisponibilidad(reservaData)) {
            return;
        }

        const confirmed = await showConfirmationModal(reservaData);
        
        if (confirmed) {
            saveReserva(reservaData);
            
            showSuccessModal(reservaData);
            
            resetForm();
        }
        
    } catch (error) {
        showErrorMessage('Error al procesar la reserva. Por favor, intenta nuevamente.');
    }
}


function validateForm() {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const fecha = fechaInput.value;
    const hora = horaInput.value;
    const personas = parseInt(document.getElementById('personas').value);
    
    if (!nombre || nombre.length < 2) {
        showErrorToast('El nombre debe tener al menos 2 caracteres');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        showErrorToast('Por favor, ingresa un email válido');
        return false;
    }
    
    if (!fecha || !validateFecha()) {
        return false;
    }
    
    if (!hora || !validateHora()) {
        return false;
    }
    
    if (!personas || personas < 1 || personas > 6) {
        showErrorToast('La cantidad de personas debe ser entre 1 y 6');
        return false;
    }
    
    return true;
}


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

function checkDisponibilidad(reservaData) {
    const reservasExistentes = getReservasDelDia(reservaData.fecha);
    
    if (reservasExistentes.length >= 20) {
        showErrorToast('No hay disponibilidad para esta fecha. Por favor, elige otra fecha.');
        return false;
    }
    
    return true;
}

function getReservasDelDia(fecha) {
    return reservas.filter(reserva => reserva.fecha === fecha);
}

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


function saveReserva(reservaData) {
    reservas.push(reservaData);
    
    if (reservas.length > 50) {
        reservas = reservas.slice(-50);
    }
    
    localStorage.setItem('reservasRestoIvan', JSON.stringify(reservas));
    
    showSuccessToast('Reserva confirmada exitosamente');
}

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

function resetForm() {
    reservaForm.reset();
    setMinDate();
    resetMinTime();
}

function generateReservaId() {
    return 'RES-' + Date.now().toString(36).toUpperCase();
}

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


function showErrorMessage(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: '#B22222'
    });
}

function formatDateForDisplay(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
