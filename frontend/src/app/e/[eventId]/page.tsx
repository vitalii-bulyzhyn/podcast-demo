import { notFound } from "next/navigation";

import { Panel } from "@/components/Panel";
import { TicketForm } from "@/components/TicketForm";
import { getEvents } from "@/lib/api";

type EventDetailPageProps = {
  params: { eventId: string };
};

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { eventId } = params;
  const events = await getEvents();
  const event = events.find((item) => String(item.id) === eventId);

  if (!event) {
    notFound();
  }

  return (
    <>
      <div className="event-hero">
        {event.cover_url ? (
          <img src={event.cover_url} alt={event.title} />
        ) : (
          <div
            style={{
              width: "100%",
              aspectRatio: "16 / 7",
              background: "linear-gradient(135deg,#ffe5f3,#fff)",
              borderBottom: "3px solid var(--ink)"
            }}
          />
        )}
        <div className="event-hero-body">
          <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.8rem" }}>{event.title}</h1>
          <p style={{ margin: "0 0 0.75rem" }}>{event.description || "No description provided."}</p>
          <div className="event-meta">
            <span className="meta-badge">Starts: {new Date(event.starts_at).toLocaleString()}</span>
            <span className="meta-badge">Ends: {new Date(event.ends_at).toLocaleString()}</span>
            <span className="meta-badge">Capacity: {event.capacity}</span>
          </div>
        </div>
      </div>

      <Panel title="Free Ticket">
        <TicketForm eventId={event.id} />
      </Panel>
    </>
  );
}
