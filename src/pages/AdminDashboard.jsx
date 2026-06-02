import React, { useState, useEffect } from 'react';
import {
  Grid,
  Column,
  Form,
  PasswordInput,
  Button,
  Theme,
  Tile,
  DataTable,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  InlineNotification,
} from '@carbon/react';
import { Renew, Download, Logout } from '@carbon/icons-react';
import './AdminDashboard.scss';

function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [stats, setStats] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboard();
      const interval = setInterval(loadDashboard, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, adminPassword]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const response = await fetch('/api/feedback/stats', {
        headers: {
          'X-Admin-Password': password,
        },
      });

      if (response.ok) {
        setAdminPassword(password);
        setIsAuthenticated(true);
        setPassword('');
      } else {
        setLoginError('Invalid password');
      }
    } catch (error) {
      setLoginError('Connection error. Please try again.');
    }
  };

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const [statsResponse, feedbackResponse] = await Promise.all([
        fetch('/api/feedback/stats', {
          headers: { 'X-Admin-Password': adminPassword },
        }),
        fetch('/api/feedback', {
          headers: { 'X-Admin-Password': adminPassword },
        }),
      ]);

      if (statsResponse.ok && feedbackResponse.ok) {
        const statsData = await statsResponse.json();
        const feedbackData = await feedbackResponse.json();
        setStats(statsData.data);
        setFeedback(feedbackData.data);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (format) => {
    try {
      const response = await fetch(`/api/feedback/export/${format}`, {
        headers: { 'X-Admin-Password': adminPassword },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `feedback-${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAdminPassword('');
    setStats(null);
    setFeedback([]);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const headers = [
    { key: 'rating', header: 'Rating' },
    { key: 'comment', header: 'Comment' },
    { key: 'timestamp', header: 'Time' },
  ];

  const rows = feedback.map((item, index) => ({
    id: String(index),
    rating: '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating),
    comment: item.comment || 'No comment',
    timestamp: formatTime(item.timestamp),
  }));

  if (!isAuthenticated) {
    return (
      <Theme theme="g10">
        <div className="admin-login-page">
          <Grid>
            <Column sm={4} md={8} lg={{ span: 6, offset: 5 }}>
              <div className="login-card">
                <h2>Admin Login</h2>
                {loginError && (
                  <InlineNotification
                    kind="error"
                    title="Login failed"
                    subtitle={loginError}
                    lowContrast
                    hideCloseButton
                  />
                )}
                <Form onSubmit={handleLogin}>
                  <PasswordInput
                    id="password"
                    labelText="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button type="submit" className="login-button">
                    Login
                  </Button>
                </Form>
              </div>
            </Column>
          </Grid>
        </div>
      </Theme>
    );
  }

  return (
    <Theme theme="g10">
      <div className="admin-dashboard-page">
        <Grid className="dashboard-container">
          <Column sm={4} md={8} lg={16}>
            <div className="dashboard-header">
              <div>
                <h1>Feedback Dashboard</h1>
                <p>Bob Workshop - i-UG i-Power Event</p>
              </div>
              <div className="header-actions">
                <Button
                  kind="ghost"
                  renderIcon={Renew}
                  onClick={loadDashboard}
                  disabled={isLoading}
                >
                  Refresh
                </Button>
                <Button
                  kind="ghost"
                  renderIcon={Logout}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            </div>
          </Column>

          <Column sm={4} md={4} lg={5}>
            <Tile className="stat-tile">
              <h3>Total Responses</h3>
              <div className="stat-value">{stats?.total || 0}</div>
            </Tile>
          </Column>

          <Column sm={4} md={4} lg={5}>
            <Tile className="stat-tile">
              <h3>Average Rating</h3>
              <div className="stat-value rating">
                {stats?.total > 0 ? `${stats.average} ★` : '0.0 ★'}
              </div>
            </Tile>
          </Column>

          <Column sm={4} md={8} lg={6}>
            <Tile className="stat-tile distribution-tile">
              <h3>Rating Distribution</h3>
              <div className="distribution">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = stats?.distribution[rating] || 0;
                  const percentage =
                    stats?.total > 0 ? (count / stats.total) * 100 : 0;
                  return (
                    <div key={rating} className="distribution-item">
                      <span className="distribution-label">{rating}★</span>
                      <div className="distribution-bar">
                        <div
                          className="distribution-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="distribution-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            </Tile>
          </Column>

          <Column sm={4} md={8} lg={16}>
            <div className="actions-bar">
              <Button
                kind="primary"
                renderIcon={Download}
                onClick={() => handleExport('csv')}
              >
                Export CSV
              </Button>
              <Button
                kind="secondary"
                renderIcon={Download}
                onClick={() => handleExport('json')}
              >
                Export JSON
              </Button>
            </div>
          </Column>

          <Column sm={4} md={8} lg={16}>
            <DataTable rows={rows} headers={headers}>
              {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
                <TableContainer title="Recent Feedback">
                  <Table {...getTableProps()}>
                    <TableHead>
                      <TableRow>
                        {headers.map((header) => (
                          <TableHeader key={header.key} {...getHeaderProps({ header })}>
                            {header.header}
                          </TableHeader>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rows.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={headers.length}>
                            <div className="no-feedback">No feedback yet</div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        rows.map((row) => (
                          <TableRow key={row.id} {...getRowProps({ row })}>
                            {row.cells.map((cell) => (
                              <TableCell key={cell.id}>{cell.value}</TableCell>
                            ))}
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </DataTable>
          </Column>
        </Grid>
      </div>
    </Theme>
  );
}

export default AdminDashboard;

// Made with Bob
