function App() {
  return (
    <main className="page-shell">
      <section className="welcome-card" aria-labelledby="page-title">
        <p className="eyebrow">CLASSWORK, IN ONE PLACE</p>
        <h1 id="page-title">IT A / IT B Deadline Tracker</h1>
        <p className="intro">
          Your class deadlines and timetable will appear here once Firebase is connected.
        </p>
        <div className="class-picker" aria-label="Choose a class">
          <button type="button" disabled>IT A</button>
          <button type="button" disabled>IT B</button>
        </div>
        <p className="setup-note">Backend setup is the next step.</p>
      </section>
    </main>
  )
}

export default App
