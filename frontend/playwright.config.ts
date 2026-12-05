import { defineConfig, devices } from '@playwright/test'

// El recorrido de navegador: la app de verdad, con su backend y su base detrás.
// No arranca servidores: espera el frontend y la API ya levantados
// (`make start`). La dirección se cambia con E2E_BASE_URL sin tocar el test.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
