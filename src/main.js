import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { setupRouter } from '@setup/router'
import { setupStore } from '@setup/store'
// 配置参数
sessionStorage.setItem('youloge',JSON.stringify({
    APIURL: 'https://api.youloge.com',
    VIPURL: 'https://vip.youloge.com',
    APIKEY: 'CbUM868crmEKlUEdeLZE79DjnguY1oisgBR4yN64QlSfGFHTFySrMQxICdQYATdYQz59Z4R2AakSu6az8RQp76YFfByrKQJKvVV-cpl2bSa78cplosZuaeoNPl_tA02XLlU1qNICbLaAvAdjnTgbzO0K39vb5wTav5uOij9BMz0',
    EXPIRE:'2025-06-01'
}));
const app = createApp(App);
setupStore(app);
setupRouter(app);
// app.use(router);
app.mount('#app')
