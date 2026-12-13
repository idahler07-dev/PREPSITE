import { expect, test } from "@playwright/test";
import { signIn, uniqueEmail } from "./helpers";

test("plan, review and notification settings", async ({ page }) => {
  await signIn(page, uniqueEmail("learner"));
  await page.getByRole("button", { name: "Skip for now" }).click();

  // SAT overview: today's steps.
  await page.goto("/sat?start=1");
  // While a route streams in, React keeps a hidden copy of the page for a moment.
  await expect(page.getByRole("heading", { name: "Today", exact: true }).filter({ visible: true })).toBeVisible();

  await page.goto("/sat/plan");
  await expect(page.getByRole("heading", { name: "Study plan" })).toBeVisible();

  await page.goto("/sat/review");
  await expect(page.getByRole("heading", { name: "Review", exact: true })).toBeVisible();

  await page.goto("/settings/preferences");
  const box = page.getByRole("switch", { name: "Study reminders — Email" });
  await expect(box).toBeChecked();
  await box.uncheck();
  await page.reload();
  await expect(page.getByRole("switch", { name: "Study reminders — Email" })).not.toBeChecked();
});

test("a student who already took a practice test enters the score with the rulers", async ({ page }) => {
  await signIn(page, uniqueEmail("score"));
  await page.getByRole("button", { name: "Skip for now" }).click();
  await page.goto("/sat");
  await page.getByRole("button", { name: "I have a score" }).click();

  const math = page.getByRole("slider", { name: "Math" });
  const rw = page.getByRole("slider", { name: "Reading and Writing" });
  await expect(math).toHaveAttribute("aria-valuenow", "600");
  await math.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await rw.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(math).toHaveAttribute("aria-valuenow", "630");
  await expect(rw).toHaveAttribute("aria-valuenow", "590");

  await page.getByRole("button", { name: "Save score" }).click();
  // The saved score becomes the estimate on the SAT overview (590 + 630).
  await expect(page.getByText("1220", { exact: true }).filter({ visible: true })).toBeVisible();
});
