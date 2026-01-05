import { resolve } from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(),tailwindcss(),
    Components({
      dirs:['src/components','src/views'],
      directives:true,
      dts:'src/auto-components.d.ts',
    }),
    AutoImport({
      imports:['vue','pinia','vue-router',{
        'youloge.plus':[['default','YouPlus']]
      }],
      dirs:['src/composables','src/directives','src/stores'],
      vueTemplate:true,
      dts:'src/auto-imports.d.ts',
    })
  ],
    resolve:{
    alias:{
      '@src':resolve(__dirname, './src/'),
      '@setup':resolve(__dirname, './src/setup'),
      '@views':resolve(__dirname, './src/views'),
      '@stores':resolve(__dirname, './src/stores'),
      '@directives':resolve(__dirname, './src/directives'),
      '@components':resolve(__dirname, './src/components'),
      '@composables':resolve(__dirname, './src/composables'),
    }
  },
})
