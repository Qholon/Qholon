import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  paymentTerms: string;
  rating: number;
}

export const SuppliersPage: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    status: 'ACTIVE' as Supplier['status'],
    paymentTerms: '',
    rating: 5,
  });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const mockSuppliers: Supplier[] = [
        {
          id: '1',
          name: 'TechCorp Supplies',
          email: 'contact@techcorp.com',
          phone: '+1-555-0100',
          address: '123 Tech Street',
          city: 'San Francisco',
          country: 'USA',
          status: 'ACTIVE',
          paymentTerms: 'Net 30',
          rating: 4.8,
        },
        {
          id: '2',
          name: 'Office Supplies Ltd',
          email: 'sales@officesupplies.com',
          phone: '+1-555-0101',
          address: '456 Office Ave',
          city: 'New York',
          country: 'USA',
          status: 'ACTIVE',
          paymentTerms: 'Net 15',
          rating: 4.5,
        },
        {
          id: '3',
          name: 'Global Electronics',
          email: 'procurement@globalelec.com',
          phone: '+1-555-0102',
          address: '789 Electronics Blvd',
          city: 'Los Angeles',
          country: 'USA',
          status: 'ACTIVE',
          paymentTerms: 'Net 45',
          rating: 4.3,
        },
        {
          id: '4',
          name: 'Premium Parts Co',
          email: 'info@premiumparts.com',
          phone: '+1-555-0103',
          address: '321 Parts Drive',
          city: 'Chicago',
          country: 'USA',
          status: 'PENDING',
          paymentTerms: 'Net 30',
          rating: 4.0,
        },
      ];
      setSuppliers(mockSuppliers);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch suppliers' });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    ACTIVE: 'success',
    INACTIVE: 'secondary',
    PENDING: 'warning',
  };

  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch =
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || supplier.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        setSuppliers(
          suppliers.map((supplier) =>
            supplier.id === editingId ? { ...supplier, ...formData } : supplier
          )
        );
        setMessage({ type: 'success', text: 'Supplier updated successfully' });
        setEditingId(null);
      } else {
        const newSupplier: Supplier = {
          id: Math.random().toString(),
          ...formData,
        };
        setSuppliers([...suppliers, newSupplier]);
        setMessage({ type: 'success', text: 'Supplier created successfully' });
      }
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        country: '',
        status: 'ACTIVE',
        paymentTerms: '',
        rating: 5,
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save supplier' });
    }
  };

  const handleDelete = (id: string) => {
    setSuppliers(suppliers.filter((supplier) => supplier.id !== id));
    setMessage({ type: 'success', text: 'Supplier deleted' });
  };

  const avgRating = suppliers.length > 0
    ? (suppliers.reduce((sum, s) => sum + s.rating, 0) / suppliers.length).toFixed(1)
    : 0;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">🚚 Suppliers</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              name: '',
              email: '',
              phone: '',
              address: '',
              city: '',
              country: '',
              status: 'ACTIVE',
              paymentTerms: '',
              rating: 5,
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New Supplier'}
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
            <p className="text-muted mb-1">Total Suppliers</p>
            <h4 className="fw-bold">{suppliers.length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Active Suppliers</p>
            <h4 className="fw-bold text-success">{suppliers.filter((s) => s.status === 'ACTIVE').length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Average Rating</p>
            <h4 className="fw-bold">⭐ {avgRating}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Pending</p>
            <h4 className="fw-bold text-warning">{suppliers.filter((s) => s.status === 'PENDING').length}</h4>
          </Card>
        </div>
      </div>

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Supplier Name *</label>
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
              <div className="col-md-6">
                <label className="form-label">Phone *</label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Payment Terms</label>
                <Input
                  type="text"
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-4">
                <label className="form-label">Address *</label>
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">City *</label>
                <Input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Country *</label>
                <Input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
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
              <div className="col-md-4">
                <label className="form-label">Rating (1-5)</label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <Button variant="primary" type="submit">
              {editingId ? 'Update Supplier' : 'Create Supplier'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <Input
            type="text"
            placeholder="Search suppliers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="PENDING">Pending</option>
          </Select>
        </div>
      </div>

      {filteredSuppliers.length === 0 ? (
        <Alert variant="info">No suppliers found</Alert>
      ) : (
        <div className="row g-3">
          {filteredSuppliers.map((supplier) => (
            <div key={supplier.id} className="col-lg-6">
              <Card>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold">{supplier.name}</h5>
                  <Badge bg={statusColors[supplier.status]}>{supplier.status}</Badge>
                </div>
                <p className="text-muted mb-2">⭐ {supplier.rating} / 5</p>
                <div className="mb-2">
                  <p className="mb-1">
                    <strong>Email:</strong> {supplier.email}
                  </p>
                  <p className="mb-1">
                    <strong>Phone:</strong> {supplier.phone}
                  </p>
                  <p className="mb-1">
                    <strong>Location:</strong> {supplier.city}, {supplier.country}
                  </p>
                  <p className="mb-1">
                    <strong>Payment Terms:</strong> {supplier.paymentTerms || 'TBD'}
                  </p>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingId(supplier.id);
                      setFormData(supplier);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(supplier.id)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
