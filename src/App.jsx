import React, { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import Navbar from './components/Navbar';
import ChatContainer from './components/ChatContainer';
import { clearAllChats } from './services/storageService';
import './styles/chat.css';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Load theme from localStorage
    const savedSettings = localStorage.getItem('gemtalk_settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setTheme(settings.darkMode ? 'dark' : 'light');
    }
  }, []);

  useEffect(() => {
    // Apply theme to body and html
    document.documentElement.className = theme === 'dark' ? 'dark-theme' : '';
    document.body.className = theme === 'dark' ? 'dark-theme' : '';
  }, [theme]);

  const handleClearAllChats = () => {
    if (window.confirm('Are you sure you want to delete all conversations? This action cannot be undone.')) {
      clearAllChats();
      setMessages([]);
      window.location.reload(); // Refresh to update sidebar
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
  };

  return (
    <Container fluid className={`app-container ${theme}`}>
      <Navbar 
        onClearAllChats={handleClearAllChats}
        theme={theme}
        onThemeChange={handleThemeChange}
      />
      <ChatContainer 
        messages={messages}
        setMessages={setMessages}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />
    </Container>
  );
}

export default App;