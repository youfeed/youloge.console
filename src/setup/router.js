/**
 * 路由配置
 *
 */
import { createRouter, createWebHistory } from 'vue-router'
import Layout from './Layout.vue'

// 自动导入 src/views 下的所有组件
const views = import.meta.glob('../views/*.vue', { eager: true })

// 将文件名转换为组件名 (Index.vue -> Index, NotFound.vue -> NotFound)
const components = {}
for (const path in views) {
  const name = path.match(/\/([^/]+)\.vue$/)[1]
  components[name] = views[path].default
}

const whitelist = ['login','404','deploy']

// 不使用布局的页面
const noLayoutPages = ['Login', 'NotFound']

const routes = [
    {
        path: '/',
        component: Layout,
        children: [
            {
                path: '',
                component: components.Index
            },
            {
                path:'/account',
                component:components.Account
            },
            {
                path: '/material',
                component: components.Material
            },
            {
                path: '/video',
                component: components.Video
            }
        ]

    },
    {
        path:'/deploy',
        name: 'deploy',
        component: components.Deploy,
        meta: { title: '开发配置' },
    },
    {
        path: '/login',
        name: 'login',
        component: components.Login,
        meta: { title: '登录' }
    },
    {
        path: '/:pathMatch(.*)',
        component: components.NotFound,
        meta: { title: '404' }
    }
]

const router = createRouter({
  history:createWebHistory(),
  strict:true,
  routes:routes,
  scrollBehavior:()=>({left:0,top:0})
})

export const setupRouter = (app) => {
  // 未登录 加载不同的路由
  router.beforeEach((to, from, next) => {
    console.log(to, from)
    whitelist.includes(to.name) || useAuth() ? next() : next({ name: 'login' });
    document.title = to.meta.title ? to.meta.title : 'Youloge.com';
    next();
  });
  app.use(router)
}

export default router


