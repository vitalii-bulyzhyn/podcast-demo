"use client";

import { FormEvent, useState } from "react";

import { checkIn, Checkin } from "@/lib/api";

import styles from "./panel.module.css";

export function CheckinForm() {
  const [code, setCode] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [staffUserId, setStaffUserId] = useState("1");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Checkin | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = await checkIn({
        code,
        session_id: sessionId ? Number(sessionId) : undefined,
        staff_user_id: staffUserId ? Number(staffUserId) : undefined,
        notes: notes || undefined
      });
      setResult(payload);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to check in."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className={styles.stack} onSubmit={onSubmit}>
      <label className={styles.row}>
        <span className={styles.label}>Ticket code</span>
        <input
          className={styles.input}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          required
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Session ID (optional)</span>
        <input
          className={styles.input}
          value={sessionId}
          onChange={(event) => setSessionId(event.target.value)}
          inputMode="numeric"
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Staff user ID (optional)</span>
        <input
          className={styles.input}
          value={staffUserId}
          onChange={(event) => setStaffUserId(event.target.value)}
          inputMode="numeric"
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Notes (optional)</span>
        <input
          className={styles.input}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
      <button className={styles.button} disabled={loading} type="submit">
        {loading ? "Checking in..." : "Check in"}
      </button>
      {result ? (
        <p className={styles.message}>
          Success: check-in #{result.id} at{" "}
          {new Date(result.checked_in_at).toLocaleString()}.
        </p>
      ) : null}
      {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}
    </form>
  );
}
