"use client";

import { FormEvent, useState } from "react";

import { useSession } from "@/lib/session";
import styles from "./panel.module.css";

export function AuthPanel() {
  const { session, signIn, signOut } = useSession();
  const [userId, setUserId] = useState("1");
  const [role, setRole] = useState<"organizer" | "attendee" | "staff">("organizer");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(userId);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setError("Enter a valid numeric user id.");
      return;
    }
    setError(null);
    signIn(parsed, role);
  }

  if (session) {
    return (
      <div className={styles.stack}>
        <p className={styles.message}>
          Signed in as <strong>{session.role}</strong> #{session.userId}
        </p>
        <button className={styles.button} type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <form className={styles.stack} onSubmit={handleSubmit}>
      <label className={styles.row}>
        <span className={styles.label}>User ID</span>
        <input
          className={styles.input}
          type="number"
          min={1}
          step={1}
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Role</span>
        <select
          className={styles.input}
          value={role}
          onChange={(event) => setRole(event.target.value as typeof role)}
        >
          <option value="organizer">Organizer</option>
          <option value="attendee">Attendee</option>
          <option value="staff">Staff</option>
        </select>
      </label>
      <button className={styles.button} type="submit">
        Sign in
      </button>
      {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}
    </form>
  );
}
