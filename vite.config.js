import { resolve } from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import Package from './package.json' with { type: 'json' }

// https://vite.dev/config/
export default defineConfig({
    plugins: [vue(), tailwindcss(),
    Components({
        dirs: ['src/components', 'src/views'],
        directives: true,
        dts: 'src/auto-components.d.ts',
    }),
    AutoImport({
        imports: ['vue', 'pinia', 'vue-router', {
            'youloge.plus': [['default', 'YouPlus']]
        }],
        dirs: ['src/composables', 'src/directives', 'src/stores'],
        vueTemplate: true,
        dts: 'src/auto-imports.d.ts',
    })
    ],
    resolve: {
        alias: {
            '@src': resolve(import.meta.dirname, './src/'),
            '@peges': resolve(import.meta.dirname, './src/peges'),
            '@views': resolve(import.meta.dirname, './src/views'),
            '@stores': resolve(import.meta.dirname, './src/stores'),
            '@directives': resolve(import.meta.dirname, './src/directives'),
            '@components': resolve(import.meta.dirname, './src/components'),
            '@composables': resolve(import.meta.dirname, './src/composables'),
        }
    },
    define:{
        __VERSION__: `"${Package.version}"`,
        __UPDATED__: `"${Math.floor(Date.now() / 1000).toString(16).toLocaleUpperCase()}"`,
    }
})
