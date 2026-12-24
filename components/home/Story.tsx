import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";

// Section 01 of the home page: the short company story.
export async function Story() {
  const t = await getTranslations("Home.story");

  return (
    <>
      <section className="sec">
        <Reveal className="wrap story">
          <span className="eyebrow">
            <span className="n">01.</span>
            {t("eyebrow")}
          </span>
          <div>
            <p className="lead">{t("lead")}</p>
            <Link className="link" href="/about">
              {t("link")} <ArrowIcon />
            </Link>
          </div>
          <Image
            src="/img/story-blocks.webp"
            alt=""
            width={404}
            height={222}
            sizes="(max-width: 1024px) 100vw, 416px"
          />
        </Reveal>
      </section>
      <div className="wrap">
        <div className="patline" />
      </div>
    </>
  );
}
