import React from 'react';
import { ListGroup } from 'react-bootstrap';
import { Search, Calendar, Clock, ChatDots } from 'react-bootstrap-icons';

const HistorySearch = ({ searchQuery, onSearch, chats, onSelectChat }) => {
  if (!searchQuery || chats.length === 0) return null;

  // Helper function to highlight matching text
  const highlightText = (text, query) => {
    if (!query || !text) return text;
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() ? 
        <mark key={index} className="search-highlight px-1 rounded">{part}</mark> : 
        part
    );
  };

  // Helper function to get matching message preview
  const getMatchingMessage = (messages, query) => {
    if (!messages || !query) return '';
    
    const matchingMsg = messages.find(msg => 
      msg.text.toLowerCase().includes(query.toLowerCase())
    );
    
    if (matchingMsg) {
      const text = matchingMsg.text.substring(0, 60);
      return text + (matchingMsg.text.length > 60 ? '...' : '');
    }
    
    return '';
  };

  return (
    <div className="search-results mt-2">
      <div className="search-header d-flex align-items-center mb-2 px-2">
        <Search size={14} className="me-2 text-primary" />
        <span className="small text-muted">
          Found {chats.length} {chats.length === 1 ? 'conversation' : 'conversations'}
        </span>
      </div>
      
      <ListGroup variant="flush" className="search-results-list">
        {chats.slice(0, 5).map((chat) => (
          <ListGroup.Item
            key={chat.id}
            action
            className="search-result-item p-2 border-0 rounded-3 mb-1"
            onClick={() => onSelectChat(chat)}
          >
            <div className="d-flex align-items-start">
              <div className="result-icon me-2 mt-1">
                <ChatDots size={14} className="text-primary" />
              </div>
              <div className="result-content flex-grow-1">
                <div className="result-title small fw-medium mb-1">
                  {highlightText(chat.title, searchQuery)}
                </div>
                <div className="result-preview small text-muted mb-1">
                  {highlightText(getMatchingMessage(chat.messages, searchQuery), searchQuery)}
                </div>
                <div className="result-meta d-flex align-items-center">
                  <Clock size={10} className="me-1 text-muted" />
                  <small className="text-muted me-2">
                    {new Date(chat.lastUpdated).toLocaleDateString()}
                  </small>
                  <span className="text-muted small">•</span>
                  <small className="text-muted ms-2">
                    {chat.messages?.length || 0} messages
                  </small>
                </div>
              </div>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
      
      {chats.length > 5 && (
        <div className="text-center mt-2 p-2 bg-light rounded-3">
          <small className="text-muted">
            + {chats.length - 5} more {chats.length - 5 === 1 ? 'result' : 'results'}
          </small>
        </div>
      )}
    </div>
  );
};

export default HistorySearch;