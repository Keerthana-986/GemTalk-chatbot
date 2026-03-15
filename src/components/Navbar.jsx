import React, { useState, useEffect } from 'react';
import { Navbar as BSNavbar, Container, Badge, Modal, Button, Form, Toast, ToastContainer, ProgressBar } from 'react-bootstrap';
import { 
  Stars, 
  InfoCircle, 
  Gear, 
  QuestionCircle, 
  Moon, 
  Sun, 
  Lightning, 
  Trash, 
  Download, 
  Upload,
  Heart,
  Share,
  Bookmark,
  Bell,
  Palette,
  Globe,
  ArrowRepeat,
  Lock,
  Person,
  Sliders2,
  CodeSlash,
  Translate,
  FileEarmarkText,
  ChatDots
} from 'react-bootstrap-icons';
import { motion, AnimatePresence } from 'framer-motion';
import { clearAllChats, getChats, exportChats, importChats } from '../services/storageService';
import { loadSettings, saveSettings, resetSettings, exportSettings, importSettings, applyTheme, applyFontSize } from '../services/settingsService';

const Navbar = ({ onClearAllChats, theme, onThemeChange, onSettingsChange }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVariant, setToastVariant] = useState('success');
  const [importProgress, setImportProgress] = useState(0);
  
  const [stats, setStats] = useState({
    totalChats: 0,
    totalMessages: 0,
    storageUsed: '0 KB'
  });

  const [settings, setSettings] = useState(loadSettings());

  useEffect(() => {
    updateStats();
    applyTheme(settings);
    applyFontSize(settings.fontSize);
  }, []);

  useEffect(() => {
    saveSettings(settings);
    if (onSettingsChange) {
      onSettingsChange(settings);
    }
    applyTheme(settings);
    applyFontSize(settings.fontSize);
  }, [settings, onSettingsChange]);

  const updateStats = () => {
    const chats = getChats();
    const totalMessages = chats.reduce((acc, chat) => acc + (chat.messages?.length || 0), 0);
    const storageSize = new Blob([localStorage.getItem('gemtalk_chat_history') || '']).size;
    
    setStats({
      totalChats: chats.length,
      totalMessages: totalMessages,
      storageUsed: (storageSize / 1024).toFixed(2) + ' KB'
    });
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    if (key === 'darkMode') {
      onThemeChange(value ? 'dark' : 'light');
    }
    
    showNotification(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} updated`, 'success');
  };

  const handleResetSettings = () => {
    if (window.confirm('Reset all settings to default?')) {
      const defaultSettings = resetSettings();
      setSettings(defaultSettings);
      onThemeChange(defaultSettings.darkMode ? 'dark' : 'light');
      showNotification('Settings reset to default', 'success');
    }
  };

  const handleExportSettings = () => {
    exportSettings();
    showNotification('Settings exported successfully', 'success');
  };

  const handleImportSettings = async (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        setImportProgress(30);
        const importedSettings = await importSettings(file);
        setImportProgress(70);
        setSettings(importedSettings);
        onThemeChange(importedSettings.darkMode ? 'dark' : 'light');
        setImportProgress(100);
        showNotification('Settings imported successfully', 'success');
        setTimeout(() => setImportProgress(0), 1000);
      } catch (error) {
        showNotification('Error importing settings: ' + error.message, 'danger');
        setImportProgress(0);
      }
    }
  };

  const handleExportData = () => {
    exportChats();
    showNotification('Chat data exported successfully', 'success');
  };

  const handleImportData = async (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        setImportProgress(30);
        await importChats(file);
        setImportProgress(70);
        updateStats();
        setImportProgress(100);
        showNotification('Chat data imported successfully', 'success');
        setTimeout(() => setImportProgress(0), 1000);
        window.location.reload();
      } catch (error) {
        showNotification('Error importing data: ' + error.message, 'danger');
        setImportProgress(0);
      }
    }
  };

  const handleClearAllData = () => {
    if (window.confirm('Delete all chats permanently? This cannot be undone!')) {
      onClearAllChats();
      updateStats();
      showNotification('All chats cleared', 'success');
    }
  };

  const showNotification = (message, variant = 'success') => {
    setToastMessage(message);
    setToastVariant(variant);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const shareOptions = [
    { icon: <Share size={24} />, name: 'Share', color: '#667eea', action: () => showNotification('Share feature coming soon!', 'info') },
    { icon: <Bookmark size={24} />, name: 'Bookmark', color: '#764ba2', action: () => showNotification('Chat bookmarked!', 'success') },
    { icon: <Heart size={24} />, name: 'Like', color: '#f5576c', action: () => showNotification('Thanks for liking GemTalk!', 'success') },
    { icon: <Bell size={24} />, name: 'Notify', color: '#f6d365', action: () => showNotification('Notifications toggled', 'info') }
  ];

  return (
    <>
      <BSNavbar className="chat-navbar py-3 px-4" expand="lg">
        <Container fluid className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <motion.div 
              className="logo-wrapper me-3"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Stars size={32} className="text-warning" />
            </motion.div>
            <div>
              <motion.h1 
                className="navbar-brand mb-0 fw-bold"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                GemTalk
              </motion.h1>
              <div className="d-flex align-items-center">
                <Badge 
                  bg="light" 
                  text="dark" 
                  className="me-2 animate__animated animate__pulse animate__infinite"
                >
                  AI Assistant
                </Badge>
                <small className="text-white-50">
                  <Globe size={12} className="me-1" />
                  v2.0.0
                </small>
              </div>
            </div>
          </div>
          
          <div className="d-flex gap-3 align-items-center">
            {/* Share Button */}
            <motion.div
              whileHover={{ scale: 1.2, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
            >
              <BSNavbar.Brand 
                href="#" 
                className="text-white-50 hover-effect"
                onClick={(e) => {
                  e.preventDefault();
                  setShowShare(true);
                }}
                title="Share"
              >
                <Share size={22} />
              </BSNavbar.Brand>
            </motion.div>

            {/* About Button */}
            <motion.div
              whileHover={{ scale: 1.2, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
            >
              <BSNavbar.Brand 
                href="#" 
                className="text-white-50 hover-effect"
                onClick={(e) => {
                  e.preventDefault();
                  setShowInfo(true);
                }}
                title="About GemTalk"
              >
                <InfoCircle size={22} />
              </BSNavbar.Brand>
            </motion.div>

            {/* Settings Button */}
            <motion.div
              whileHover={{ scale: 1.2, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <BSNavbar.Brand 
                href="#" 
                className="text-white-50 hover-effect" 
                onClick={(e) => {
                  e.preventDefault();
                  setShowSettings(true);
                }}
                title="Settings"
              >
                <Gear size={22} />
              </BSNavbar.Brand>
            </motion.div>

            {/* Help Button */}
            <motion.div
              whileHover={{ scale: 1.2, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
            >
              <BSNavbar.Brand 
                href="#" 
                className="text-white-50 hover-effect" 
                onClick={(e) => {
                  e.preventDefault();
                  setShowHelp(true);
                }}
                title="Help & Support"
              >
                <QuestionCircle size={22} />
              </BSNavbar.Brand>
            </motion.div>

            {/* Theme Toggle */}
            <motion.div
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            >
              <BSNavbar.Brand 
                href="#" 
                className="text-white-50 hover-effect"
                onClick={(e) => {
                  e.preventDefault();
                  handleSettingChange('darkMode', !settings.darkMode);
                }}
                title={settings.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {settings.darkMode ? <Sun size={22} /> : <Moon size={22} />}
              </BSNavbar.Brand>
            </motion.div>
          </div>
        </Container>
      </BSNavbar>

      {/* Toast Notifications */}
      <ToastContainer position="top-end" className="p-3">
        <Toast show={showToast} onClose={() => setShowToast(false)} bg={toastVariant} delay={3000} autohide>
          <Toast.Header closeButton={false}>
            <strong className="me-auto">GemTalk</strong>
            <small>just now</small>
          </Toast.Header>
          <Toast.Body className={toastVariant === 'danger' ? 'text-white' : ''}>
            {toastMessage}
          </Toast.Body>
        </Toast>
      </ToastContainer>

      {/* Share Modal */}
      <Modal show={showShare} onHide={() => setShowShare(false)} centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="gradient-text fw-bold">
            <Share className="me-2" /> Share GemTalk
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 text-center">
          <div className="share-options d-flex justify-content-center gap-4 mb-4">
            {shareOptions.map((option, index) => (
              <motion.div
                key={index}
                className="share-option text-center"
                whileHover={{ scale: 1.2, y: -5 }}
                whileTap={{ scale: 0.9 }}
                onClick={option.action}
                style={{ cursor: 'pointer' }}
              >
                <div 
                  className="share-icon-wrapper rounded-circle p-3 mb-2"
                  style={{ background: option.color, color: 'white' }}
                >
                  {option.icon}
                </div>
                <small>{option.name}</small>
              </motion.div>
            ))}
          </div>
          <p className="text-muted small">Share GemTalk with your friends!</p>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="secondary" onClick={() => setShowShare(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* About Modal */}
      <Modal show={showInfo} onHide={() => setShowInfo(false)} centered size="lg">
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="gradient-text fw-bold">
            <InfoCircle className="me-2" /> About GemTalk
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <div className="text-center mb-4">
            <motion.div 
              className="gem-avatar-small mx-auto mb-3"
              animate={{ 
                rotate: [0, 360],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              <Stars size={40} className="text-primary" />
            </motion.div>
            <h4 className="fw-bold mb-1 gradient-text">GemTalk AI Assistant</h4>
            <Badge bg="primary" className="mb-3 pulse">Version 2.0.0</Badge>
          </div>
          
          <div className="info-section">
            <h5 className="fw-bold mb-3">
              <Lightning className="me-2 text-warning" />
              Overview
            </h5>
            <p className="mb-4">
              GemTalk is your intelligent AI companion, designed to make conversations 
              natural, helpful, and enjoyable. Experience the future of communication.
            </p>

            <h5 className="fw-bold mb-3">
              <Stars className="me-2 text-primary" />
              Key Features
            </h5>
            <div className="row g-3 mb-4">
              {[
                { icon: <Lightning size={20} />, title: 'Lightning Fast', desc: 'Instant responses' },
                { icon: <CodeSlash size={20} />, title: 'Code Friendly', desc: '100+ languages' },
                { icon: <Translate size={20} />, title: 'Multi-lingual', desc: '50+ languages' },
                { icon: <FileEarmarkText size={20} />, title: 'Smart Summaries', desc: 'Quick insights' }
              ].map((feature, idx) => (
                <div key={idx} className="col-md-6">
                  <motion.div 
                    className="feature-card p-3 border rounded-3"
                    whileHover={{ scale: 1.05, y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <span className="text-primary me-2">{feature.icon}</span>
                      <h6 className="mb-0 fw-bold">{feature.title}</h6>
                    </div>
                    <small className="text-muted">{feature.desc}</small>
                  </motion.div>
                </div>
              ))}
            </div>

            <h5 className="fw-bold mb-3">
              <Palette className="me-2 text-success" />
              Statistics
            </h5>
            <div className="row g-3 mb-4">
              {[
                { label: 'Total Chats', value: stats.totalChats, color: '#667eea' },
                { label: 'Messages', value: stats.totalMessages, color: '#764ba2' },
                { label: 'Storage', value: stats.storageUsed, color: '#f093fb' }
              ].map((stat, idx) => (
                <div key={idx} className="col-4">
                  <motion.div 
                    className="stat-card text-center p-3 rounded-3"
                    style={{ background: stat.color + '20' }}
                    whileHover={{ scale: 1.1 }}
                  >
                    <h3 className="fw-bold mb-0" style={{ color: stat.color }}>{stat.value}</h3>
                    <small className="text-muted">{stat.label}</small>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="primary" onClick={() => setShowInfo(false)}>
            <Heart className="me-2" /> Love GemTalk
          </Button>
          <Button variant="secondary" onClick={() => setShowInfo(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* Help Modal */}
      <Modal show={showHelp} onHide={() => setShowHelp(false)} centered size="lg">
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="gradient-text fw-bold">
            <QuestionCircle className="me-2" /> Help & Support
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <h5 className="fw-bold mb-3">Quick Help</h5>
          <p className="text-muted mb-4">
            For support, please email: support@gemtalk.com
          </p>
          <div className="text-center">
            <Button variant="primary" onClick={() => window.open('mailto:support@gemtalk.com')}>
              Contact Support
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="secondary" onClick={() => setShowHelp(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Settings Modal - Simplified with only Theme, Import, Export */}
      <Modal show={showSettings} onHide={() => setShowSettings(false)} size="lg" centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="gradient-text fw-bold">
            <Gear className="me-2" /> Settings
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Theme Settings */}
              <div className="mb-5">
                <h5 className="fw-bold mb-4 d-flex align-items-center">
                  <Palette className="me-2 text-primary" /> Theme Settings
                </h5>
                <Form>
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-bold">Theme Mode</Form.Label>
                    <div className="d-flex gap-3">
                      <Button 
                        variant={!settings.darkMode ? 'primary' : 'outline-primary'}
                        onClick={() => handleSettingChange('darkMode', false)}
                        className="d-flex align-items-center gap-2 flex-grow-1"
                      >
                        <Sun size={16} /> Light Mode
                      </Button>
                      <Button 
                        variant={settings.darkMode ? 'primary' : 'outline-primary'}
                        onClick={() => handleSettingChange('darkMode', true)}
                        className="d-flex align-items-center gap-2 flex-grow-1"
                      >
                        <Moon size={16} /> Dark Mode
                      </Button>
                    </div>
                  </Form.Group>
                </Form>
              </div>

              {/* Import/Export Section */}
              <div className="mb-5">
                <h5 className="fw-bold mb-4 d-flex align-items-center">
                  <Download className="me-2 text-success" /> Import / Export
                </h5>
                
                {importProgress > 0 && (
                  <ProgressBar 
                    now={importProgress} 
                    label={`${importProgress}%`} 
                    className="mb-4"
                    variant="primary"
                    animated
                  />
                )}

                {/* Storage Summary */}
                <div className="stats-summary mb-4 p-3 bg-light rounded-3">
                  <h6 className="fw-bold mb-3">Storage Summary</h6>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Total Chats:</span>
                    <span className="fw-bold">{stats.totalChats}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Total Messages:</span>
                    <span className="fw-bold">{stats.totalMessages}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Storage Used:</span>
                    <span className="fw-bold">{stats.storageUsed}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="data-actions d-grid gap-3">
                  {/* Export Chats */}
                  <Button variant="outline-primary" onClick={handleExportData} className="d-flex align-items-center justify-content-center py-3">
                    <Download className="me-2" size={18} /> Export All Chats
                  </Button>
                  
                  {/* Import Chats */}
                  <div>
                    <Button 
                      variant="outline-success" 
                      className="w-100 d-flex align-items-center justify-content-center py-3"
                      onClick={() => document.getElementById('import-data').click()}
                    >
                      <Upload className="me-2" size={18} /> Import Chats
                    </Button>
                    <Form.Control 
                      type="file" 
                      id="import-data" 
                      className="d-none" 
                      accept=".json"
                      onChange={handleImportData}
                    />
                  </div>

                  {/* Export Settings */}
                  <Button variant="outline-info" onClick={handleExportSettings} className="d-flex align-items-center justify-content-center py-3">
                    <Download className="me-2" size={18} /> Export Settings
                  </Button>
                  
                  {/* Import Settings */}
                  <div>
                    <Button 
                      variant="outline-warning" 
                      className="w-100 d-flex align-items-center justify-content-center py-3"
                      onClick={() => document.getElementById('import-settings').click()}
                    >
                      <Upload className="me-2" size={18} /> Import Settings
                    </Button>
                    <Form.Control 
                      type="file" 
                      id="import-settings" 
                      className="d-none" 
                      accept=".json"
                      onChange={handleImportSettings}
                    />
                  </div>

                  {/* Clear All Chats */}
                  <Button variant="outline-danger" onClick={handleClearAllData} className="d-flex align-items-center justify-content-center py-3">
                    <Trash className="me-2" size={18} /> Clear All Chats
                  </Button>

                  {/* Reset Settings */}
                  <Button variant="outline-secondary" onClick={handleResetSettings} className="d-flex align-items-center justify-content-center py-3">
                    <ArrowRepeat className="me-2" size={18} /> Reset All Settings
                  </Button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="secondary" onClick={() => setShowSettings(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Navbar;