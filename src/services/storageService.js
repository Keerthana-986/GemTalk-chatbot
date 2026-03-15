// Storage service for managing chat history

const STORAGE_KEY = 'gemtalk_chat_history';

// Get all chats
export const getChats = () => {
  try {
    const chats = localStorage.getItem(STORAGE_KEY);
    return chats ? JSON.parse(chats) : [];
  } catch (error) {
    console.error('Error loading chats:', error);
    return [];
  }
};

// Save chat to localStorage
export const saveChat = (chat) => {
  try {
    const chats = getChats();
    const existingIndex = chats.findIndex(c => c.id === chat.id);
    
    if (existingIndex >= 0) {
      chats[existingIndex] = { ...chats[existingIndex], ...chat };
    } else {
      chats.push(chat);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    return chat;
  } catch (error) {
    console.error('Error saving chat:', error);
    return null;
  }
};

// Get single chat by ID
export const getChatById = (chatId) => {
  try {
    const chats = getChats();
    return chats.find(chat => chat.id === chatId) || null;
  } catch (error) {
    console.error('Error loading chat:', error);
    return null;
  }
};

// Delete chat by ID
export const deleteChat = (chatId) => {
  try {
    const chats = getChats();
    const filteredChats = chats.filter(chat => chat.id !== chatId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredChats));
    return true;
  } catch (error) {
    console.error('Error deleting chat:', error);
    return false;
  }
};

// Update chat title (first message)
export const updateChatTitle = (chatId, messages) => {
  if (!messages || messages.length === 0) return;
  
  try {
    const chats = getChats();
    const chatIndex = chats.findIndex(c => c.id === chatId);
    
    if (chatIndex >= 0) {
      // Get first user message as title
      const firstUserMessage = messages.find(m => m.sender === 'user');
      if (firstUserMessage) {
        const title = firstUserMessage.text.substring(0, 50) + (firstUserMessage.text.length > 50 ? '...' : '');
        chats[chatIndex].title = title;
        chats[chatIndex].lastUpdated = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
      }
    }
  } catch (error) {
    console.error('Error updating chat title:', error);
  }
};

// Create new chat
export const createNewChat = () => {
  const newChat = {
    id: Date.now().toString(),
    title: 'New Conversation',
    messages: [],
    createdAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString()
  };
  
  saveChat(newChat);
  return newChat;
};

// Search chats by title or content
export const searchChats = (query) => {
  if (!query || !query.trim()) return getChats();
  
  try {
    const chats = getChats();
    const lowercaseQuery = query.toLowerCase().trim();
    
    return chats.filter(chat => {
      // Search in title
      if (chat.title && chat.title.toLowerCase().includes(lowercaseQuery)) return true;
      
      // Search in messages
      if (chat.messages && chat.messages.length > 0) {
        return chat.messages.some(msg => 
          msg.text && msg.text.toLowerCase().includes(lowercaseQuery)
        );
      }
      
      return false;
    });
  } catch (error) {
    console.error('Error searching chats:', error);
    return [];
  }
};

// Clear all chats
export const clearAllChats = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing chats:', error);
    return false;
  }
};

// Export all chats as JSON
export const exportChats = () => {
  const chats = getChats();
  const dataStr = JSON.stringify(chats, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `gemtalk-chats-${new Date().toISOString().split('T')[0]}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
};

// Import chats from JSON file
export const importChats = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const chats = JSON.parse(e.target.result);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
        resolve(chats);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};