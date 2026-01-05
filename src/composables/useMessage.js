/**
 * 消息提示
 * @param {*} message 
 * @param {*} message 消息内容
 * @param {*} type 消息类型
 * @param {*} duration 显示持续时间
 * @returns 
 */
import DialogMessage from '@components/DialogMessage.vue'
// 创建挂载容器
const createContainer = () => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  return container
}

// 单例模式
let messageInstance = null
let container = null

// 初始化消息实例
const initInstance = () => {
  if (!messageInstance) {
    container = createContainer()
    // 创建VNode
    const app = createApp(DialogMessage).mount(container)
    // 获取组件实例
    messageInstance = app
  }
  return messageInstance
}

// 核心方法
const message = (options) => {
  const instance = initInstance()
  return instance.create(options)
}

// 快捷方法
message.info = (content, options = {}) => {
  return message({ ...options, type: 'info', content })
}

message.success = (content, options = {}) => {
  return message({ ...options, type: 'success', content })
}

message.error = (content, options = {}) => {
  return message({ ...options, type: 'error', content })
}

message.warning = (content, options = {}) => {
  return message({ ...options, type: 'warning', content })
}

// 关闭指定消息
message.close = (uuid) => {
  if (messageInstance) {
    messageInstance.exposed.close(uuid)
  }
}

// 关闭所有消息
message.destroy = () => {
  if (messageInstance) {
    messageInstance.exposed.destroy()
  }
  // 清理DOM
  if (container && container.parentNode) {
    container.parentNode.removeChild(container)
    container = null
    messageInstance = null
  }
}

export default message