import { getLocale, getTranslations } from "next-intl/server";
import { SectionHead } from "@/components/ui/SectionHead";
import { getProcessStages } from "@/lib/process";
import { ProcessTabs } from "./ProcessTabs";

// Section 03 of the home page. The header menu links here (#process).
export async function Process() {
  const locale = await getLocale();
  const [t, stages] = await Promise.all([
    getTranslations("Home.process"),
    getProcessStages(locale),
  ]);

  return (
    <section className="sec sand" id="process">
      <div className="wrap">
        <SectionHead number="03" title={t("title")} action={<span className="meta">{t("hint")}</span>} />
        <ProcessTabs stages={stages} labels={{ detail: t("detail"), service: t("service") }} />
      </div>
    </section>
  );
}
