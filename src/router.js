import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from './layouts/AppLayout.vue'
import Login from './pages/Login.vue'
import Dashboard from './pages/Dashboard.vue'
import Reports from './pages/Reports.vue'
import Networks from './pages/Networks.vue'
import LipaNamba from './pages/LipaNamba.vue'
import Miamala from './pages/Miamala.vue'
import Register from './pages/Register.vue'
import Employees from './pages/Employees.vue'
const routes = [
    // Nje ya layout (hakuna sidebar)
    { path: '/login', component: Login },
    { path: '/register', component: Register },

    // Kurasa za ndani (zina sidebar)
    {
        path: '/',
        component: AppLayout,
        children: [
            { path: '', redirect: '/dashboard' },
            { path: 'dashboard', component: Dashboard },
            { path: 'miamala', component: Miamala },
            { path: 'reports', component: Reports },
            { path: 'networks', component: Networks },
            { path: 'lipa-namba', component: LipaNamba },
            { path: 'employees', component: Employees },
        ],
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

// Mlinzi: hakikisha mtumiaji ame-login
router.beforeEach((to) => {
    const token = localStorage.getItem('token')
    if (to.path !== '/login' && to.path !== '/register' && !token) {
        return '/login'
    }
    if ((to.path === '/login' || to.path === '/register') && token) {
        return '/dashboard'
    }
})

export default router