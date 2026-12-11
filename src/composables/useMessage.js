/**
 * 消息提示
 * 支持函数式调用：useMessage('内容') 或 useMessage({ type, content, duration })
 */
import DialogMessage from '@components/DialogMessage.vue';

// 默认配置
let defaultOptions = {
    type: 'info',
    content: '',
    duration: 3000,
    target: 'body'
};

// 单例模式
let messageInstance = null;
let container = null;

// 创建挂载容器
const createContainer = () => {
    const element = document.createElement('div');
    document.body.appendChild(element);
    return element;
};

// 初始化消息组件实例
const initInstance = () => {
    if (!messageInstance) {
        container = createContainer();
        messageInstance = createApp(DialogMessage).mount(container);
    }
    return messageInstance;
};

// 核心方法：字符串或配置对象均可调用
const message = (options = {}) => {
    if (typeof window === 'undefined') {
        return '';
    }
    const config = typeof options === 'string' ? { content: options } : options;
    return initInstance().create({ ...defaultOptions, ...config });
};

// 快捷方法
['info', 'success', 'error', 'warning'].forEach(type => {
    message[type] = (content, options = {}) => message({ ...options, type, content });
});

// 关闭指定消息
message.close = (uuid) => {
    messageInstance?.close(uuid);
};

// 关闭所有消息并销毁实例
message.destroy = () => {
    messageInstance?.destroy();
    if (container?.parentNode) {
        container.parentNode.removeChild(container);
    }
    container = null;
    messageInstance = null;
};

// 配置全局默认值
message.config = (options = {}) => {
    defaultOptions = { ...defaultOptions, ...options };
    return defaultOptions;
};

export default message;
