import Link from "next/link";

import { DiscoverEvents } from "@/components/DiscoverEvents";
import { Panel } from "@/components/Panel";

export default async function HomePage() {
  const eventsCountText = "via live API";

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Neo-brutal event stack</p>
        <h1>Host events with punchy, pink confidence.</h1>
        <p>
          Fast RSVP and ticket flows, no-nonsense check-in, and a playful neobrutalist skin so your ops
          stay memorable as well as reliable.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/org/events">
            Open organizer cockpit
          </Link>
        </div>
        <div className="topics">
          {["AI & ML", "Startups", "Design", "Product", "Data", "DevOps", "Climate", "Mobile", "Wellness"].map(
            (topic) => (
              <span key={topic} className="topic">
                {topic}
              </span>
            )
          )}
        </div>
      </section>

      <Panel title="Discover events (public)">
        <DiscoverEvents />
      </Panel>
    </>
  );
}
