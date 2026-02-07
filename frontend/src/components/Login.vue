<template>
    <div class="login-container">
        <div class="login-card">
            <h2>🔑 Iniciar Sesión</h2>
            <form @submit.prevent="login" class="login-form">
                <div class="form-group">
                    <label>Email:</label>
                    <input v-model="form.email" type="email" required>
                </div>
                
                <div class="form-group">
                    <label>Contraseña:</label>
                    <input v-model="form.password" type="password" required>
                </div>
                
                <div class="form-actions">
                    <button type="submit" :disabled="loading" class="btn-primary">
                        {{ loading ? 'Iniciando...' : 'Iniciar Sesión' }}
                    </button>
                    <router-link to="/registro" class="btn-secondary">
                        Crear cuenta
                    </router-link>
                </div>
                
                <div v-if="error" class="error-message">
                    {{ error }}
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import axios from 'axios';

const router = useRouter();
const authStore = useAuthStore();
const loading = ref(false);
const error = ref('');

const form = reactive({
    email: '',
    password: ''
});

const login = async () => {
    loading.value = true;
    error.value = '';
    
    try {
        const response = await axios.post('/api/usuarios/login', form);
        
        if (response.data.success) {
            authStore.setAuth(response.data);
            router.push('/');
        }
    } catch (err) {
        error.value = err.response?.data?.error || 'Error al iniciar sesión';
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.login-container {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 2rem;
}

.login-card {
    background: white;
    padding: 2.5rem;
    border-radius: 10px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
    width: 100%;
    max-width: 400px;
}

.login-card h2 {
    text-align: center;
    color: #333;
    margin-bottom: 2rem;
}

.login-form {
    display: grid;
    gap: 1.5rem;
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
    flex: 2;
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
</style>