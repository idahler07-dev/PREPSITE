import "server-only";
import { getTranslations } from "next-intl/server";
import type { DeadlineLabels } from "./deadlines";

/** Translated titles for computed deadline rows. */
export async function deadlineLabels(): Promise<DeadlineLabels> {
  const t = await getTranslations({ locale: "en", namespace: "adm" });
  return {
    satTest: t("deadlines.satTest"),
    satRegister: t("deadlines.satRegister"),
    aid: t("deadlines.aid"),
    round: (kind) => t(`rounds.${kind}` as "rounds.REGULAR"),
  };
}
