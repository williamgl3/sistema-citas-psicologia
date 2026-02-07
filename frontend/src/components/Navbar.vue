<template>
    <nav class="navbar">
        <div class="navbar-brand">
            <h1>📅 Sistema de Citas</h1>
        </div>
        <div class="navbar-menu">
            <router-link to="/" class="nav-link" v-if="authStore.isAuthenticated">
                Mi Calendario
            </router-link>
            <router-link to="/login" class="nav-link" v-if="!authStore.isAuthenticated">
                Iniciar Sesión
            </router-link>
            <router-link to="/registro" class="nav-link" v-if="!authStore.isAuthenticated">
                Registrarse
            </router-link>
            <button v-if="authStore.isAuthenticated" @click="logout" class="btn-logout">
                Cerrar Sesión
            </button>
        </div>
    </nav>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const logout = () => {
    authStore.clearAuth();
    router.push('/login');
};
</script>

<style scoped>
.navbar {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 1rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: white;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.navbar-brand h1 {
    margin: 0;
    font-size: 1.5rem;
}

.navbar-menu {
    display: flex;
    gap: 1.5rem;
    align-items: center;
}

.nav-link {
    color: white;
    text-decoration: none;
    padding: 0.5rem 1rem;
    border-radius: 5px;
    transition: background 0.3s;
}

.nav-link:hover {
    background: rgba(255,255,255,0.1);
}

.nav-link.router-link-active {
    background: rgba(255,255,255,0.2);
}

.btn-logout {
    background: #e53e3e;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 5px;
    cursor: pointer;
    transition: background 0.3s;
}

.btn-logout:hover {
    background: #c53030;
}
</style>