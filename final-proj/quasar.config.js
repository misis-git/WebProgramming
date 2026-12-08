import { defineConfig } from '@quasar/app-vite'

export default defineConfig(() => {
  return {
    boot: ['pinia'],

    css: ['app.sass'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari14'],
        node: 'node22',
      },
      vueRouterMode: 'hash',
    },

    devServer: {
      open: false,
    },

    framework: {
      config: {
        notify: {
          position: 'top-right',
          timeout: 3000,
        },
      },
      plugins: ['Dialog', 'Notify', 'Dark'],
    },

    animations: [],
  }
})
