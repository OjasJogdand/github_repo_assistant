import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import HeroSection from './components/landing/HeroSection';
import LoginPanel from './components/auth/LoginPanel';
import ChatInterface from './components/chat/ChatInterface';

const initialMessages = [
  {
    id: 'welcome-1',
    role: 'assistant',
    content:
      'Paste a public GitHub repository link and ask questions about the codebase. I will help you trace logic, architecture, endpoints, and dependencies.',
  },
];

const API_BASE = `${import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api`;

// Main application component
export default function App() {
  const [screen, setScreen] = useState('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [repositoryLink, setRepositoryLink] = useState('');
  const [chatId, setChatId] = useState(null);
  const [chats, setChats] = useState([]);
  const messagesEndRef = useRef(null);

  const visibleMessages = useMemo(() => messages, [messages]);
  const activeRepositoryId = useMemo(() => {
    if (Array.isArray(chats)) {
      return chats.find(c => c.id === chatId)?.repository?.id;
    }
    return null;
  }, [chats, chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  // Set default authorization header if token exists in local storage on load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsAuthenticated(true);
      setScreen('chat'); // Skip login if already authenticated
    }
  }, []);

  // Fetch the user's chat history when they are authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchChats();
    }
  }, [isAuthenticated]);

  // Retrieve all chats for the sidebar
  const fetchChats = async () => {
    try {
      const response = await axios.get(`${API_BASE}/chats`);
      setChats(response.data);
    } catch (error) {
      console.error('Failed to fetch chats:', error);
    }
  };

  // Switch to the login screen
  const handleStart = () => {
    setScreen('login');
  };

  // Handle user login and store the JWT
  const handleLogin = async ({ email, password }) => {
    if (!email || !password) {
      return { ok: false, message: 'Enter your email and password.' };
    }

    try {
      const response = await axios.post(`${API_BASE}/login`, { email, password });
      const { token } = response.data;

      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setIsAuthenticated(true);
      setScreen('chat');
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.response?.data?.message || 'Login failed.' };
    }
  };

  // Handle user signup and store the JWT
  const handleSignup = async ({ email, password }) => {
    if (!email || !password) {
      return { ok: false, message: 'Enter your email and password.' };
    }

    try {
      const response = await axios.post(`${API_BASE}/signup`, { email, password });
      const { token } = response.data;

      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setIsAuthenticated(true);
      setScreen('chat');
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.response?.data?.message || 'Signup failed.' };
    }
  };

  // Log the user out and clear all state
  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setScreen('landing');
    setChatId(null);
    setMessages(initialMessages);
    setRepositoryLink('');
    setChats([]);
  };

  // Switch to a different historical chat
  const handleChatSelect = async (selectedChatId) => {
    try {
      const chatResponse = await axios.get(`${API_BASE}/chats/${selectedChatId}`);
      const chat = chatResponse.data;

      setChatId(selectedChatId);
      setRepositoryLink(chat.repository?.githubUrl || '');

      if (chat.messages && chat.messages.length > 0) {
        setMessages(chat.messages.map(m => ({
          id: m.id,
          role: m.role,
          content: m.content
        })));
      } else {
        setMessages(initialMessages);
      }
    } catch (error) {
      console.error('Failed to load chat:', error);
    }
  };

  // Delete a specific chat
  const handleDeleteChat = async (chatIdToDelete) => {
    try {
      await axios.delete(`${API_BASE}/chats/${chatIdToDelete}`);
      if (chatId === chatIdToDelete) {
        setChatId(null);
        setMessages(initialMessages);
        setRepositoryLink('');
      }
      fetchChats();
    } catch (error) {
      console.error('Failed to delete chat:', error);
      alert('Failed to delete chat.');
    }
  };

  // Delete a repository
  const handleDeleteRepository = async (repoIdToDelete) => {
    try {
      await axios.delete(`${API_BASE}/repositories/${repoIdToDelete}`);

      // If the currently active chat belongs to this repo, clear the view
      const deletedRepoChats = chats.filter(c => c.repository?.id === repoIdToDelete).map(c => c.id);
      if (deletedRepoChats.includes(chatId)) {
        setChatId(null);
        setMessages(initialMessages);
        setRepositoryLink('');
      }
      fetchChats();
    } catch (error) {
      console.error('Failed to delete repository:', error);
      alert('Failed to delete repository.');
    }
  };

  // Send a message to the backend
  const handleSendMessage = async (text) => {
    const trimmedText = text.trim();
    if (!trimmedText || !chatId) {
      if (!chatId) alert('Please submit a repository link first to start a chat.');
      return;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedText,
    };
    setMessages((current) => [...current, userMessage]);

    try {
      const response = await axios.post(`${API_BASE}/chats/${chatId}/messages`, { message: trimmedText });

      const assistantMessage = {
        id: response.data.message.id,
        role: 'assistant',
        content: response.data.answer,
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: error.response?.data?.error || error.response?.data?.message || 'Sorry, I encountered an error answering your question.',
      };
      setMessages((current) => [...current, errorMessage]);
    }
  };

  // Submit a GitHub repository link for processing
  const handleRepositorySubmit = async (link) => {
    const url = link.trim();
    setRepositoryLink(url);

    try {
      // 1. Index the repository
      const repoResponse = await axios.post(`${API_BASE}/repositories/index`, { githubUrl: url });
      const repositoryId = repoResponse.data.id;

      // 2. Create a new chat for this repository
      const chatResponse = await axios.post(`${API_BASE}/chats`, { repositoryId, title: `Chat for ${url}` });
      setChatId(chatResponse.data.id);

      // 3. Clear messages except welcome
      setMessages(initialMessages);

      // 4. Refresh chat history sidebar
      fetchChats();

    } catch (error) {
      console.error('Failed to submit repository:', error);
      alert('Failed to index repository or create chat.');
    }
  };

  return (
    <div className="app-shell">
      {screen === 'landing' && <HeroSection onGetStarted={handleStart} />}
      {screen === 'login' && <LoginPanel onLogin={handleLogin} onSignup={handleSignup} />}
      {screen === 'chat' && isAuthenticated && (
        <ChatInterface
          messages={visibleMessages}
          messagesEndRef={messagesEndRef}
          repositoryLink={repositoryLink}
          chats={chats}
          activeChatId={chatId}
          activeRepositoryId={activeRepositoryId}
          onChatSelect={handleChatSelect}
          onChatDelete={handleDeleteChat}
          onRepositoryDelete={handleDeleteRepository}
          onRepositorySubmit={handleRepositorySubmit}
          onSendMessage={handleSendMessage}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}