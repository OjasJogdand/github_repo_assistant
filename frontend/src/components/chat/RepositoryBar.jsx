export default function RepositoryBar({ repositoryLink, activeRepositoryId, onChange, onSave, onDelete }) {
  return (
    <div className="repository-bar">
      <div>
        <span className="section-label">Repository</span>
        <p>Paste a public GitHub link to analyze the codebase.</p>
      </div>
      <div className="repository-controls">
        <input
          type="url"
          value={repositoryLink}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://github.com/owner/repo"
        />
        <button className="secondary-button" type="button" onClick={onSave}>
          Save link
        </button>
        {activeRepositoryId && (
          <button 
            className="secondary-button danger-button" 
            type="button" 
            onClick={() => onDelete(activeRepositoryId)}
            title="Delete Repository and its chats"
          >
            Delete Repo
          </button>
        )}
      </div>
    </div>
  );
}