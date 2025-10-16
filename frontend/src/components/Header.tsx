import React from 'react';
import { TodoStats } from '../services/api';

interface HeaderProps {
  stats: TodoStats | null;
}

const Header: React.FC<HeaderProps> = ({ stats }) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-text">
          <h1>Todo App</h1>
          <p>Organize your tasks efficiently with our PERN stack todo application</p>
        </div>
        
        {stats && (
          <div className="stats-container">
            <div className="stat-item">
              <span className="stat-number">{stats.total}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{stats.pending}</span>
              <span className="stat-label">Pending</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{stats.completed}</span>
              <span className="stat-label">Completed</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{stats.byPriority.high}</span>
              <span className="stat-label">High Priority</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;