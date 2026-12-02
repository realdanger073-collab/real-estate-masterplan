import { AdminAuthCard } from "@/components/AdminAuthCard";
import { AcceptInvitationForm } from "./AcceptInvitationForm";

export const metadata = { referrer: "no-referrer" as const };

export default function AcceptInvitation() {
  return (
    <AdminAuthCard title="قبول دعوة المبيعات">
      <AcceptInvitationForm />
    </AdminAuthCard>
  );
}
