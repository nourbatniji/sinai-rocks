import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { FinishForm } from "@/components/admin/FinishForm";
import { PageHead } from "@/components/admin/PageHead";
import { getFinish } from "@/lib/admin/finishes";
import { toId } from "@/lib/admin/forms";
import { deleteFinish, saveFinish } from "../actions";

export const metadata: Metadata = { title: "Edit a finish" };

type Props = { params: Promise<{ id: string }> };

export default async function FinishPage({ params }: Props) {
  const id = toId((await params).id);
  const finish = id && (await getFinish(id));
  if (!finish) notFound();

  return (
    <>
      <PageHead
        title={finish.name.en ?? finish.slug}
        back={{ href: "/admin/finishes", label: "Finishes" }}
      >
        <DeleteButton
          action={deleteFinish.bind(null, finish.id)}
          title={`Delete ${finish.name.en}?`}
          text={
            finish.stones > 0
              ? `It is removed from the ${finish.stones} stones that have it. The stones stay. This cannot be undone.`
              : "No stone uses it. This cannot be undone."
          }
        />
      </PageHead>
      <FinishForm action={saveFinish.bind(null, finish.id)} finish={finish} />
    </>
  );
}
