import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

// The heading row of a home page section: number, title and an optional link on the other side.
export function SectionHead({
  number,
  title,
  action,
}: {
  number: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <Reveal className="sec-head">
      <div className="t">
        <span className="n">{number}.</span>
        <h2 className="h2">{title}</h2>
      </div>
      {action}
    </Reveal>
  );
}
