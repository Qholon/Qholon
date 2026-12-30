import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Order {
  id: string;
  orderNumber: string;
  customer: string;
  orderDate: string;
  dueDate: string;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  items: number;
  notes: string;
}

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    orderNumber: '',
    customer: '',
    orderDate: '',
    dueDate: '',
    total: 0,
    status: 'PENDING' as Order['status'],
    items: 0,
    notes: '',
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const mockOrders: Order[] = [
        {
          id: '1',
          orderNumber: 'ORD-2024-001',
          customer: 'Acme Corp',
          orderDate: '2024-04-10',
          dueDate: '2024-04-25',
          total: 5250.00,
          status: 'SHIPPED',
          items: 12,
          notes: 'Standard order with rush delivery',
        },
        {
          id: '2',
          orderNumber: 'ORD-2024-002',
          customer: 'Tech Solutions',
          orderDate: '2024-04-15',
          dueDate: '2024-04-30',
          total: 8900.00,
          status: 'PROCESSING',
          items: 25,
          notes: 'Bulk order',
        },
        {
          id: '3',
          orderNumber: 'ORD-2024-003',
          customer: 'Fashion Plus',
          orderDate: '2024-04-20',
          dueDate: '2024-05-10',
          total: 3450.00,
          status: 'CONFIRMED',
          items: 8,
          notes: 'Seasonal inventory',
        },
      ];
      setOrders(mockOrders);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch orders' });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: 'secondary',
    CONFIRMED: 'info',
    PROCESSING: 'primary',
    SHIPPED: 'warning',
    DELIVERED: 'success',
    CANCELLED: 'danger',
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        setOrders(
          orders.map((order) => (order.id === editingId ? { ...order, ...formData } : order))
        );
        setMessage({ type: 'success', text: 'Order updated successfully' });
        setEditingId(null);
      } else {
        const newOrder: Order = {
          id: Math.random().toString(),
          ...formData,
        };
        setOrders([...orders, newOrder]);
        setMessage({ type: 'success', text: 'Order created successfully' });
      }
      setFormData({
        orderNumber: '',
        customer: '',
        orderDate: '',
        dueDate: '',
        total: 0,
        status: 'PENDING',
        items: 0,
        notes: '',
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save order' });
    }
  };

  const handleDelete = (id: string) => {
    setOrders(orders.filter((order) => order.id !== id));
    setMessage({ type: 'success', text: 'Order deleted' });
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">📋 Orders</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              orderNumber: '',
              customer: '',
              orderDate: '',
              dueDate: '',
              total: 0,
              status: 'PENDING',
              items: 0,
              notes: '',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New Order'}
        </Button>
      </div>

      {message && (
        <Alert variant={message.type} dismissible onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Order Number *</label>
                <Input
                  type="text"
                  value={formData.orderNumber}
                  onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Customer *</label>
                <Input
                  type="text"
                  value={formData.customer}
                  onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-3">
                <label className="form-label">Order Date *</label>
                <Input
                  type="date"
                  value={formData.orderDate}
                  onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Due Date *</label>
                <Input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Total ($) *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.total}
                  onChange={(e) => setFormData({ ...formData, total: parseFloat(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Number of Items *</label>
                <Input
                  type="number"
                  value={formData.items}
                  onChange={(e) => setFormData({ ...formData, items: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Status *</label>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                >
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </Select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Notes</label>
              <textarea
                className="form-control"
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              ></textarea>
            </div>

            <Button variant="primary" type="submit">
              {editingId ? 'Update Order' : 'Create Order'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <Input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <Alert variant="info">No orders found</Alert>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Due Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="fw-bold">{order.orderNumber}</td>
                  <td>{order.customer}</td>
                  <td>{order.orderDate}</td>
                  <td>{order.dueDate}</td>
                  <td>{order.items}</td>
                  <td>${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td>
                    <Badge bg={statusColors[order.status]}>{order.status}</Badge>
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(order.id);
                        setFormData(order);
                        setShowForm(true);
                      }}
                      className="me-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(order.id)}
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
