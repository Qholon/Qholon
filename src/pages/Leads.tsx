import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  leadScore: number;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'NOT_QUALIFIED' | 'NURTURING';
  source: string;
  assignedTo: string;
}

export const LeadsPage: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    source: 'WEBSITE',
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const mockLeads: Lead[] = [
        {
          id: '1',
          firstName: 'Alice',
          lastName: 'Johnson',
          email: 'alice@example.com',
          company: 'Tech Startup',
          leadScore: 95,
          status: 'QUALIFIED',
          source: 'WEBSITE',
          assignedTo: 'John Doe',
        },
        {
          id: '2',
          firstName: 'Bob',
          lastName: 'Smith',
          email: 'bob@example.com',
          company: 'Enterprise Inc',
          leadScore: 78,
          status: 'CONTACTED',
          source: 'REFERRAL',
          assignedTo: 'Jane Smith',
        },
        {
          id: '3',
          firstName: 'Carol',
          lastName: 'Davis',
          email: 'carol@example.com',
          company: 'Small Business',
          leadScore: 62,
          status: 'NEW',
          source: 'INBOUND',
          assignedTo: 'Unassigned',
        },
      ];
      setLeads(mockLeads);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch leads' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newLead: Lead = {
        id: Math.random().toString(),
        ...formData,
        leadScore: 50,
        status: 'NEW',
        assignedTo: 'Unassigned',
      };
      setLeads([...leads, newLead]);
      setMessage({ type: 'success', text: 'Lead created successfully' });
      setFormData({ firstName: '', lastName: '', email: '', company: '', source: 'WEBSITE' });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to create lead' });
    }
  };

  const getScoreBadgeVariant = (score: number): 'primary' | 'success' | 'warning' | 'danger' => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getStatusBadgeVariant = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'secondary' | 'danger' => {
    const variants: Record<string, any> = {
      QUALIFIED: 'success',
      CONTACTED: 'info',
      NEW: 'secondary',
      CONVERTED: 'primary',
      NOT_QUALIFIED: 'danger',
      NURTURING: 'warning',
    };
    return variants[status] || 'secondary';
  };

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      `${lead.firstName} ${lead.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || lead.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold mb-0">🎯 Leads Pipeline</h1>
        <Button variant="primary" onClick={() => { setShowForm(!showForm); setFormData({ firstName: '', lastName: '', email: '', company: '', source: 'WEBSITE' }); }}>
          {showForm ? '❌ Cancel' : '➕ New Lead'}
        </Button>
      </div>

      {message && (
        <Alert variant={message.type} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6">
                <Input
                  label="First Name"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <Input
                  label="Last Name"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="row">
              <div className="col-md-6">
                <Input
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <Input
                  label="Company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  required
                />
              </div>
            </div>
            <Select
              label="Source"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              options={[
                { value: 'WEBSITE', label: 'Website' },
                { value: 'REFERRAL', label: 'Referral' },
                { value: 'INBOUND', label: 'Inbound' },
                { value: 'TRADE_SHOW', label: 'Trade Show' },
                { value: 'SOCIAL_MEDIA', label: 'Social Media' },
              ]}
            />
            <div className="d-flex gap-2">
              <Button type="submit" variant="success">
                Create Lead
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="row mb-3 g-2">
          <div className="col-md-6">
            <Input
              type="text"
              placeholder="🔍 Search leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={[
                { value: '', label: 'All Status' },
                { value: 'NEW', label: 'New' },
                { value: 'CONTACTED', label: 'Contacted' },
                { value: 'QUALIFIED', label: 'Qualified' },
                { value: 'CONVERTED', label: 'Converted' },
                { value: 'NOT_QUALIFIED', label: 'Not Qualified' },
              ]}
            />
          </div>
        </div>

        <table className="table table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Company</th>
              <th>Score</th>
              <th>Status</th>
              <th>Source</th>
              <th>Assigned To</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map((lead) => (
              <tr key={lead.id}>
                <td className="fw-bold">{lead.firstName} {lead.lastName}</td>
                <td>{lead.email}</td>
                <td>{lead.company}</td>
                <td>
                  <Badge variant={getScoreBadgeVariant(lead.leadScore)}>
                    {lead.leadScore}/100
                  </Badge>
                </td>
                <td>
                  <Badge variant={getStatusBadgeVariant(lead.status)}>
                    {lead.status}
                  </Badge>
                </td>
                <td>{lead.source}</td>
                <td>{lead.assignedTo}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredLeads.length === 0 && (
          <div className="text-center text-muted py-4">
            <p>No leads found</p>
          </div>
        )}
      </Card>
    </div>
  );
};
