// Instant feedback while a language (or any [lang] page) loads: the
// switcher now navigates client-side, and this shell shows immediately
// instead of a blank wait for the server round trip.
export default function Loading() {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="kicker">BC Studio</div>
        <p className="sub">Loading…</p>
      </div>
    </section>
  );
}
