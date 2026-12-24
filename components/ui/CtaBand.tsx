import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "./icons";
import { Reveal } from "./Reveal";

// The dark red call-to-action band that closes a page.
export function CtaBand({
  title,
  text,
  action,
  href,
}: {
  title: string;
  text?: string;
  action: string;
  href: string;
}) {
  return (
    <section className="cta">
      <Reveal className="wrap">
        <div>
          <h2 className="h2">{title}</h2>
          {text && <p>{text}</p>}
        </div>
        <Link className="btn btn-light" href={href}>
          {action} <ArrowIcon />
        </Link>
      </Reveal>
    </section>
  );
}
