import type { Metadata } from "next";
import { FinishForm } from "@/components/admin/FinishForm";
import { PageHead } from "@/components/admin/PageHead";
import { saveFinish } from "../actions";

export const metadata: Metadata = { title: "Add a finish" };

export default function NewFinishPage() {
  return (
    <>
      <PageHead title="Add a finish" back={{ href: "/admin/finishes", label: "Finishes" }} />
      <FinishForm action={saveFinish.bind(null, null)} />
    </>
  );
}
