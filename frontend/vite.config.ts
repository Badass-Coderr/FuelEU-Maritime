import { defineConfig } from 'vite'

// Use an async config so we can dynamically import ESM-only plugins
export default async () => {
  const reactPlugin = (await import('@vitejs/plugin-react')).default
  return defineConfig({
    plugins: [reactPlugin()],
    server: {
      port: 5173,
    },
  })
}
