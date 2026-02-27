function GroupTabs({ groups, activeGroup, onSwitch }) {
  return (
    <div className="group-tabs">
      {groups.map((group) => (
        <button
          key={group}
          type="button"
          className={`group-tab ${group === activeGroup ? 'active' : ''}`}
          onClick={() => onSwitch(group)}
        >
          {group}
        </button>
      ))}
    </div>
  )
}

export default GroupTabs
