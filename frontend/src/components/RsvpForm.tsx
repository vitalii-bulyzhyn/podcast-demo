"use client";

import { FormEvent, useState } from "react";

import { createRsvp, RSVP } from "@/lib/api";

import styles from "./panel.module.css";

type RsvpFormProps = {
  eventId: number;
};

export function RsvpForm({ eventId }: RsvpFormProps) {
  const [userId, setUserId] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RSVP | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    const parsedUserId = Number(userId);

    if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
      setError("Please enter a valid user ID.");
      return;
    }

    setLoading(true);

    try {
      const payload = await createRsvp({
        event_id: eventId,
        user_id: parsedUserId
      });
      setResult(payload);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to RSVP."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className={styles.stack} onSubmit={onSubmit}>
      <label className={styles.row}>
        <span className={styles.label}>User ID</span>
        <input
          className={styles.input}
          type="number"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          min={1}
          step={1}
          required
        />
      </label>
      <button className={styles.button} disabled={loading} type="submit">
        {loading ? "Submitting..." : "RSVP"}
      </button>
      {result ? (
        <p className={styles.message}>
          RSVP created: <strong>{result.status}</strong> (ID: {result.id})
        </p>
      ) : null}
      {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}
    </form>
  );
}
