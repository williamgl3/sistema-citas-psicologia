<template>
    <div class="calendario-container">
        <div class="calendario-header">
            <h2>📅 Mi Calendario de Citas</h2>
            <div class="user-info">
                <span>Bienvenido, {{ userInfo.nombres }}</span>
            </div>
        </div>
        
        <div class="calendario-content">
            <!-- Mis Citas -->
            <div class="mis-citas">
                <h3>Mis Citas Agendadas</h3>
                <div v-if="misCitas.length === 0" class="no-citas">
                    No tienes citas agendadas
                </div>
                <div v-else class="citas-list">
                    <div v-for="cita in misCitas" :key="cita.id" class="cita-item">
                        <div class="cita-fecha">{{ formatFecha(cita.fecha) }}</div>
                        <div class="cita-hora">Hora: {{ cita.hora }}</div>
                        <div class="cita-notas" v-if="cita.notas">{{ cita.notas }}</div>
                        <button @click="cancelarCita(cita.id)" class="btn-cancelar">
                            ❌ Cancelar
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Agendar Cita -->
            <div class="agendar-cita">
                <h3>Agendar Nueva Cita</h3>
                <form @submit.prevent="agendarCita" class="agendar-form">
                    <div class="form-group">
                        <label>Fecha:</label>
                        <input v-model="nuevaCita.fecha" type="date" :min="minDate" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Hora:</label>
                        <select v-model="nuevaCita.hora" required :disabled="!horariosDisponibles.length">
                            <option value="">Seleccionar hora</option>
                            <option v-for="hora in horariosDisponibles" :key="hora" :value="hora">
                                {{ hora }}
                            </option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Notas (opcional):</label>
                        <textarea v-model="nuevaCita.notas" rows="3" placeholder="Motivo de la cita..."></textarea>
                    </div>
                    
                    <button type="submit" :disabled="agendando" class="btn-agendar">
                        {{ agendando ? 'Agendando...' : 'Agendar Cita' }}
                    </button>
                    
                    <div v-if="mensaje" :class="['mensaje', tipoMensaje]">
                        {{ mensaje }}
                    </div>
                </form>
            </div>
        </div>
        
        <!-- Calendario Mensual -->
        <div class="calendario-mensual">
            <h3>Calendario - {{ mesActual }}</h3>
            <div class="calendario-controls">
                <button @click="mesAnterior" class="btn-control">←</button>
                <span>{{ meses[mes] }} {{ año }}</span>
                <button @click="mesSiguiente" class="btn-control">→</button>
            </div>
            
            <div class="dias-semana">
                <div v-for="dia in ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']" :key="dia" class="dia-semana">
                    {{ dia }}
                </div>
            </div>
            
            <div class="dias-mes">
                <div v-for="(dia, index) in diasCalendario" :key="index" 
                     :class="['dia', {
                         'otro-mes': !dia.esMesActual,
                         'hoy': dia.esHoy,
                         'con-cita': dia.tieneCita
                     }]"
                     @click="seleccionarDia(dia)">
                    {{ dia.numero }}
                    <div v-if="dia.tieneCita" class="indicador-cita"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import axios from 'axios';

const authStore = useAuthStore();
const misCitas = ref([]);
const horariosDisponibles = ref([]);
const agendando = ref(false);
const mensaje = ref('');
const tipoMensaje = ref('');

const hoy = new Date();
const fecha = ref(hoy.getDate());
const mes = ref(hoy.getMonth());
const año = ref(hoy.getFullYear());

const userInfo = ref({
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: ''
});

const nuevaCita = reactive({
    fecha: '',
    hora: '',
    notas: ''
});

const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const minDate = computed(() => {
    const hoy = new Date();
    return hoy.toISOString().split('T')[0];
});

const mesActual = computed(() => {
    return `${meses[mes.value]} ${año.value}`;
});

const diasCalendario = computed(() => {
    const primerDia = new Date(año.value, mes.value, 1);
    const ultimoDia = new Date(año.value, mes.value + 1, 0);
    const primerDiaSemana = primerDia.getDay();
    const diasMes = ultimoDia.getDate();
    
    const dias = [];
    
    // Días del mes anterior
    for (let i = primerDiaSemana; i > 0; i--) {
        const fecha = new Date(año.value, mes.value, -i + 1);
        dias.push({
            numero: fecha.getDate(),
            fecha: fecha.toISOString().split('T')[0],
            esMesActual: false,
            esHoy: false,
            tieneCita: false
        });
    }
    
    // Días del mes actual
    const hoyStr = new Date().toISOString().split('T')[0];
    for (let i = 1; i <= diasMes; i++) {
        const fechaStr = new Date(año.value, mes.value, i).toISOString().split('T')[0];
        const tieneCita = misCitas.value.some(cita => cita.fecha === fechaStr);
        
        dias.push({
            numero: i,
            fecha: fechaStr,
            esMesActual: true,
            esHoy: fechaStr === hoyStr,
            tieneCita
        });
    }
    
    return dias;
});

onMounted(async () => {
    await cargarMisCitas();
    await cargarPerfil();
});

const cargarPerfil = async () => {
    try {
        const response = await axios.get('/api/usuarios/perfil');
        userInfo.value = response.data;
    } catch (error) {
        console.error('Error cargando perfil:', error);
    }
};

const cargarMisCitas = async () => {
    try {
        const response = await axios.get('/api/citas/mis-citas');
        misCitas.value = response.data;
    } catch (error) {
        console.error('Error cargando citas:', error);
    }
};

const cargarHorariosDisponibles = async (fecha) => {
    try {
        const response = await axios.get(`/api/citas/horarios/${fecha}`);
        horariosDisponibles.value = response.data;
    } catch (error) {
        console.error('Error cargando horarios:', error);
    }
};

const agendarCita = async () => {
    agendando.value = true;
    mensaje.value = '';
    
    try {
        const response = await axios.post('/api/citas', nuevaCita);
        
        if (response.data.success) {
            mostrarMensaje('✅ Cita agendada exitosamente', 'success');
            nuevaCita.fecha = '';
            nuevaCita.hora = '';
            nuevaCita.notas = '';
            await cargarMisCitas();
        }
    } catch (error) {
        mostrarMensaje(error.response?.data?.error || 'Error al agendar cita', 'error');
    } finally {
        agendando.value = false;
    }
};

const cancelarCita = async (id) => {
    if (!confirm('¿Estás seguro de que quieres cancelar esta cita?')) {
        return;
    }
    
    try {
        const response = await axios.delete(`/api/citas/${id}`);
        
        if (response.data.success) {
            mostrarMensaje('✅ Cita cancelada exitosamente', 'success');
            await cargarMisCitas();
        }
    } catch (error) {
        mostrarMensaje('Error al cancelar cita', 'error');
    }
};

const mesAnterior = () => {
    if (mes.value === 0) {
        mes.value = 11;
        año.value--;
    } else {
        mes.value--;
    }
};

const mesSiguiente = () => {
    if (mes.value === 11) {
        mes.value = 0;
        año.value++;
    } else {
        mes.value++;
    }
};

const seleccionarDia = (dia) => {
    if (dia.esMesActual) {
        nuevaCita.fecha = dia.fecha;
        cargarHorariosDisponibles(dia.fecha);
    }
};

const formatFecha = (fechaStr) => {
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const mostrarMensaje = (texto, tipo) => {
    mensaje.value = texto;
    tipoMensaje.value = tipo;
    
    setTimeout(() => {
        mensaje.value = '';
    }, 3000);
};
</script>

<style scoped>
.calendario-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
}

.calendario-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #e2e8f0;
}

.calendario-header h2 {
    color: #333;
    margin: 0;
}

.user-info {
    background: #667eea;
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-weight: 500;
}

.calendario-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-bottom: 3rem;
}

.mis-citas, .agendar-cita {
    background: white;
    padding: 1.5rem;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.mis-citas h3, .agendar-cita h3 {
    color: #4a5568;
    margin-top: 0;
    margin-bottom: 1.5rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #e2e8f0;
}

.no-citas {
    text-align: center;
    color: #a0aec0;
    padding: 2rem;
    background: #f7fafc;
    border-radius: 5px;
}

.citas-list {
    display: grid;
    gap: 1rem;
}

.cita-item {
    background: #f8f9fa;
    padding: 1rem;
    border-radius: 5px;
    border-left: 4px solid #667eea;
}

.cita-fecha {
    font-weight: bold;
    color: #4a5568;
}

.cita-hora {
    color: #718096;
    margin: 0.5rem 0;
}

.cita-notas {
    color: #4a5568;
    font-style: italic;
    margin-top: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid #e2e8f0;
}

.btn-cancelar {
    background: #e53e3e;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 5px;
    cursor: pointer;
    margin-top: 0.5rem;
    transition: background 0.3s;
}

.btn-cancelar:hover {
    background: #c53030;
}

.agendar-form {
    display: grid;
    gap: 1rem;
}

.form-group {
    display: flex;
    flex-direction: column;
}

.form-group label {
    margin-bottom: 0.5rem;
    color: #4a5568;
    font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
    padding: 0.75rem;
    border: 1px solid #e2e8f0;
    border-radius: 5px;
    font-size: 1rem;
    transition: border 0.3s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
    outline: none;
    border-color: #667eea;
}

.btn-agendar {
    background: #48bb78;
    color: white;
    border: none;
    padding: 0.75rem;
    border-radius: 5px;
    font-size: 1rem;
    cursor: pointer;
    transition: background 0.3s;
}

.btn-agendar:hover:not(:disabled) {
    background: #38a169;
}

.btn-agendar:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.mensaje {
    padding: 1rem;
    border-radius: 5px;
    text-align: center;
    font-weight: 500;
}

.mensaje.success {
    background: #c6f6d5;
    color: #22543d;
}

.mensaje.error {
    background: #fed7d7;
    color: #c53030;
}

.calendario-mensual {
    background: white;
    padding: 1.5rem;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.calendario-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 1.5rem 0;
    padding: 0.5rem;
    background: #f7fafc;
    border-radius: 5px;
}

.calendario-controls span {
    font-weight: bold;
    color: #4a5568;
}

.btn-control {
    background: #667eea;
    color: white;
    border: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.3s;
}

.btn-control:hover {
    background: #5a67d8;
}

.dias-semana {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    margin-bottom: 0.5rem;
    text-align: center;
    font-weight: bold;
    color: #4a5568;
}

.dia-semana {
    padding: 0.5rem;
}

.dias-mes {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 0.5rem;
}

.dia {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 5px;
    cursor: pointer;
    position: relative;
    transition: all 0.3s;
    background: #f8f9fa;
}

.dia:hover {
    background: #e2e8f0;
}

.dia.otro-mes {
    color: #a0aec0;
    background: #f0f4f8;
}

.dia.hoy {
    background: #bee3f8;
    color: #2c5282;
    font-weight: bold;
}

.dia.con-cita {
    background: #c6f6d5;
}

.indicador-cita {
    position: absolute;
    bottom: 5px;
    width: 6px;
    height: 6px;
    background: #48bb78;
    border-radius: 50%;
}
</style>