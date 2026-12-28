export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="a-skel" style={{ height: 38, width: 200, marginBottom: 32 }} />
      <div className="a-stats" style={{ marginBottom: 32 }}>
        {[0, 1, 2, 3, 4].map(i => <div key={i} className="a-skel" style={{ height: 146 }} />)}
      </div>
      <div className="a-skel" style={{ height: 180 }} />
    </div>
  )
}
