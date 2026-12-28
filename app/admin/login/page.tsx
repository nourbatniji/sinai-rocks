import { redirect } from "next/navigation";
import { AdminForm } from "@/components/admin/AdminForm";
import { TextField } from "@/components/admin/fields";
import { isAdmin } from "@/lib/admin/session";
import { logIn } from "./actions";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="admin-login">
      <div>
        <h1>Sinai Rock</h1>
        <AdminForm action={logIn} submitLabel="Log in">
          <TextField
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
          />
        </AdminForm>
      </div>
    </main>
  );
}
