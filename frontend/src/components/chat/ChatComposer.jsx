export default function ChatComposer({ value, onChange, onSubmit }) {
  return (
    <form className="composer" onSubmit={onSubmit}>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ask about the repository, code flow, architecture, or a specific file..."
        rows="1"
      />
      <button className="primary-button send-button" type="submit">
        Send
      </button>
    </form>
  );
}