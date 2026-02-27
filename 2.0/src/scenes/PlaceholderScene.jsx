function PlaceholderScene({ active, title, onBackHome }) {
  return (
    <section className={`scene placeholder-scene ${active ? 'active' : ''}`}>
      <div className="scene-placeholder">
        {title}
        <button type="button" className="back-btn" onClick={onBackHome}>
          ← Return
        </button>
      </div>
    </section>
  )
}

export default PlaceholderScene
