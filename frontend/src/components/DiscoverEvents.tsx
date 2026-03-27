"use client";

import { useEffect, useState } from "react";

import { Event, getEvents } from "@/lib/api";
import styles from "./panel.module.css";

export function DiscoverEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load events");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className={styles.stack}>
      {loading ? <p className={styles.message}>Loading events...</p> : null}
      {!loading && events.length === 0 ? <p className={styles.message}>No events found.</p> : null}

      <div className="card-grid">
        {events.map((event) => (
          <div key={event.id} className="card">
            {event.cover_url ? (
              <div className="card-cover" style={{ backgroundImage: `url(${event.cover_url})` }} />
            ) : null}
            <div className="pill">#{event.id}</div>
            <h3>{event.title}</h3>
            <p>{event.description || "No description provided."}</p>
            <p className="meta">
              {new Date(event.starts_at).toLocaleDateString()} · cap {event.capacity}
            </p>
            <a className="btn btn-ghost" href={`/e/${event.id}`}>
              View
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
