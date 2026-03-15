import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { PersonCircle, Robot, Clipboard, ClipboardCheck } from 'react-bootstrap-icons';
import { motion } from 'framer-motion';

const ChatMessage = ({ message, isLast }) => {
  const isUser = message.sender === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formattedTime = message.timestamp instanceof Date 
    ? message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const codeString = String(children).replace(/\n$/, '');
      
      return !inline && match ? (
        <div className="code-block-wrapper my-3">
          <div className="code-header d-flex justify-content-between align-items-center px-3 py-2 bg-dark text-white rounded-top">
            <span className="language-badge">{match[1]}</span>
            <button 
              className="copy-code-btn btn btn-sm btn-outline-light"
              onClick={() => handleCopy(codeString)}
            >
              {copied ? <ClipboardCheck size={14} /> : <Clipboard size={14} />}
              <span className="ms-2">{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
          <SyntaxHighlighter
            style={vscDarkPlus}
            language={match[1]}
            PreTag="div"
            className="rounded-bottom m-0"
            showLineNumbers
            {...props}
          >
            {codeString}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code className="inline-code px-2 py-1 rounded-2" {...props}>
          {children}
        </code>
      );
    },
    p: ({ children }) => <p className="message-paragraph mb-3">{children}</p>,
    ul: ({ children }) => <ul className="message-list mb-3">{children}</ul>,
    ol: ({ children }) => <ol className="message-list mb-3">{children}</ol>,
    blockquote: ({ children }) => (
      <blockquote className="message-quote border-start border-4 border-primary ps-3 my-3">
        {children}
      </blockquote>
    ),
    h1: ({ children }) => <h1 className="fs-4 fw-bold my-3">{children}</h1>,
    h2: ({ children }) => <h2 className="fs-5 fw-bold my-2">{children}</h2>,
    h3: ({ children }) => <h3 className="fs-6 fw-bold my-2">{children}</h3>,
    table: ({ children }) => (
      <div className="table-responsive my-3">
        <table className="table table-dark table-hover table-bordered">
          {children}
        </table>
      </div>
    ),
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`d-flex ${isUser ? 'justify-content-end' : 'justify-content-start'} mb-4`}
    >
      <div className={`d-flex ${isUser ? 'flex-row-reverse' : 'flex-row'} align-items-start`} style={{ maxWidth: '85%' }}>
        <div className={`message-avatar flex-shrink-0 ${isUser ? 'ms-3' : 'me-3'}`}>
          <div className={`avatar-circle ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
            {isUser ? (
              <PersonCircle size={32} />
            ) : (
              <Robot size={32} />
            )}
          </div>
        </div>
        
        <div
          className={`message-bubble p-3 rounded-4 ${
            isUser ? 'user-message' : 'ai-message'
          } ${message.isError ? 'error-message' : ''}`}
        >
          {isUser ? (
            <div className="message-text user-message-text" style={{ whiteSpace: 'pre-wrap' }}>
              {message.text}
            </div>
          ) : (
            <div className="message-text ai-message-text markdown-content">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={components}
              >
                {message.text}
              </ReactMarkdown>
            </div>
          )}
          <div className={`message-time small mt-2 d-flex justify-content-end ${isUser ? 'text-white-50' : 'text-muted'}`}>
            {formattedTime}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;