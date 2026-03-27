INSERT INTO orgs (id, name)
VALUES (1, 'Sample Event Org')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, org_id, email, full_name, is_staff)
VALUES
    (1, 1, 'attendee@example.com', 'Sample Attendee', FALSE),
    (2, 1, 'staff@example.com', 'Sample Staff', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO events (id, org_id, title, description, starts_at, ends_at, capacity, is_public)
VALUES
    (1, 1, 'AI & Pizza Night', 'Casual AI lightning talks and pizza.', '2026-04-05T18:00:00Z', '2026-04-05T20:00:00Z', 120, TRUE),
    (2, 1, 'Founders Coffee', 'Morning meetup for early-stage founders.', '2026-04-08T08:30:00Z', '2026-04-08T10:00:00Z', 60, TRUE),
    (3, 1, 'Design Crit Club', 'Peer critiques for product designers.', '2026-04-12T17:30:00Z', '2026-04-12T19:00:00Z', 50, TRUE),
    (4, 1, 'Data & Donuts', 'Sweet data stories over coffee and donuts.', '2026-04-15T09:00:00Z', '2026-04-15T10:30:00Z', 80, TRUE),
    (5, 1, 'Mobile Dev Meetup', 'Show-and-tell for iOS/Android teams.', '2026-04-18T17:00:00Z', '2026-04-18T19:00:00Z', 90, TRUE),
    (6, 1, 'Green Tech Social', 'Climate tech founders and investors mixer.', '2026-04-22T18:30:00Z', '2026-04-22T21:00:00Z', 110, TRUE)
ON CONFLICT (id) DO NOTHING;
