import { redirect } from "next/navigation";

export default function SalesUsersRedirect() {
  redirect("/admin/invitations");
}
