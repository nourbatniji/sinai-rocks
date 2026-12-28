import { getContactInfo } from "@/lib/content";
import { db } from "@/lib/db";
import { isEmailReady, sendEmail } from "@/lib/email";
import { pickText } from "@/lib/translations";
import { requestEmail } from "./email";

// Emails a saved request to the team and notes in the database whether that worked.
// It never throws: the request itself is safe in the dashboard either way.
export async function notifyTeam(id: number): Promise<boolean> {
  if (!isEmailReady()) return false;

  let sent = false;
  try {
    const request = await db.request.findUniqueOrThrow({ where: { id } });
    const [finish, contact] = await Promise.all([
      request.finish
        ? db.finish.findUnique({ where: { slug: request.finish }, select: { name: true } })
        : null,
      getContactInfo("en"),
    ]);
    const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const email = requestEmail(
      {
        ...request,
        stones: (request.stones as { name: string }[]).map((stone) => stone.name),
        finish: finish && pickText(finish.name, "en"),
      },
      site && `https://${site}/admin/requests/${id}`,
    );
    // Without EMAIL_TO it goes to the contact email that the website shows.
    await sendEmail({ ...email, to: process.env.EMAIL_TO || contact.email, replyTo: request.email });
    sent = true;
  } catch (error) {
    console.error(`Email about request no. ${id} not sent:`, error);
  }

  await db.request
    .update({ where: { id }, data: { emailStatus: sent ? "SENT" : "FAILED" } })
    .catch(console.error);
  return sent;
}
