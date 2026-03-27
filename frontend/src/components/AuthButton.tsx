"use client";

import { FormEvent, useState } from "react";

import { useSession } from "@/lib/session";
import styles from "./panel.module.css";

export function AuthButton() {
  const { session, signIn, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("1");
  const [role, setRole] = useState<"organizer" | "attendee" | "staff">("organizer");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = Number(userId);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setError("Enter a valid numeric user id.");
      return;
    }
    setError(null);
    signIn(parsed, role);
    setOpen(false);
  }

  if (session) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <span style={{ fontWeight: 700 }}>
          {session.role} #{session.userId}
        </span>
        <button className="btn btn-ghost" type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <button className="btn btn-primary" type="button" onClick={() => setOpen((v) => !v)}>
        Sign in / Sign up
      </button>
      {open ? (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "110%",
            zIndex: 20,
            minWidth: "260px"
          }}
          className={styles.panel}
        >
          <form className={styles.stack} onSubmit={onSubmit}>
            <label className={styles.row}>
              <span className={styles.label}>User ID</span>
              <input
                className={styles.input}
                type="number"
                min={1}
                step={1}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </label>
            <label className={styles.row}>
              <span className={styles.label}>Role</span>
              <select
                className={styles.input}
                value={role}
                onChange={(e) => setRole(e.target.value as typeof role)}
              >
                <option value="organizer">Organizer</option>
                <option value="attendee">Attendee</option>
                <option value="staff">Staff</option>
              </select>
            </label>
            <button className={styles.button} type="submit">
              Continue
            </button>
            {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}
          </form>
        </div>
      ) : null}
    </div>
  );
}
