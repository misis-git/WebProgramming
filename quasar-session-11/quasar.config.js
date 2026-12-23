import { defineConfig } from '@quasar/app-vite'

export default defineConfig(() => {
  return {
    boot: [],

    css: ['app.sass'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari14'],
        node: 'node22',
      },
      publicPath: process.env.PUBLIC_PATH || './',
      vueRouterMode: 'hash',
      defineEnv: {
        API_URL: process.env.API_URL || 'http://localhost:3000',
      },
    },

    devServer: {
      open: true,
    },

    framework: {
      config: {},
      plugins: ['Notify', 'Dialog', 'Dark'],
    },

    animations: [],
  }
})
