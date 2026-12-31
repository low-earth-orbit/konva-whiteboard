import { expect, Page, test } from "@playwright/test";

function getSavedObjects(page: Page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("canvasState") || "[]"),
  );
}

test("app loads and shows the canvas toolbar", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Whiteboard/);

  // Toolbar renders after client-side hydration
  const toolbar = page.getByRole("button", { name: "Draw" });
  await expect(toolbar).toBeVisible({ timeout: 10000 });

  // Canvas stage is present
  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible();
});

test("freehand inking stops when pointer leaves the viewport", async ({
  page,
}) => {
  await page.goto("/");

  const drawButton = page.getByRole("button", { name: "Draw" });
  await expect(drawButton).toBeVisible({ timeout: 10000 });
  await drawButton.click();

  const viewport = page.viewportSize()!;
  await page.mouse.move(500, 300);
  await page.mouse.down();
  await page.mouse.move(650, 300, { steps: 5 });
  await page.mouse.move(viewport.width + 50, 300, { steps: 5 });
  await page.mouse.up();

  await expect.poll(async () => (await getSavedObjects(page)).length).toBe(1);
  const [firstStroke] = await getSavedObjects(page);

  await page.mouse.move(550, 400, { steps: 5 });
  await page.mouse.down();
  await page.mouse.move(620, 400, { steps: 3 });
  await page.mouse.up();

  await expect.poll(async () => (await getSavedObjects(page)).length).toBe(2);
  const strokes = await getSavedObjects(page);
  expect(strokes[0]).toEqual(firstStroke);
});

test("freehand inking stops when pointer moves onto the side panel", async ({
  page,
}) => {
  await page.goto("/");

  const drawButton = page.getByRole("button", { name: "Draw" });
  await expect(drawButton).toBeVisible({ timeout: 10000 });
  await drawButton.click();

  await page.mouse.move(500, 300);
  await page.mouse.down();
  await page.mouse.move(400, 300, { steps: 5 });
  await page.mouse.move(100, 300, { steps: 5 });
  await page.mouse.up();

  await expect.poll(async () => (await getSavedObjects(page)).length).toBe(1);

  await page.mouse.move(550, 400, { steps: 5 });
  await page.mouse.down();
  await page.mouse.move(620, 400, { steps: 3 });
  await page.mouse.up();

  await expect.poll(async () => (await getSavedObjects(page)).length).toBe(2);
});
