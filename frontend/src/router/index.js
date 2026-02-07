import { createRouter, createWebHistory } from 'vue-router';

// Importa los componentes directamente (no dinámico por ahora)
import Login from '@/components/Login.vue';
import Registro from '@/components/Registro.vue';
import Calendario from '@/components/Calendario.vue';

const routes = [
    {
        path: '/',
        name: 'home',
        component: Calendario,
        meta: { requiresAuth: true }
    },
    {
        path: '/login',
        name: 'login',
        component: Login
    },
    {
        path: '/registro',
        name: 'registro',
        component: Registro
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

export default router;