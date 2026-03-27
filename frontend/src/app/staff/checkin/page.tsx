import { CheckinForm } from "@/components/CheckinForm";
import { Panel } from "@/components/Panel";

export default function StaffCheckinPage() {
  return (
    <Panel title="Staff Check-in">
      <p>Enter a ticket code to mark the attendee as checked in.</p>
      <CheckinForm />
    </Panel>
  );
}
