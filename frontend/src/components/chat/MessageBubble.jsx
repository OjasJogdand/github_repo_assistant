export default function MessageBubble({ role, content }) {
  return (
    <div className={`message-row ${role === 'user' ? 'message-row-user' : 'message-row-assistant'}`}>
      <div className={`message-bubble ${role === 'user' ? 'user-bubble' : 'assistant-bubble'}`}>
        {content}
      </div>
    </div>
  );
}