import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'SALES' | 'SUPPORT' | 'VIEWER';
  department: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  joinDate: string;
  lastLogin: string;
}

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'VIEWER' as User['role'],
    department: '',
    status: 'ACTIVE' as User['status'],
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const mockUsers: User[] = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john.doe@company.com',
          role: 'ADMIN',
          department: 'Management',
          status: 'ACTIVE',
          joinDate: '2023-01-15',
          lastLogin: '2024-04-20 10:30',
        },
        {
          id: '2',
          name: 'Jane Smith',
          email: 'jane.smith@company.com',
          role: 'MANAGER',
          department: 'Sales',
          status: 'ACTIVE',
          joinDate: '2023-03-20',
          lastLogin: '2024-04-20 09:15',
        },
        {
          id: '3',
          name: 'Mike Johnson',
          email: 'mike.johnson@company.com',
          role: 'SALES',
          department: 'Sales',
          status: 'ACTIVE',
          joinDate: '2023-06-10',
          lastLogin: '2024-04-19 16:45',
        },
        {
          id: '4',
          name: 'Sarah Williams',
          email: 'sarah.williams@company.com',
          role: 'SUPPORT',
          department: 'Customer Support',
          status: 'ACTIVE',
          joinDate: '2023-09-01',
          lastLogin: '2024-04-20 08:20',
        },
        {
          id: '5',
          name: 'David Brown',
          email: 'david.brown@company.com',
          role: 'VIEWER',
          department: 'Finance',
          status: 'PENDING',
          joinDate: '2024-04-18',
          lastLogin: 'Never',
        },
      ];
      setUsers(mockUsers);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch users' });
    } finally {
      setLoading(false);
    }
  };

  const roleColors: Record<string, string> = {
    ADMIN: 'danger',
    MANAGER: 'warning',
    SALES: 'success',
    SUPPORT: 'info',
    VIEWER: 'secondary',
  };

  const statusColors: Record<string, string> = {
    ACTIVE: 'success',
    INACTIVE: 'secondary',
    PENDING: 'warning',
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !filterRole || user.role === filterRole;
    const matchesStatus = !filterStatus || user.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        setUsers(
          users.map((user) =>
            user.id === editingId
              ? {
                  ...user,
                  ...formData,
                  lastLogin: user.lastLogin,
                }
              : user
          )
        );
        setMessage({ type: 'success', text: 'User updated successfully' });
        setEditingId(null);
      } else {
        const newUser: User = {
          id: Math.random().toString(),
          ...formData,
          joinDate: new Date().toISOString().split('T')[0],
          lastLogin: 'Never',
        };
        setUsers([...users, newUser]);
        setMessage({ type: 'success', text: 'User created successfully' });
      }
      setFormData({
        name: '',
        email: '',
        role: 'VIEWER',
        department: '',
        status: 'ACTIVE',
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save user' });
    }
  };

  const handleDelete = (id: string) => {
    setUsers(users.filter((user) => user.id !== id));
    setMessage({ type: 'success', text: 'User deleted' });
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">👤 Users</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              name: '',
              email: '',
              role: 'VIEWER',
              department: '',
              status: 'ACTIVE',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New User'}
        </Button>
      </div>

      {message && (
        <Alert variant={message.type} dismissible onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Total Users</p>
            <h4 className="fw-bold">{users.length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Active Users</p>
            <h4 className="fw-bold text-success">{users.filter((u) => u.status === 'ACTIVE').length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Admins</p>
            <h4 className="fw-bold text-danger">{users.filter((u) => u.role === 'ADMIN').length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Pending Invites</p>
            <h4 className="fw-bold text-warning">{users.filter((u) => u.status === 'PENDING').length}</h4>
          </Card>
        </div>
      </div>

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Full Name *</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email *</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-4">
                <label className="form-label">Role *</label>
                <Select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                >
                  <option value="VIEWER">Viewer</option>
                  <option value="SALES">Sales</option>
                  <option value="SUPPORT">Support</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </Select>
              </div>
              <div className="col-md-4">
                <label className="form-label">Department *</label>
                <Input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Status *</label>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="PENDING">Pending</option>
                </Select>
              </div>
            </div>

            <Button variant="primary" type="submit">
              {editingId ? 'Update User' : 'Create User'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-4">
          <Input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <Select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="MANAGER">Manager</option>
            <option value="SALES">Sales</option>
            <option value="SUPPORT">Support</option>
            <option value="VIEWER">Viewer</option>
          </Select>
        </div>
        <div className="col-md-4">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="PENDING">Pending</option>
          </Select>
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <Alert variant="info">No users found</Alert>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Join Date</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="fw-bold">{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={roleColors[user.role]}>{user.role}</Badge>
                  </td>
                  <td>{user.department}</td>
                  <td>
                    <Badge bg={statusColors[user.status]}>{user.status}</Badge>
                  </td>
                  <td>{user.joinDate}</td>
                  <td>
                    <span className={user.lastLogin === 'Never' ? 'text-muted' : ''}>
                      {user.lastLogin}
                    </span>
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(user.id);
                        setFormData(user);
                        setShowForm(true);
                      }}
                      className="me-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(user.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
