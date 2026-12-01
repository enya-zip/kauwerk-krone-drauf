# Kauwerk laboratory campaign

12 levels, five successful crowns per level. Every level introduces or combines a readable mechanical challenge: timing, variable speed, moving targets, night lighting, laser gates, deadlines, smaller ceramic fittings, double pendulum, perfect-only quality control, night express, laser timing, and the master finale.

The pure rules module owns the complete level catalogue, tolerances, deterministic motion, laser phase, deadlines, score, stars and completion. Rendering consumes viewFor positions directly. All 60 target slots have a reachable perfect window before their deadline, including laser stages.

Three lives; after each third completed level one lost life is restored. Five consecutive perfect crowns trigger five double-score attempts. Every cleared stage earns 1–3 stars and a bonus. Progress is local to the device, and replaying unlocked stages starts score and hit count at zero. A complete route has 60 crowns and a victory screen.

Briefings pause gameplay and require an explicit start; pause/background stops the clock and music. Training has no life loss and recycles its clock without a timeout penalty. Existing music, cover, official Kauwerk logos and CI remain in place.

Validation: Node rule suite covers all 60 reachable slots, full campaign, scoring, laser gate/deadline failure, stars, life restoration, rejected actions, immutability and legacy room migration. Playwright completed all 60 drops through the actual UI, checked briefings/victory, locked levels, saved unlocks after reload, checkpoint score reset, timeout/life loss, pause and audio, and layouts at 320×568, 390×844, 430×932 and 1365×900. Screenshots reviewed for laser, scan, ceramic, night, route, briefings and compact result. Local Bun absent; deployment build is the final build gate.
