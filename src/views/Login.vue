<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-700">
    <div class="w-[400px] p-10 bg-white rounded-lg shadow-2xl">
      <h1 class="text-center mb-8 text-2xl font-semibold text-gray-800">登录</h1>
      <form class="flex flex-col gap-5" @submit.prevent="handleLogin">
        <div class="flex flex-col gap-2">
          <label class="text-sm text-gray-600">用户名</label>
          <input
            v-model="formData.username"
            type="text"
            placeholder="请输入用户名"
            class="px-3 py-3 border border-gray-300 rounded focus:outline-none focus:border-purple-500 transition-colors text-sm"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-sm text-gray-600">密码</label>
          <input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            class="px-3 py-3 border border-gray-300 rounded focus:outline-none focus:border-purple-500 transition-colors text-sm"
          />
        </div>
        <button
          type="submit"
          class="px-4 py-3.5 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors text-base mt-2"
        >
          登录
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>

const router = useRouter()

const formDataState = reactive({
  username: '',
  password: ''
}), { formData } = toRefs({ formData: formDataState })

const handleLogin = () => {
  apiFetch('login/code').then(res=>{
    console.log(res)
  })
}
</script>

