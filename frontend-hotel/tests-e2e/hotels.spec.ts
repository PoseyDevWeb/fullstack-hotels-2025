import { test, expect } from '@playwright/test'

// Helper to ensure API points to local backend
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

async function createHotelViaApi() {
  const payload = {
    name: 'E2E Test Hotel',
    address1: '1 Test Street',
    address2: null,
    zipcode: '75000',
    city: 'Paris',
    country: 'France',
    lat: 48.8566,
    lng: 2.3522,
    description: 'Created by playwright test',
    max_capacity: 4,
    price_per_night: 120,
  }

  const res = await fetch(`${API_URL}/hotels`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await res.json()
  return json.data?.id ?? json.id
}

async function deleteHotelViaApi(id: number) {
  await fetch(`${API_URL}/hotels/${id}`, { method: 'DELETE' })
}

test.describe('Hotels E2E', () => {
  test('test_list_hotels', async ({ page }) => {
    await page.goto('/hotels')
    await expect(page.getByRole('heading', { name: /Liste des hébergements/i })).toBeVisible()
    // Either table rows or empty state should be visible
    const table = page.locator('table')
    const empty = page.getByText('Aucun hébergement trouvé.')
    await Promise.race([
      table.waitFor({ state: 'visible' }),
      empty.waitFor({ state: 'visible' }),
    ])
  })

  test('test_create_hotel', async ({ page }) => {
    await page.goto('/hotels/new')

    await page.getByLabel(/Nom/i).fill('Playwright Palace')
    await page.getByLabel(/Adresse\s*1/i).fill('123 Rue de Test')
    await page.getByLabel(/Code postal/i).fill('75001')
    await page.getByLabel(/Ville/i).fill('Paris')
    await page.getByLabel(/Pays/i).fill('France')
    await page.getByLabel(/Latitude/i).fill('48.8566')
    await page.getByLabel(/Longitude/i).fill('2.3522')
    await page.getByLabel(/Capacité max/i).fill('3')
    await page.getByLabel(/Prix\s*\/\s*nuit/i).fill('99')

    await page.getByRole('button', { name: /Enregistrer|Créer/i }).click()

    // Après l’envoi, rester résilient : le toast peut disparaître à cause d’une redirection immédiate
    try {
      await page.getByRole('alert').getByText(/Hôtel (créé|modifié) avec succès/i).waitFor({
        state: 'visible',
        timeout: 10_000,
      })
    } catch {
      await page.waitForURL(/\/hotels(\/)?(\?.*)?$/, { timeout: 10_000 })
      await expect(page.getByRole('heading', { name: /Liste des hébergements/i })).toBeVisible()
    }
  })

  test('test_view_hotel_detail', async ({ page }) => {
    const id = await createHotelViaApi()
    await page.goto(`/hotels/${id}`)
    await expect(page.getByRole('heading', { name: /E2E Test Hotel/i })).toBeVisible()
    await deleteHotelViaApi(id)
  })

  test('test_delete_hotel', async ({ page }) => {
    const id = await createHotelViaApi()
    try {
      await page.goto(`/hotels/${id}`)

      // Ouvrir la boîte de dialogue de confirmation
      await page.getByRole('button', { name: /^Supprimer$/i }).click()

      // Confirmer dans le dialogue (Chakra AlertDialog -> role="alertdialog")
      const dialog = page.getByRole('alertdialog')
      await expect(dialog).toBeVisible({ timeout: 10_000 })
      await dialog.getByRole('button', { name: /^Supprimer$/i }).click()

      // Attendre soit le toast succès, soit la redirection vers la liste
      try {
        await page.getByRole('alert').getByText(/Supprimé/i).waitFor({ state: 'visible', timeout: 10_000 })
      } catch {
        await page.waitForURL(/\/hotels(\/)?(\?.*)?$/, { timeout: 10_000 })
        await expect(page.getByRole('heading', { name: /Liste des hébergements/i })).toBeVisible()
      }
    } finally {
      // Nettoyage de secours si besoin (si la suppression n'a pas eu lieu)
      await deleteHotelViaApi(id)
    }
  })
})


