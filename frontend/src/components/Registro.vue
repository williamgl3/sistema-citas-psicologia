<template>
    <div class="registro-container">
        <div class="registro-card">
            <h2>📝 Registro de Usuario</h2>
            <form @submit.prevent="registrar" class="registro-form">
                <div class="form-group">
                    <label>Nombres:</label>
                    <input v-model="form.nombres" type="text" required>
                </div>
                
                <div class="form-group">
                    <label>Apellido Paterno:</label>
                    <input v-model="form.apellidoPaterno" type="text" required>
                </div>
                
                <div class="form-group">
                    <label>Apellido Materno:</label>
                    <input v-model="form.apellidoMaterno" type="text" required>
                </div>
                
                <div class="form-group">
                    <label>Edad:</label>
                    <input v-model="form.edad" type="number" min="1" max="100" required>
                </div>
                
                <div class="form-group">
                    <label>Teléfono:</label>
                    <input v-model="form.telefono" type="tel" required>
                </div>
                
                <div class="form-group">
                    <label>Email:</label>
                    <input v-model="form.email" type="email" required>
                </div>
                
                <div class="form-group">
                    <label>Contraseña:</label>
                    <input v-model="form.password" type="password" required>
                </div>
                
                <div class="form-group">
                    <label>Confirmar Contraseña:</label>
                    <input v-model="form.confirmPassword" type="password" required>
                </div>
                
                <div class="form-actions">
                    <button type="submit" :disabled="loading" class="btn-primary">
                        {{ loading ? 'Registrando...' : 'Registrarse' }}
                    </button>
                    <router-link to="/login" class="btn-secondary">
                        Ya tengo cuenta
                    </router-link>
                </div>
                
                <div v-if="error" class="error-message">
                    {{ error }}
                </div>
                
                <div v-if="success" class="success-message">
                    ¡Registro exitoso! Redirigiendo al login...
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const loading = ref(false);
const error = ref('');
const success = ref(false);

const form = reactive({
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    edad: '',
    telefono: '',
    email: '',
    password: '',
    confirmPassword: ''
});

const registrar = async () => {
    if (form.password !== form.confirmPassword) {
        error.value = 'Las contraseñas no coinciden';
        return;
    }
    
    loading.value = true;
    error.value = '';
    
    try {
        const response = await axios.post('/api/usuarios/registro', {
            nombres: form.nombres,
            apellidoPaterno: form.apellidoPaterno,
            apellidoMaterno: form.apellidoMaterno,
            edad: parseInt(form.edad),
            telefono: form.telefono,
            email: form.email,
            password: form.password
        });
        
        if (response.data.success) {
            success.value = true;
            setTimeout(() => {
                router.push('/login');
            }, 2000);
        }
    } catch (err) {
        error.value = err.response?.data?.error || 'Error al registrar usuario';
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.registro-container {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    padding: 2rem;
}

.registro-card {
    background: white;
    padding: 2rem;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    width: 100%;
    max-width: 500px;
}

.registro-card h2 {
    text-align: center;
    color: #333;
    margin-bottom: 2rem;
}

.registro-form {
    display: grid;
    gap: 1rem;
}

.form-group {
    display: flex;
    flex-direction: column;
}

.form-group label {
    margin-bottom: 0.5rem;
    color: #555;
    font-weight: 500;
}

.form-group input {
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 1rem;
    transition: border 0.3s;
}

.form-group input:focus {
    outline: none;
    border-color: #667eea;
}

.form-actions {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
}

.btn-primary {
    flex: 1;
    background: #667eea;
    color: white;
    border: none;
    padding: 0.75rem;
    border-radius: 5px;
    font-size: 1rem;
    cursor: pointer;
    transition: background 0.3s;
}

.btn-primary:hover:not(:disabled) {
    background: #5a67d8;
}

.btn-primary:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.btn-secondary {
    flex: 1;
    background: #e2e8f0;
    color: #4a5568;
    border: none;
    padding: 0.75rem;
    border-radius: 5px;
    font-size: 1rem;
    cursor: pointer;
    text-decoration: none;
    text-align: center;
    transition: background 0.3s;
}

.btn-secondary:hover {
    background: #cbd5e0;
}

.error-message {
    background: #fed7d7;
    color: #c53030;
    padding: 1rem;
    border-radius: 5px;
    margin-top: 1rem;
}

.success-message {
    background: #c6f6d5;
    color: #22543d;
    padding: 1rem;
    border-radius: 5px;
    margin-top: 1rem;
}
</style>