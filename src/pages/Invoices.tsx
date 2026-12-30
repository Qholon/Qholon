import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Invoice {
  id: string;
  invoiceNumber: string;
  customer: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  status: 'DRAFT' | 'SENT' | 'VIEWED' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  description: string;
}

export const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    invoiceNumber: '',
    customer: '',
    issueDate: '',
    dueDate: '',
    amount: 0,
    paidAmount: 0,
    status: 'DRAFT' as Invoice['status'],
    description: '',
  });

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const mockInvoices: Invoice[] = [
        {
          id: '1',
          invoiceNumber: 'INV-2024-001',
          customer: 'Acme Corp',
          issueDate: '2024-03-15',
          dueDate: '2024-04-15',
          amount: 5500.00,
          paidAmount: 5500.00,
          status: 'PAID',
          description: 'Services rendered March 2024',
        },
        {
          id: '2',
          invoiceNumber: 'INV-2024-002',
          customer: 'Tech Solutions',
          issueDate: '2024-04-01',
          dueDate: '2024-05-01',
          amount: 8200.00,
          paidAmount: 0,
          status: 'SENT',
          description: 'Consulting services',
        },
        {
          id: '3',
          invoiceNumber: 'INV-2024-003',
          customer: 'Fashion Plus',
          issueDate: '2024-03-20',
          dueDate: '2024-04-20',
          amount: 3200.00,
          paidAmount: 1600.00,
          status: 'PARTIAL',
          description: 'Monthly supplies',
        },
        {
          id: '4',
          invoiceNumber: 'INV-2024-004',
          customer: 'Digital Solutions',
          issueDate: '2024-02-15',
          dueDate: '2024-03-15',
          amount: 4500.00,
          paidAmount: 0,
          status: 'OVERDUE',
          description: 'Software license',
        },
      ];
      setInvoices(mockInvoices);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch invoices' });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    DRAFT: 'secondary',
    SENT: 'info',
    VIEWED: 'primary',
    PARTIAL: 'warning',
    PAID: 'success',
    OVERDUE: 'danger',
    CANCELLED: 'dark',
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || invoice.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        setInvoices(
          invoices.map((invoice) =>
            invoice.id === editingId ? { ...invoice, ...formData } : invoice
          )
        );
        setMessage({ type: 'success', text: 'Invoice updated successfully' });
        setEditingId(null);
      } else {
        const newInvoice: Invoice = {
          id: Math.random().toString(),
          ...formData,
        };
        setInvoices([...invoices, newInvoice]);
        setMessage({ type: 'success', text: 'Invoice created successfully' });
      }
      setFormData({
        invoiceNumber: '',
        customer: '',
        issueDate: '',
        dueDate: '',
        amount: 0,
        paidAmount: 0,
        status: 'DRAFT',
        description: '',
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save invoice' });
    }
  };

  const handleDelete = (id: string) => {
    setInvoices(invoices.filter((invoice) => invoice.id !== id));
    setMessage({ type: 'success', text: 'Invoice deleted' });
  };

  const totalAmount = filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalPaid = filteredInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const outstandingAmount = totalAmount - totalPaid;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">💰 Invoices</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              invoiceNumber: '',
              customer: '',
              issueDate: '',
              dueDate: '',
              amount: 0,
              paidAmount: 0,
              status: 'DRAFT',
              description: '',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New Invoice'}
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
            <p className="text-muted mb-1">Total Amount</p>
            <h4 className="fw-bold">${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Total Paid</p>
            <h4 className="fw-bold text-success">${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Outstanding</p>
            <h4 className="fw-bold text-warning">${outstandingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Total Invoices</p>
            <h4 className="fw-bold">{filteredInvoices.length}</h4>
          </Card>
        </div>
      </div>

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Invoice Number *</label>
                <Input
                  type="text"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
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
                <label className="form-label">Issue Date *</label>
                <Input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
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
                <label className="form-label">Amount ($) *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Paid Amount ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.paidAmount}
                  onChange={(e) => setFormData({ ...formData, paidAmount: parseFloat(e.target.value) })}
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
                  <option value="DRAFT">Draft</option>
                  <option value="SENT">Sent</option>
                  <option value="VIEWED">Viewed</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="PAID">Paid</option>
                  <option value="OVERDUE">Overdue</option>
                  <option value="CANCELLED">Cancelled</option>
                </Select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>

            <Button variant="primary" type="submit">
              {editingId ? 'Update Invoice' : 'Create Invoice'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <Input
            type="text"
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent</option>
            <option value="VIEWED">Viewed</option>
            <option value="PARTIAL">Partial</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <Alert variant="info">No invoices found</Alert>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Paid</th>
                <th>Outstanding</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="fw-bold">{invoice.invoiceNumber}</td>
                  <td>{invoice.customer}</td>
                  <td>{invoice.issueDate}</td>
                  <td>{invoice.dueDate}</td>
                  <td>${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td>${invoice.paidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td>${(invoice.amount - invoice.paidAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td>
                    <Badge bg={statusColors[invoice.status]}>{invoice.status}</Badge>
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(invoice.id);
                        setFormData(invoice);
                        setShowForm(true);
                      }}
                      className="me-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(invoice.id)}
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
