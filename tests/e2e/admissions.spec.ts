import { expect, test } from "@playwright/test";
import { signIn, uniqueEmail } from "./helpers";

/** Admissions half, on the fictional sample colleges from the seed. */
test("find a college, add it, see its deadlines, start its essay", async ({ page }) => {
  // TEMP DEBUG: print what the browser does around the stuck "Add to my list".
  const t0 = Date.now();
  const log = (s: string) => console.log(`[dbg +${Date.now() - t0}ms] ${s}`);
  page.on("console", (m) => log(`console.${m.type()}: ${m.text().slice(0, 300)}`));
  page.on("pageerror", (e) => log(`pageerror: ${e.message.slice(0, 300)}`));
  page.on("request", (r) => r.resourceType() !== "image" && log(`req ${r.method()} ${r.url().replace(/^https?:\/\/[^/]+/, "")} ${r.headers()["next-action"] ? "action" : ""}${r.headers()["rsc"] ? " rsc" : ""}`));
  page.on("requestfinished", (r) => r.resourceType() !== "image" && log(`done ${r.url().replace(/^https?:\/\/[^/]+/, "")}`));
  page.on("requestfailed", (r) => log(`FAILED ${r.url()} ${r.failure()?.errorText}`));
  await signIn(page, uniqueEmail("adm"));
  await page.getByRole("button", { name: "Skip for now" }).click();

  await page.goto("/colleges?q=Sample+Lakeshore");
  await page.getByRole("link", { name: "Sample Lakeshore College" }).click();
  await expect(page.getByRole("heading", { name: "Sample Lakeshore College" })).toBeVisible();
  log("CLICK add");
  await page.getByRole("button", { name: "Add to my list" }).click();
  try {
    await expect(page.getByRole("button", { name: "On my list" })).toBeVisible();
  } finally {
    log(`main children: ${await page.locator("main").evaluate((m) => Array.from(m.children).map((c) => c.outerHTML.slice(0, 120)).join(" || "))}`);
  }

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
