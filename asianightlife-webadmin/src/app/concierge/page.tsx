import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { ConciergeSettingsForm } from "@/components/dashboard/concierge-settings-form";

export default function ConciergePage() {
  return (
    <DashboardLayout>
      <ConciergeSettingsForm />
    </DashboardLayout>
  );
}
