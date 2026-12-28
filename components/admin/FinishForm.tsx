import { AdminForm } from "@/components/admin/AdminForm";
import { TextField, TranslatedField } from "@/components/admin/fields";
import type { FormAction, Texts } from "@/lib/admin/forms";

export function FinishForm({
  action,
  finish,
}: {
  action: FormAction;
  finish?: { name: Texts; place: number };
}) {
  return (
    <AdminForm action={action} cancelHref="/admin/finishes">
      <TranslatedField name="name" label="Name" value={finish?.name} />
      <TextField
        name="place"
        label="Place in the list"
        hint="1 is first. Leave it empty for the end of the list."
        inputMode="numeric"
        value={finish && String(finish.place)}
      />
    </AdminForm>
  );
}
