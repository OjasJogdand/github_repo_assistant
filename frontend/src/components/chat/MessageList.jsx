import MessageBubble from './MessageBubble';

export default function MessageList({ messages, messagesEndRef }) {
  return (
    <div className="message-list" aria-live="polite">
      {messages.map((message) => (
        <MessageBubble key={message.id} role={message.role} content={message.content} />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}