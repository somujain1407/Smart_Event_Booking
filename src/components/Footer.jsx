import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-cardAdmin border-t border-primary/10 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <div className="flex items-center space-x-2">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            EventFlow
          </span>
        </div>
        
        <div className="flex space-x-6">
          <Link to="/" className="text-textSecondary hover:text-primary transition-colors text-sm">
            Home
          </Link>
          <Link to="/events" className="text-textSecondary hover:text-primary transition-colors text-sm">
            Events
          </Link>
          <Link to="/admin" className="text-textSecondary hover:text-primary transition-colors text-sm">
            Admin
          </Link>
        </div>
        
        <div className="text-textSecondary text-sm">
          &copy; {new Date().getFullYear()} EventFlow. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
