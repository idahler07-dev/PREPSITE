import { expect, test } from "@playwright/test";
import { signIn, uniqueEmail } from "./helpers";

/** Admissions half, on the fictional sample colleges from the seed. */
test("find a college, add it, see its deadlines, start its essay", async ({ page }) => {
  await signIn(page, uniqueEmail("adm"));
  await page.getByRole("button", { name: "Skip for now" }).click();

  await page.goto("/colleges?q=Sample+Lakeshore");
  await page.getByRole("link", { name: "Sample Lakeshore College" }).click();
  await expect(page.getByRole("heading", { name: "Sample Lakeshore College" })).toBeVisible();
  await page.getByRole("button", { name: "Add to my list" }).click();
  await expect(page.getByRole("button", { name: "On my list" })).toBeVisible();

  await page.goto("/colleges/list");
  await expect(page.getByText("Sample Lakeshore College").first()).toBeVisible();

  await page.goto("/deadlines");
  // The add-a-deadline picker lists the college too, so look for its deadline row's link.
  await expect(page.getByRole("link", { name: "Sample Lakeshore College" }).first()).toBeVisible();

  await page.goto("/colleges/sample-lakeshore-college");
  await page.getByRole("button", { name: "Start this essay" }).click();
  await expect(page).toHaveURL(/\/essays\/[^/]+$/);
});

test("diagnostic page offers a start", async ({ page }) => {
  await signIn(page, uniqueEmail("diag"));
  await page.getByRole("button", { name: "Skip for now" }).click();
  await page.goto("/sat/diagnostic");
  await expect(page.getByRole("button", { name: "Start the diagnostic" })).toBeVisible();
});
