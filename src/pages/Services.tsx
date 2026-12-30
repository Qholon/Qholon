import React, { useEffect, useState } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Service {
  id: string;
  name: string;
  code: string;
  category: string;
  price: number;
  billingType: 'HOURLY' | 'FIXED' | 'RETAINER';
  status: 'ACTIVE' | 'DRAFT' | 'INACTIVE';
  owner: string;
  description: string;
}

const emptyServiceForm = {
  name: '',
  code: '',
  category: '',
  price: 0,
  billingType: 'FIXED' as Service['billingType'],
  status: 'ACTIVE' as Service['status'],
  owner: '',
  description: '',
};

export const ServicesPage: React.FC = () => {
  const api = useApi();
  const [services, setServices] = useState<Service[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyServiceForm);

  useEffect(() => {
    fetchServices();
  }, []);

  const normalizeService = (service: Service): Service => ({
    ...service,
    price: Number(service.price),
  });

  const fetchServices = async () => {
    try {
      setLoading(true);
      const data = await api.get<Service[]>('/services');
      setServices(data.map(normalizeService));
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch services' });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<Service['status'], 'success' | 'secondary' | 'warning'> = {
    ACTIVE: 'success',
    DRAFT: 'warning',
    INACTIVE: 'secondary',
  };

  const filteredServices = services.filter((service) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      service.name.toLowerCase().includes(search) ||
      service.code.toLowerCase().includes(search) ||
      service.category.toLowerCase().includes(search);
    const matchesStatus = !filterStatus || service.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const resetForm = () => {
    setFormData(emptyServiceForm);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveService();
  };

  const saveService = async () => {
    try {
    if (editingId) {
      const updated = await api.put<Service>(`/services/${editingId}`, formData);
      setServices(services.map((service) => (service.id === editingId ? normalizeService(updated) : service)));
      setMessage({ type: 'success', text: 'Service updated successfully' });
    } else {
      const created = await api.post<Service>('/services', formData);
      setServices([normalizeService(created), ...services]);
      setMessage({ type: 'success', text: 'Service created successfully' });
    }

    resetForm();
    setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save service' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/services/${id}`);
      setServices(services.filter((service) => service.id !== id));
      setMessage({ type: 'success', text: 'Service deleted' });
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to delete service' });
    }
  };

  const activeServices = services.filter((service) => service.status === 'ACTIVE').length;
  const retainerRevenue = services
    .filter((service) => service.billingType === 'RETAINER' && service.status === 'ACTIVE')
    .reduce((sum, service) => sum + service.price, 0);
  const averagePrice = services.length
    ? services.reduce((sum, service) => sum + service.price, 0) / services.length
    : 0;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">Services</h1>
        <Button
          variant="primary"
          onClick={() => {
            if (!showForm) resetForm();
            setShowForm(!showForm);
          }}
        >
          {showForm ? 'Cancel' : '+ New Service'}
        </Button>
      </div>

      {message && (
        <Alert variant={message.type} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Total Services</p>
            <h4 className="fw-bold">{services.length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Active Services</p>
            <h4 className="fw-bold text-success">{activeServices}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Retainer Revenue</p>
            <h4 className="fw-bold">${retainerRevenue.toLocaleString()}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Average Price</p>
            <h4 className="fw-bold">${averagePrice.toLocaleString('en-US', { maximumFractionDigits: 0 })}</h4>
          </Card>
        </div>
      </div>

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Service Name *</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Service Code *</label>
                <Input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-3">
                <label className="form-label">Category *</label>
                <Input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Price *</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Billing Type *</label>
                <Select
                  value={formData.billingType}
                  onChange={(e) => setFormData({ ...formData, billingType: e.target.value as Service['billingType'] })}
                >
                  <option value="FIXED">Fixed</option>
                  <option value="HOURLY">Hourly</option>
                  <option value="RETAINER">Retainer</option>
                </Select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Status *</label>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as Service['status'] })}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DRAFT">Draft</option>
                  <option value="INACTIVE">Inactive</option>
                </Select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Owner</label>
              <Input
                type="text"
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <Button variant="primary" type="submit">
              {editingId ? 'Update Service' : 'Create Service'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <Input
            type="text"
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DRAFT">Draft</option>
            <option value="INACTIVE">Inactive</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <Alert variant="info">Loading services...</Alert>
      ) : filteredServices.length === 0 ? (
        <Alert variant="info">No services found</Alert>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Category</th>
                <th>Price</th>
                <th>Billing</th>
                <th>Status</th>
                <th>Owner</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((service) => (
                <tr key={service.id}>
                  <td>
                    <div className="fw-bold">{service.name}</div>
                    <small className="text-muted">{service.description}</small>
                  </td>
                  <td>{service.code}</td>
                  <td>{service.category}</td>
                  <td>${service.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td>{service.billingType}</td>
                  <td>
                    <Badge variant={statusColors[service.status]}>{service.status}</Badge>
                  </td>
                  <td>{service.owner || 'Unassigned'}</td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      className="me-1"
                      onClick={() => {
                        setEditingId(service.id);
                        setFormData({
                          name: service.name,
                          code: service.code,
                          category: service.category,
                          price: service.price,
                          billingType: service.billingType,
                          status: service.status,
                          owner: service.owner,
                          description: service.description,
                        });
                        setShowForm(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(service.id)}>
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
