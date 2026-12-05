import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

// El único recorrido de extremo a extremo: lo que solo se ve cuando las piezas
// se pasan algo entre ellas (registro → sesión → pantalla de tareas → API →
// listado). Los estados de cada pieza se comprueban en sus historias.
test('una persona sin cuenta se registra, crea una tarea y la ve en el listado', async ({
  page,
}) => {
  // Correo y título nuevos en cada pase: el registro no admite un correo
  // repetido, y el listado es de todo el equipo.
  const id = randomUUID()
  const email = `e2e-${id}@example.com`
  const titulo = `Revisar el informe ${id}`

  await page.goto('/register')
  await page.getByLabel('Nombre completo').fill('Ada Lovelace')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill('secreto123')
  await page.getByLabel('Repite la contraseña').fill('secreto123')
  await page.getByRole('button', { name: 'Crear cuenta' }).click()

  await expect(
    page.getByRole('heading', { name: 'Tareas del equipo' }),
  ).toBeVisible()

  await page.getByLabel('Título de la tarea').fill(titulo)
  await page.getByRole('button', { name: 'Crear tarea' }).click()

  await expect(
    page.getByRole('listitem').filter({ hasText: titulo }),
  ).toBeVisible()
})
