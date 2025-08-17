import React, { useState, useMemo } from 'react';
import './Balance.css';
import StatisticsCharts from '../components/StatisticsCharts';

const Balance = ({ users }) => {
  const [searchId, setSearchId] = useState('');
  const [foundUser, setFoundUser] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');

  const handleSearch = () => {
    if (!searchId) {
      setErrorMessage('Please enter a User ID');
      setFoundUser(null);
      return;
    }

    const user = users.find(u => u.id === searchId);

    if (user) {
      setFoundUser(user);
      setErrorMessage('');
    } else {
      setFoundUser(null);
      setErrorMessage('User ID not found. Please check the ID and try again.');
    }
  };

  const roleStats = useMemo(() => {
    const roles = {};
    users.forEach(user => {
      if (!roles[user.role]) {
        roles[user.role] = { count: 0, totalBalance: 0 };
      }
      roles[user.role].count++;
      roles[user.role].totalBalance += user.balance;
    });
    return roles;
  }, [users]);

  const filteredUsers = useMemo(() => {
    if (selectedRole === 'all') return users;
    return users.filter(user => user.role === selectedRole);
  }, [users, selectedRole]);

  return (
    <div className="balance-page">
      <div className="balance-container">
        <div className="balance-header">
          <h1>Balance Checker</h1>
          <p>Check the token balance of any user on the network</p>
        </div>

        <div className="search-section">
          <input
            type="text"
            placeholder="Enter User ID to check balance"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="search-input"
          />
          <button onClick={handleSearch} className="search-button">
            Check Balance
          </button>
        </div>

        {errorMessage && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}

        {foundUser && (
          <div className="user-balance-card">
            <div className="user-info">
              <h4>{foundUser.name}</h4>
              <p className="user-id">{foundUser.id}</p>
              <div className="user-details">
                <span className="user-role">{foundUser.role}</span>
                <span className="user-joined">Joined {foundUser.joined}</span>
              </div>
            </div>
            <div className="balance-info">
              <span className="balance-amount">{foundUser.balance.toLocaleString()}</span>
              <span className="balance-currency">EDU</span>
            </div>
          </div>
        )}
        
        {/* Role Statistics */}
        <div className="role-statistics">
          <h2>📊 Role Statistics</h2>
          <div className="role-stats-grid">
            {Object.entries(roleStats).map(([role, stats]) => (
              <div key={role} className="role-stat-card">
                <h3>{role}s</h3>
                <div className="stat-value">{stats.count} users</div>
                <div className="stat-balance">{stats.totalBalance.toLocaleString()} EDU total</div>
                <div className="stat-average">{Math.round(stats.totalBalance / stats.count)} EDU avg</div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Interactive Charts */}
        <StatisticsCharts users={users} roleStats={roleStats} />
        
        {/* User List by Role */}
        <div className="users-by-role">
          <div className="section-header">
            <h2>👥 Users by Role</h2>
            <select 
              value={selectedRole} 
              onChange={(e) => setSelectedRole(e.target.value)}
              className="role-filter"
            >
              <option value="all">All Roles</option>
              {Object.keys(roleStats).map(role => (
                <option key={role} value={role}>{role}s</option>
              ))}
            </select>
          </div>
          
          <div className="users-grid">
            {filteredUsers.map(user => (
              <div key={user.id} className="user-mini-card">
                <div className="user-mini-info">
                  <h4>{user.name}</h4>
                  <p className="mini-role">{user.role}</p>
                </div>
                <div className="user-mini-balance">{user.balance.toLocaleString()} EDU</div>
                <button 
                  onClick={() => setSearchId(user.id)}
                  className="quick-check-btn"
                >
                  Quick Check
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Balance;

