import { getTranslations } from "next-intl/server";
import { CtaBand } from "@/components/ui/CtaBand";

export async function HomeCta() {
  const t = await getTranslations("Home.cta");
  return <CtaBand title={t("title")} text={t("text")} action={t("action")} href="/contact?catalog=1" />;
}
