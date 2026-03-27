import { OrganizerEventsClient } from "@/components/OrganizerEventsClient";
import { Panel } from "@/components/Panel";

export default function OrganizerEventsPage() {
  return (
    <Panel title="Organizer Events">
      <p>Create a new event and see existing events from the backend.</p>
      <OrganizerEventsClient />
    </Panel>
  );
}
