/**
 * 路由配置
 * pages 目录为开放页面，views 目录为登录后访问的页面
 * 登录态布局（侧边栏 / 标题栏）由 App.vue 统一承载
 */
import { createRouter, createWebHistory } from 'vue-router'

// 视图懒加载：pages 公共页面 + views 登录后页面统一收集
const pages = import.meta.glob('../pages/*.vue')
const views = import.meta.glob('../views/*.vue')
const page = (name) => pages[`../pages/${name}.vue`]
const view = (name) => views[`../views/${name}.vue`]

// 首页内容：未登录展示公共 Index，已登录展示控制台内容
const IndexHome = defineComponent({
    setup() {
        const profile = storeProfile();
        const isLogin = computed(() => Boolean(profile.uuid));
        const Index = defineAsyncComponent(page('Index'));
        const ConsoleIndex = defineAsyncComponent(view('Index'));
        return () => h(isLogin.value ? ConsoleIndex : Index);
    },
})

const routes = [
    { path: '/', name: 'index', component: IndexHome },
    { path: '/login', name: 'login', component: page('Login'), meta: { title: '登录' } },
    { path: '/deploy', name: 'deploy', component: page('Deploy'), meta: { title: '开发配置' } },
    { path: '/account', name: 'account', component: view('Account'), meta: { requiresAuth: true, title: '账户管理' } },
    { path: '/material', name: 'material', component: view('Material'), meta: { requiresAuth: true, title: '素材管理' } },
    { path: '/video', name: 'video', component: view('Video'), meta: { requiresAuth: true, title: '视频管理' } },
    { path: '/notes', name: 'notes', component: view('Notes'), meta: { requiresAuth: true, title: '笔记管理' } },
    { path: '/article', name: 'article', component: view('Article'), meta: { requiresAuth: true, title: '文章管理' } },
    { path: '/drive', name: 'drive', component: view('Drive'), meta: { requiresAuth: true, title: '云盘管理' } },
    { path: '/keywords', name: 'keywords', component: view('Keywords'), meta: { requiresAuth: true, title: '标签管理' } },
    { path: '/:subject/logger', name: 'logger', component: view('Logger'), meta: { requiresAuth: true, title: '操作日志' } },
    { path: '/:pathMatch(.*)', name: 'notfound', component: page('NotFound'), meta: { title: '404' } },
]

const router = createRouter({
    history: createWebHistory(),
    strict: true,
    routes: routes,
    scrollBehavior: () => ({ left: 0, top: 0 }),
})

// 进度条 + 页面标题 + 登录鉴权
router.beforeEach((to, from, next) => {
    useProgress.start();
    document.title = to.meta.title ? `${to.meta.title} - Youloge` : 'Youloge.com';
    if (to.matched.some(record => record.meta.requiresAuth) && !useAuth()) {
        next({ name: 'login', query: { redirect: to.fullPath } });
        return;
    }
    next();
});
router.afterEach(() => useProgress.done());
router.onError((err) => {
    console.error('路由加载异常：', err);
    useProgress.error();
});

export default router
