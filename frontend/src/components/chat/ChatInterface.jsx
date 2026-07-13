import { useState, useEffect } from 'react';
import MessageList from './MessageList';
import ChatComposer from './ChatComposer';
import RepositoryBar from './RepositoryBar';

// Display the chat interface, including the sidebar and main chat area
export default function ChatInterface({
  messages,
  messagesEndRef,
  repositoryLink,
  chats,
  activeChatId,
  activeRepositoryId,
  onChatSelect,
  onChatDelete,
  onRepositoryDelete,
  onRepositorySubmit,
  onSendMessage,
  onLogout,
}) {
  const [draftMessage, setDraftMessage] = useState('');
  const [draftRepository, setDraftRepository] = useState(repositoryLink);

  // Keep draft repository in sync when selecting a different chat
  useEffect(() => {
    setDraftRepository(repositoryLink);
  }, [repositoryLink]);

  // Send the typed message
  const handleSubmit = (event) => {
    event.preventDefault();
    onSendMessage(draftMessage);
    setDraftMessage('');
  };

  // Save the repository URL
  const handleRepositorySave = () => {
    onRepositorySubmit(draftRepository);
  };

  return (
    <main className="chat-page">
      <div className="chat-layout">
        {/* Chat History Sidebar */}
        <aside className="chat-sidebar">
          <div className="sidebar-header">
            <h3>Chat History</h3>
            <button className="logout-button" onClick={onLogout}>Logout</button>
          </div>
          <div className="chat-list">
            {chats && chats.length > 0 ? (
              chats.map((chat) => (
                <div 
                  key={chat.id} 
                  className={`chat-item ${chat.id === activeChatId ? 'active' : ''}`}
                  onClick={() => onChatSelect(chat.id)}
                >
                  <div className="chat-item-content">
                    <div className="chat-item-title">{chat.title || 'Untitled Chat'}</div>
                    <div className="chat-item-repo">{chat.repository?.repoName || ''}</div>
                  </div>
                  <button 
                    className="delete-icon-button"
                    title="Delete Chat"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChatDelete(chat.id);
                    }}
                  >
                    &times;
                  </button>
                </div>
              ))
            ) : (
              <div style={{ color: '#98a2b3', fontSize: '0.9rem', textAlign: 'center', marginTop: '20px' }}>
                No past chats found.
              </div>
            )}
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="chat-shell">
          <RepositoryBar
            repositoryLink={draftRepository}
            activeRepositoryId={activeRepositoryId}
            onChange={setDraftRepository}
            onSave={handleRepositorySave}
            onDelete={onRepositoryDelete}
          />
          <MessageList messages={messages} messagesEndRef={messagesEndRef} />
          <ChatComposer
            value={draftMessage}
            onChange={setDraftMessage}
            onSubmit={handleSubmit}
          />
        </section>
      </div>
    </main>
  );
}