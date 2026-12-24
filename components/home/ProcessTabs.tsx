"use client";

import Image from "next/image";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import type { ProcessStage } from "@/lib/process";
import { ProcessIcon } from "./ProcessIcons";

// The five stages as tabs. Click a stage (or hover it with a mouse) to see its picture and text.
export function ProcessTabs({
  stages,
  labels,
}: {
  stages: ProcessStage[];
  labels: { detail: string; service: string };
}) {
  const [active, setActive] = useState(0);
  const stage = stages[active];

  return (
    <>
      <Reveal className="process" role="tablist">
        {stages.map((item, index) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={index === active}
            className={index === active ? "pstep on" : "pstep"}
            onClick={() => setActive(index)}
            onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
          >
            <span className="num">0{index + 1}</span>
            <ProcessIcon name={item.key} />
            <h3 className="h3">{item.title}</h3>
          </button>
        ))}
      </Reveal>

      <Reveal className="pdetail" role="tabpanel">
        <div className="img">
          {stages.map((item, index) => (
            <Image
              key={item.key}
              src={item.image}
              alt=""
              fill
              sizes="(max-width: 820px) 100vw, 50vw"
              className={index === active ? "on" : undefined}
            />
          ))}
        </div>
        <div className="txt">
          <span className="eyebrow">
            <span className="n">
              0{active + 1} / 0{stages.length}
            </span>
          </span>
          <h3>{stage.title}</h3>
          <p>{stage.description}</p>
          <dl>
            <div>
              <dt>{labels.detail}</dt>
              <dd>{stage.detail}</dd>
            </div>
            <div>
              <dt>{labels.service}</dt>
              <dd>{stage.service}</dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </>
  );
}
