<template>
    <Navbar />
    <main>
        <router-view />
    </main>
</template>

<script setup>
import Navbar from './components/Navbar.vue';
</script>

<style>
/* Los estilos ya están en main.css */
</style>