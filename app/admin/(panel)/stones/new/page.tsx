import type { Metadata } from "next";
import { PageHead } from "@/components/admin/PageHead";
import { StoneForm } from "@/components/admin/StoneForm";
import { getFinishList } from "@/lib/admin/finishes";
import { saveStone } from "../actions";

export const metadata: Metadata = { title: "Add a stone" };

export default async function NewStonePage() {
  const finishes = await getFinishList();

  return (
    <>
      <PageHead title="Add a stone" back={{ href: "/admin/stones", label: "Stones" }} />
      <p className="admin-hint">
        You can add its photo right after saving. To keep it off the website until then, choose “Hidden”.
      </p>
      <StoneForm action={saveStone.bind(null, null)} finishes={finishes} />
    </>
  );
}
