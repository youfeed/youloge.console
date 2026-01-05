/**
 * Store Pina 配置
 */
import { createPinia } from 'pinia'

export const setupStore = (app)=>{

    const pinia = createPinia();
    app.use(pinia)
}
export default setupStore