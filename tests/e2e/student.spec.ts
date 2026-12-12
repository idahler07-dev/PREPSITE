import { expect, test } from "@playwright/test";
import { createHash, createHmac } from "node:crypto";
import { e2eEnv } from "../../playwright.config";
import { signIn, uniqueEmail } from "./helpers";

test("sign up → onboarding → drill → results → dashboard", async ({ page }) => {
  await signIn(page, uniqueEmail("student"));
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Target score").fill("1400");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await expect(page).toHaveURL(/\/sat\/practice$/);

  // The quick-start mixes live on the custom drill page.
  await page.goto("/sat/practice/custom");
  await page.getByRole("button", { name: "10 math questions" }).click();
  await expect(page).toHaveURL(/\/test\//);

  // Drills that check as you go use the lesson screen: Check, then Continue (Finish on the last one).
  for (let i = 0; i < 10; i++) {
    await expect(page.getByRole("progressbar", { name: `${i} of 10 done` })).toBeVisible();
    if (await page.getByRole("radio").count()) await page.getByRole("radio").first().check({ force: true });
    else await page.getByLabel("Your answer").fill("1");
    await page.getByRole("button", { name: "Check", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: /Nice one|Not quite/ })).toBeVisible();
    await page.getByRole("button", { name: i === 9 ? "Finish" : "Continue", exact: true }).click();
  }

  await expect(page).toHaveURL(/\/attempts\//);
  await expect(page.getByRole("heading", { name: "Drill results" })).toBeVisible();
  await expect(page.getByText(/^(sample|mk)-/i)).toHaveCount(0); // question codes only appear in the question bank

  // The SAT overview now lists today's steps, with the next skill to practise first.
  await page.goto("/sat");
  await expect(page.getByRole("heading", { name: "Today", exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Practice / }).filter({ visible: true }).first()).toBeVisible();
});

test("answers survive a reload in the middle of a drill", async ({ page }) => {
  await signIn(page, uniqueEmail("reload"), "link");
  await page.getByRole("button", { name: "Skip for now" }).click();
  await page.goto("/sat/practice/custom");
  await page.getByRole("button", { name: "10 reading & writing questions" }).click();
  await expect(page).toHaveURL(/\/test\//);
  await page.getByRole("radio", { name: "Choice C" }).check({ force: true });
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: /Nice one|Not quite/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio", { name: "Choice C" })).toBeChecked();
  await expect(page.getByRole("status").filter({ hasText: /Nice one|Not quite/ })).toBeVisible();
});

test("a wrong sign-in code is rejected", async ({ page }) => {
  const email = uniqueEmail("code");
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByText(`We sent a 6-digit code to ${email}.`)).toBeVisible();
  await page.getByLabel("Sign-in code").fill("000000");
  await expect(page.getByText("That code isn’t right")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
  // "Change email" goes back to the first step.
  await page.getByRole("button", { name: "Change email" }).click();
  await expect(page.getByLabel("Email address")).toBeVisible();
});

test("Telegram sign-in: coming back from Telegram's page signs the student in", async ({ page }) => {
  // What oauth.telegram.org sends back, signed with the bot token (it may add fields, e.g. allows_write_to_pm).
  const data: Record<string, string | number> = { id: Date.now(), first_name: "Aziz", username: "aziz_e2e", auth_date: Math.floor(Date.now() / 1000), allows_write_to_pm: "true" };
  const check = Object.keys(data)
    .sort()
    .map((k) => `${k}=${data[k]}`)
    .join("\n");
  const secret = createHash("sha256").update(e2eEnv.TELEGRAM_BOT_TOKEN).digest();
  const result = Buffer.from(JSON.stringify({ ...data, hash: createHmac("sha256", secret).update(check).digest("hex") })).toString("base64url");

  await page.goto(`/login#tgAuthResult=${result}`);
  await expect(page).toHaveURL(/\/onboarding$/);
});

test("public pages: disclaimer, and old locale links redirect to English pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("SAT® is a trademark registered by the College Board")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Language" })).toHaveCount(0);
  await page.goto("/ru/pricing");
  await expect(page).toHaveURL(/\/pricing$/);
  await page.goto("/uz");
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("practice page: one section at a time, a drill from a skill row", async ({ page }) => {
  await signIn(page, uniqueEmail("practice-rows"));
  await page.getByRole("button", { name: "Skip for now" }).click();
  await page.goto("/sat/practice");
  await expect(page.getByRole("heading", { name: "Information and Ideas" }).filter({ visible: true })).toBeVisible();
  await expect(page.getByText("0 of 11 skills mastered").filter({ visible: true })).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Section", exact: true });
  await expect(tabs.getByRole("link", { name: "Reading and Writing" })).toHaveAttribute("aria-current", "page");
  await expect(tabs.getByRole("link", { name: "Math", exact: true })).toHaveAttribute("href", "/sat/practice?section=MATH");
  await page.goto("/sat/practice?section=MATH");
  await expect(page.getByRole("heading", { name: "Algebra" }).filter({ visible: true })).toBeVisible();
  await page.getByRole("button", { name: "Practice Linear functions" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/test\//);
});
