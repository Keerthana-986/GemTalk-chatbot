import React from 'react';
import { Card, Row, Col } from 'react-bootstrap';
import { 
  CodeSlash, 
  Translate, 
  FileEarmarkText, 
  QuestionCircle,
  Lightning,
  Braces,
  Stars,
  Robot,
  ChatDots
} from 'react-bootstrap-icons';
import { TypeAnimation } from 'react-type-animation';

const WelcomeScreen = ({ onSuggestionClick }) => {
  const suggestions = [
    { icon: <CodeSlash />, text: 'Write a Programming code', color: '#61dafb', description: 'Generate code examples' },
    { icon: <Translate />, text: 'Translate to other language', color: '#4caf50', description: 'Language translation' },
    { icon: <FileEarmarkText />, text: 'Summarize text', color: '#ff9800', description: 'Text summarization' },
    { icon: <Braces />, text: 'Explain code', color: '#e91e63', description: 'Code explanation' },
    { icon: <Lightning />, text: 'Debug this code', color: '#9c27b0', description: 'Find and fix bugs' },
    { icon: <QuestionCircle />, text: 'General question', color: '#2196f3', description: 'Ask anything' },
  ];

  return (
    <div className="welcome-screen text-center">
      <div className="welcome-header mb-5">
        <div className="gem-avatar mb-4">
          <Stars size={60} className="text-primary" />
        </div>
        
        <h2 className="display-5 fw-bold mb-3 gradient-text">
          Welcome to GemTalk
        </h2>
        
        <div className="typing-wrapper mb-4">
          <TypeAnimation
            sequence={[
              'How can I assist you today?',
              2000,
              'Ask me to write code...',
              2000,
              'Translate text for you...',
              2000,
              'Explain complex concepts...',
              2000,
              'Help debug your code...',
              2000,
            ]}
            wrapper="h4"
            speed={50}
            repeat={Infinity}
            className="text-muted"
          />
        </div>

        <p className="lead text-muted mb-4">
          Your intelligent AI assistant delivering reliable, natural conversations
        </p>
      </div>

      <div className="suggestions-section">
        <h5 className="text-muted mb-4">Try these suggestions</h5>
        <Row className="g-3 justify-content-center">
          {suggestions.map((suggestion, index) => (
            <Col key={index} xs={12} sm={6} md={4}>
              <Card 
                className="suggestion-card h-100 border-0 shadow-sm"
                onClick={() => onSuggestionClick(suggestion.text)}
                role="button"
                title={suggestion.description}
              >
                <Card.Body className="d-flex align-items-center p-3">
                  <div 
                    className="suggestion-icon me-3"
                    style={{ color: suggestion.color }}
                  >
                    {suggestion.icon}
                  </div>
                  <div className="text-start">
                    <span className="suggestion-text d-block fw-medium">{suggestion.text}</span>
                    <small className="text-muted">{suggestion.description}</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      <div className="features-section mt-5">
        <Row className="g-4">
          <Col md={4}>
            <div className="feature-item">
              <Lightning size={24} className="text-primary mb-2" />
              <h6>Lightning Fast</h6>
              <small className="text-muted">Fast performance with advanced AI optimization</small>
            </div>
          </Col>
          <Col md={4}>
            <div className="feature-item">
              <CodeSlash size={24} className="text-success mb-2" />
              <h6>Code Friendly</h6>
              <small className="text-muted">Syntax highlighting for 100+ languages</small>
            </div>
          </Col>
          <Col md={4}>
            <div className="feature-item">
              <Stars size={24} className="text-warning mb-2" />
              <h6>Smart Responses</h6>
              <small className="text-muted">Context-aware conversations</small>
            </div>
          </Col>
        </Row>
      </div>

      <div className="mt-5 pt-4 border-top">
        <div className="d-flex align-items-center justify-content-center gap-4">
          <div className="d-flex align-items-center">
            <Robot size={20} className="text-primary me-2" />
            <span className="small text-muted">AI-Powered</span>
          </div>
          <div className="d-flex align-items-center">
            <ChatDots size={20} className="text-success me-2" />
            <span className="small text-muted">24/7 Available</span>
          </div>
          <div className="d-flex align-items-center">
            <Stars size={20} className="text-warning me-2" />
            <span className="small text-muted">Free to Use</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;