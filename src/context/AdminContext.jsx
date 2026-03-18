import React, { createContext, useState, useEffect } from 'react';

export const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('adminKey');
    if (key) {
      setIsAdmin(true);
    }
  }, []);

  const loginAdmin = (key) => {
    localStorage.setItem('adminKey', key);
    setIsAdmin(true);
  };

  const logoutAdmin = () => {
    localStorage.removeItem('adminKey');
    setIsAdmin(false);
  };

  return (
    <AdminContext.Provider value={{ isAdmin, loginAdmin, logoutAdmin }}>
      {children}
    </AdminContext.Provider>
  );
};
