"use client";

import { FormEvent, useEffect, useState } from "react";

import { createEvent, Event, getEvents } from "@/lib/api";
import { useSession } from "@/lib/session";

import styles from "./panel.module.css";

export function OrganizerEventsClient() {
  const { session } = useSession();
  const [events, setEvents] = useState<Event[]>([]);
  const [orgId, setOrgId] = useState("1");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [capacity, setCapacity] = useState("50");
  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadEvents() {
    setLoadingList(true);
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load events.");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || session.role !== "organizer") {
      setError("Only organizers can create events. Please sign in as an organizer.");
      return;
    }
    setError(null);
    const parsedOrgId = Number(orgId);
    const parsedCapacity = Number(capacity);

    if (!Number.isInteger(parsedOrgId) || parsedOrgId < 1) {
      setError("Please enter a valid org ID.");
      return;
    }

    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      setError("Please enter a valid capacity.");
      return;
    }

    setSubmitting(true);

    try {
      await createEvent({
        org_id: parsedOrgId,
        organizer_user_id: session.userId,
        title,
        description: description || undefined,
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
        capacity: parsedCapacity
      });
      setTitle("");
      setDescription("");
      setStartsAt("");
      setEndsAt("");
      await loadEvents();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to create event."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.stack}>
      {!session || session.role !== "organizer" ? (
        <p className={`${styles.message} ${styles.error}`}>
          Organizers only: sign in as an organizer to create events.
        </p>
      ) : null}

      <form className={styles.stack} onSubmit={onSubmit}>
        <label className={styles.row}>
          <span className={styles.label}>Org ID</span>
          <input
            className={styles.input}
            type="number"
            value={orgId}
            onChange={(event) => setOrgId(event.target.value)}
            min={1}
            step={1}
            required
          />
        </label>
        <label className={styles.row}>
          <span className={styles.label}>Title</span>
          <input
            className={styles.input}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </label>
        <label className={styles.row}>
          <span className={styles.label}>Description</span>
          <input
            className={styles.input}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <label className={styles.row}>
          <span className={styles.label}>Starts at</span>
          <input
            className={styles.input}
            type="datetime-local"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            required
          />
        </label>
        <label className={styles.row}>
          <span className={styles.label}>Ends at</span>
          <input
            className={styles.input}
            type="datetime-local"
            value={endsAt}
            onChange={(event) => setEndsAt(event.target.value)}
            required
          />
        </label>
        <label className={styles.row}>
          <span className={styles.label}>Capacity</span>
          <input
            className={styles.input}
            type="number"
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
            min={1}
            step={1}
            required
          />
        </label>
        <button className={styles.button} disabled={submitting} type="submit">
          {submitting ? "Creating..." : "Create Event"}
        </button>
      </form>

      {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}

      <div className={styles.row}>
        <strong>Existing events</strong>
        {loadingList ? (
          <p className={styles.message}>Loading...</p>
        ) : events.length === 0 ? (
          <p className={styles.message}>No events yet.</p>
        ) : (
          <ul>
            {events.map((event) => (
              <li key={event.id}>
                #{event.id} {event.title} ({new Date(event.starts_at).toLocaleString()})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
