export function ReportPanel({ report }) {
  return (
    <section className="card stack">
      <div className="section-heading">
        <p className="eyebrow">Rapport</p>
        <h2>Retour d'expedition</h2>
      </div>

      {report ? (
        <div className="report-block">
          <p className="report-summary">{report.summary}</p>
          <ul className="report-list">
            {report.eventsLog.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="muted">Aucune expedition terminee pour le moment.</p>
      )}
    </section>
  );
}
