import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// Helper to ensure API points to local backend
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const USE_MOCK = process.env.E2E_MOCK === "1";

async function createHotelViaApi() {
  const payload = {
    name: "E2E Test Hotel",
    address1: "1 Test Street",
    address2: null,
    zipcode: "75000",
    city: "Paris",
    country: "France",
    lat: 48.8566,
    lng: 2.3522,
    description: "Created by playwright test",
    max_capacity: 4,
    price_per_night: 120,
  };

  const res = await fetch(`${API_URL}/hotels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  return json.data?.id ?? json.id;
}

async function deleteHotelViaApi(id: number) {
  await fetch(`${API_URL}/hotels/${id}`, { method: "DELETE" });
}

test.describe("Hotels E2E", () => {
  // Capture propre des pages en cas d'échec
  test.afterEach(async ({ page }, testInfo) => {
    const failed = testInfo.status !== testInfo.expectedStatus;
    if (!failed) return;
    type TitlePathLike = {
      titlePath?: (() => string[]) | string[];
      title: string;
    };
    const maybe = (testInfo as unknown as TitlePathLike).titlePath;
    const titleParts: string[] = Array.isArray(maybe)
      ? maybe
      : typeof maybe === "function"
        ? maybe()
        : [testInfo.title];
    const parts = titleParts.slice(1); // [suite, test]
    const safe = parts.join(" - ").replace(/[^a-z0-9\-_. ]/gi, "_");
    const outDir = path.resolve(testInfo.project.outputDir, "screenshots");
    try {
      fs.mkdirSync(outDir, { recursive: true });
    } catch {}
    const dest = path.join(outDir, `${safe}.png`);
    await page.screenshot({ path: dest, fullPage: true });
    testInfo.attachments.push({
      name: "failure-screenshot",
      path: dest,
      contentType: "image/png",
    });
  });
  test.beforeEach(async ({ page }) => {
    if (!USE_MOCK) return;
    // Catch-all: bloque toute mutation non stubée
    await page.route(`${API_URL}/**`, async route => {
      const method = route.request().method();
      if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "{}",
        });
        return;
      }
      await route.fallback();
    });
  });
  test("test_list_hotels", async ({ page }) => {
    if (USE_MOCK) {
      await page.route(`${API_URL}/hotels**`, async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            data: [
              {
                id: 1,
                name: "Mock Hotel",
                city: "Paris",
                country: "France",
                price_per_night: 100,
                max_capacity: 2,
                description: "",
                pictures: [],
              },
            ],
            meta: { last_page: 1 },
          }),
        });
      });
    }
    await page.goto("/hotels");
    await expect(
      page.getByRole("heading", { name: /Liste des hébergements/i })
    ).toBeVisible();
    // Either table rows or empty state should be visible
    const table = page.locator("table");
    const empty = page.getByText("Aucun hébergement trouvé.");
    await Promise.race([
      table.waitFor({ state: "visible" }),
      empty.waitFor({ state: "visible" }),
    ]);
  });

  test("test_create_hotel", async ({ page }) => {
    if (USE_MOCK) {
      await page.route(`${API_URL}/hotels`, async route => {
        if (route.request().method() === "POST") {
          await route.fulfill({
            status: 201,
            contentType: "application/json",
            body: JSON.stringify({ data: { id: 999 } }),
          });
          return;
        }
        await route.fallback();
      });
      // Si la page recharge la liste après redirection
      await page.route(`${API_URL}/hotels**`, async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: [], meta: { last_page: 1 } }),
        });
      });
    }

    await page.goto("/hotels/new");

    await page.getByLabel(/Nom/i).fill("Playwright Palace");
    await page.getByLabel(/Adresse\s*1/i).fill("123 Rue de Test");
    await page.getByLabel(/Code postal/i).fill("75001");
    await page.getByLabel(/Ville/i).fill("Paris");
    await page.getByLabel(/Pays/i).fill("France");
    await page.getByLabel(/Latitude/i).fill("48.8566");
    await page.getByLabel(/Longitude/i).fill("2.3522");
    await page.getByLabel(/Capacité max/i).fill("3");
    await page.getByLabel(/Prix\s*\/\s*nuit/i).fill("99");

    await page.getByRole("button", { name: /Enregistrer|Créer/i }).click();

    // Après l’envoi, rester résilient : le toast peut disparaître à cause d’une redirection immédiate
    try {
      await page
        .getByRole("alert")
        .getByText(/Hôtel (créé|modifié) avec succès/i)
        .waitFor({
          state: "visible",
          timeout: 10_000,
        });
    } catch {
      await page.waitForURL(/\/hotels(\/)?(\?.*)?$/, { timeout: 10_000 });
      await expect(
        page.getByRole("heading", { name: /Liste des hébergements/i })
      ).toBeVisible();
    }
  });

  test("test_view_hotel_detail", async ({ page }) => {
    if (USE_MOCK) {
      const id = 123;
      await page.route(`${API_URL}/hotels/${id}`, async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            data: {
              id,
              name: "E2E Test Hotel",
              address1: "1 Test Street",
              address2: null,
              zipcode: "75000",
              city: "Paris",
              country: "France",
              lat: 48.8566,
              lng: 2.3522,
              description: "Created by playwright test",
              max_capacity: 4,
              price_per_night: 120,
              pictures: [],
            },
          }),
        });
      });
      await page.goto(`/hotels/${id}`);
      await expect(
        page.getByRole("heading", { name: /E2E Test Hotel/i })
      ).toBeVisible();
    } else {
      const id = await createHotelViaApi();
      await page.goto(`/hotels/${id}`);
      await expect(
        page.getByRole("heading", { name: /E2E Test Hotel/i })
      ).toBeVisible();
      await deleteHotelViaApi(id);
    }
  });

  test("test_delete_hotel", async ({ page }) => {
    if (USE_MOCK) {
      const id = 456;
      await page.route(`${API_URL}/hotels/${id}`, async route => {
        const method = route.request().method();
        if (method === "GET") {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              data: {
                id,
                name: "Mock To Delete",
                address1: "A",
                address2: null,
                zipcode: "00000",
                city: "X",
                country: "Y",
                max_capacity: 1,
                price_per_night: 10,
                pictures: [],
              },
            }),
          });
          return;
        }
        if (method === "DELETE") {
          await route.fulfill({ status: 204, body: "" });
          return;
        }
        await route.fallback();
      });
      await page.route(`${API_URL}/hotels**`, async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: [], meta: { last_page: 1 } }),
        });
      });

      await page.goto(`/hotels/${id}`);
      await page.getByRole("button", { name: /^Supprimer$/i }).click();
      const dialog = page.getByRole("alertdialog");
      await expect(dialog).toBeVisible({ timeout: 10_000 });
      await dialog.getByRole("button", { name: /^Supprimer$/i }).click();
      try {
        await page
          .getByRole("alert")
          .getByText(/Supprimé/i)
          .waitFor({ state: "visible", timeout: 10_000 });
      } catch {
        await page.waitForURL(/\/hotels(\/)?(\?.*)?$/, { timeout: 10_000 });
        await expect(
          page.getByRole("heading", { name: /Liste des hébergements/i })
        ).toBeVisible();
      }
    } else {
      const id = await createHotelViaApi();
      try {
        await page.goto(`/hotels/${id}`);
        await page.getByRole("button", { name: /^Supprimer$/i }).click();
        const dialog = page.getByRole("alertdialog");
        await expect(dialog).toBeVisible({ timeout: 10_000 });
        await dialog.getByRole("button", { name: /^Supprimer$/i }).click();
        try {
          await page
            .getByRole("alert")
            .getByText(/Supprimé/i)
            .waitFor({ state: "visible", timeout: 10_000 });
        } catch {
          await page.waitForURL(/\/hotels(\/)?(\?.*)?$/, { timeout: 10_000 });
          await expect(
            page.getByRole("heading", { name: /Liste des hébergements/i })
          ).toBeVisible();
        }
      } finally {
        await deleteHotelViaApi(id);
      }
    }
  });
});
