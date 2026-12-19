import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A relative base lets the build work at any URL, including github.io/<repo>/.
export default defineConfig({ base: './', plugins: [react()] })
