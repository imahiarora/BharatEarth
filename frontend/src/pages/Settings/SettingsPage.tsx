import { Settings2 } from "lucide-react";
import { PageContainer } from "@/layout/PageContainer";
import { EmptyState } from "@/components/ui";

export function SettingsPage() {
  return (
    <PageContainer
      eyebrow="Configuration"
      title="Settings"
      description="Workspace preferences, access control and platform-level configuration for Bharat Earth."
    >
      <EmptyState
        icon={Settings2}
        eyebrow="Module Pending Build"
        title="No configurable settings yet"
        description="This module will host account, workspace and platform configuration panels once the settings service is connected."
      />
    </PageContainer>
  );
}
