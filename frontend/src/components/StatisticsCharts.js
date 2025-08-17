import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import './StatisticsCharts.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const StatisticsCharts = ({ users, roleStats }) => {
  // Prepare data for role distribution chart (Doughnut)
  const roleDistributionData = {
    labels: Object.keys(roleStats),
    datasets: [
      {
        data: Object.values(roleStats).map(stat => stat.count),
        backgroundColor: [
          '#667eea',
          '#764ba2',
          '#00ffcc',
          '#ff0066',
          '#74b9ff',
          '#0984e3',
          '#fd79a8',
          '#e17055'
        ],
        borderColor: [
          '#667eea',
          '#764ba2',
          '#00ffcc',
          '#ff0066',
          '#74b9ff',
          '#0984e3',
          '#fd79a8',
          '#e17055'
        ],
        borderWidth: 2,
        hoverBackgroundColor: [
          '#7c8bf0',
          '#8459b8',
          '#1affdd',
          '#ff1a7a',
          '#89c4ff',
          '#2a95f0',
          '#ff8fbf',
          '#eb8c6e'
        ]
      }
    ]
  };

  // Prepare data for balance distribution chart (Bar)
  const balanceDistributionData = {
    labels: Object.keys(roleStats),
    datasets: [
      {
        label: 'Total Balance',
        data: Object.values(roleStats).map(stat => stat.totalBalance),
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: '#667eea',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
      {
        label: 'Average Balance',
        data: Object.values(roleStats).map(stat => Math.round(stat.totalBalance / stat.count)),
        backgroundColor: 'rgba(0, 255, 204, 0.6)',
        borderColor: '#00ffcc',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }
    ]
  };

  // Prepare data for user balance trend (Line)
  const sortedUsers = [...users].sort((a, b) => new Date(a.joined) - new Date(b.joined));
  const userBalanceTrendData = {
    labels: sortedUsers.map(user => user.name),
    datasets: [
      {
        label: 'User Balances',
        data: sortedUsers.map(user => user.balance),
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        tension: 0.4,
        fill: true,
      }
    ]
  };

  // Chart options
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#2d3436',
          font: {
            size: 12,
            weight: 600
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(45, 52, 54, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#667eea',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      }
    }
  };

  const doughnutOptions = {
    ...commonOptions,
    plugins: {
      ...commonOptions.plugins,
      legend: {
        ...commonOptions.plugins.legend,
        position: 'bottom',
      }
    },
    cutout: '60%',
  };

  const barOptions = {
    ...commonOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#636e72',
          font: {
            size: 11
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#636e72',
          font: {
            size: 11
          }
        }
      }
    }
  };

  const lineOptions = {
    ...commonOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(102, 126, 234, 0.1)',
        },
        ticks: {
          color: '#636e72',
          font: {
            size: 11
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#636e72',
          font: {
            size: 10
          },
          maxRotation: 45
        }
      }
    }
  };

  return (
    <div className="statistics-charts">
      <div className="charts-header">
        <h2>📈 Statistics Visualization</h2>
        <p>Interactive charts showing network data and user distribution</p>
      </div>

      <div className="charts-grid">
        {/* Role Distribution Chart */}
        <div className="chart-container">
          <div className="chart-title">
            <h3>👥 User Role Distribution</h3>
            <p>Number of users by role</p>
          </div>
          <div className="chart-wrapper">
            <Doughnut data={roleDistributionData} options={doughnutOptions} />
          </div>
        </div>

        {/* Balance Distribution Chart */}
        <div className="chart-container">
          <div className="chart-title">
            <h3>💰 Balance Distribution by Role</h3>
            <p>Total and average balances per role</p>
          </div>
          <div className="chart-wrapper">
            <Bar data={balanceDistributionData} options={barOptions} />
          </div>
        </div>

        {/* User Balance Trend Chart */}
        <div className="chart-container full-width">
          <div className="chart-title">
            <h3>📊 Individual User Balances</h3>
            <p>Balance comparison across all users (ordered by join date)</p>
          </div>
          <div className="chart-wrapper">
            <Line data={userBalanceTrendData} options={lineOptions} />
          </div>
        </div>
      </div>

      {/* Chart Insights */}
      <div className="chart-insights">
        <h3>💡 Key Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-icon">🏆</div>
            <div className="insight-content">
              <h4>Top Role by Balance</h4>
              <p>
                {Object.entries(roleStats).reduce((max, [role, stats]) => 
                  stats.totalBalance > max.balance ? { role, balance: stats.totalBalance } : max, 
                  { role: '', balance: 0 }
                ).role}s hold the highest total balance
              </p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">📈</div>
            <div className="insight-content">
              <h4>Richest User</h4>
              <p>
                {users.reduce((max, user) => user.balance > max.balance ? user : max, { name: '', balance: 0 }).name} 
                ({users.reduce((max, user) => user.balance > max.balance ? user : max, { balance: 0 }).balance.toLocaleString()} EDU)
              </p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">⚖️</div>
            <div className="insight-content">
              <h4>Network Average</h4>
              <p>
                {Math.round(users.reduce((sum, user) => sum + user.balance, 0) / users.length).toLocaleString()} EDU per user
              </p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">🌍</div>
            <div className="insight-content">
              <h4>Total Supply</h4>
              <p>
                {users.reduce((sum, user) => sum + user.balance, 0).toLocaleString()} EDU tokens in circulation
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsCharts;
