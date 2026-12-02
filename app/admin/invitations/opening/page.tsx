import { AdminWorkspace } from "@/components/AdminWorkspace";
import { dohaOpening, httpsLink, isOpeningTime } from "@/lib/opening-settings";
import { requireAdmin } from "@/lib/supabase/admin";
import { signOut } from "../../actions";
import { InvitationEditor } from "./InvitationEditor";

export const metadata = { title: "دعوات الافتتاح" };

export default async function OpeningInvitations() {
  const { user, supabase } = await requireAdmin();
  const { data } = await supabase.from("project_content").select("value").eq("key", "site_profile").maybeSingle();
  const time = data?.value?.opening_time;
  return (
    <AdminWorkspace section="openingInvitations" email={user.email} signOut={signOut}>
      <InvitationEditor initialTime={isOpeningTime(time) ? time : dohaOpening.startsAt} initialLocation={httpsLink(data?.value?.opening_location_url) ?? ""} />
    </AdminWorkspace>
  );
}
