import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { StoneForm } from "@/components/admin/StoneForm";
import { StonePhoto } from "@/components/admin/StonePhoto";
import { getFinishList } from "@/lib/admin/finishes";
import { toId } from "@/lib/admin/forms";
import { getStoneDetails } from "@/lib/admin/stones";
import { deleteStone, saveStone } from "../actions";

export const metadata: Metadata = { title: "Edit a stone" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function StonePage({ params, searchParams }: Props) {
  const id = toId((await params).id);
  const { done } = await searchParams;
  const [stone, finishes] = await Promise.all([id && getStoneDetails(id), getFinishList()]);
  if (!stone) notFound();

  const projects = stone.projects.length
    ? ` These projects stay, without a stone: ${stone.projects.join(", ")}.`
    : "";

  return (
    <>
      <PageHead
        title={stone.name.en ?? stone.slug}
        back={{ href: "/admin/stones", label: "Stones" }}
      >
        {stone.status === "PUBLISHED" && (
          <a className="admin-btn" href={`/en/stone/${stone.slug}`} target="_blank" rel="noreferrer">
            View on the website
          </a>
        )}
        <DeleteButton
          action={deleteStone.bind(null, stone.id)}
          title={`Delete ${stone.name.en}?`}
          text={`Its page disappears from the website.${projects} This cannot be undone. To take it off the website for now, choose “Hidden” instead.`}
        />
      </PageHead>
      <Notice done={done} />
      <StonePhoto stone={stone} />
      <StoneForm action={saveStone.bind(null, stone.id)} stone={stone} finishes={finishes} />
    </>
  );
}
