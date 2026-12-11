import './style.css';
import App from './App.vue';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';

// 配置参数
sessionStorage.setItem('youloge', JSON.stringify({
    APIURL: 'https://api.youloge.com',
    VIPURL: 'https://vip.youloge.com',
    APIKEY: '9999-9d20755cecabb3b8a4d48c3f6986e091',
    EXPIRE: '2025-06-01'
}));

const app = createApp(App), pinia = createPinia();
app.use(pinia);
app.use(router);
app.mount('#app');
