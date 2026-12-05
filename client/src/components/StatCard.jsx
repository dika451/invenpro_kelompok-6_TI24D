export default function StatCard({ icon, warna, caption, judul, nilai, catatan }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon stat-${warna}`}><i className={`fa-solid ${icon}`}></i></span>
        <span className="stat-caption">{caption}</span>
      </div>
      <p className="stat-title">{judul}</p>
      <h2>{nilai}</h2>
      <p className="stat-note">{catatan}</p>
    </article>
  );
}
