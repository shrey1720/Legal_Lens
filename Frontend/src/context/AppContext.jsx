
import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [currentFile, setCurrentFile] = useState(null); // To store the name of the uploaded file

  const addMessage = (message) => {
    setMessages((prevMessages) => [...prevMessages, message]);
  };

  const updateMessage = (id, newContent) => {
    setMessages((prevMessages) =>
      prevMessages.map((msg) =>
        msg.id === id ? { ...msg, ...newContent, loading: false } : msg
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        messages,
        setMessages,
        addMessage,
        updateMessage,
        currentFile,
        setCurrentFile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  return useContext(AppContext);
};
