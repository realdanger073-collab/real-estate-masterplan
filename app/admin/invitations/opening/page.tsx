import { AdminWorkspace } from "@/components/AdminWorkspace";
import { requireAdmin } from "@/lib/supabase/admin";
import { signOut } from "../../actions";
import { InvitationEditor } from "./InvitationEditor";

export const metadata = { title: "دعوات الافتتاح" };

export default async function OpeningInvitations() {
  const { user } = await requireAdmin();
  return (
    <AdminWorkspace section="openingInvitations" email={user.email} signOut={signOut}>
      <InvitationEditor />
    </AdminWorkspace>
  );
}
