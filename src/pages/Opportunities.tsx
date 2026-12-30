import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Opportunity {
  id: string;
  name: string;
  company: string;
  value: number;
  stage: 'PROSPECTING' | 'QUALIFICATION' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';
  probability: number;
  expectedCloseDate: string;
  assignedTo: string;
  description: string;
}

export const OpportunitiesPage: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    value: 0,
    stage: 'PROSPECTING' as Opportunity['stage'],
    probability: 50,
    expectedCloseDate: '',
    assignedTo: '',
    description: '',
  });

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const mockOpportunities: Opportunity[] = [
        {
          id: '1',
          name: 'Enterprise Software License',
          company: 'Tech Corp',
          value: 150000,
          stage: 'PROPOSAL',
          probability: 75,
          expectedCloseDate: '2024-06-30',
          assignedTo: 'John Doe',
          description: 'Multi-year enterprise license deal',
        },
        {
          id: '2',
          name: 'Consulting Services',
          company: 'Digital Solutions Inc',
          value: 45000,
          stage: 'NEGOTIATION',
          probability: 60,
          expectedCloseDate: '2024-05-15',
          assignedTo: 'Jane Smith',
          description: 'Implementation consulting project',
        },
        {
          id: '3',
          name: 'Support Package Renewal',
          company: 'Acme Industries',
          value: 25000,
          stage: 'QUALIFICATION',
          probability: 85,
          expectedCloseDate: '2024-04-30',
          assignedTo: 'Mike Johnson',
          description: 'Annual support contract renewal',
        },
      ];
      setOpportunities(mockOpportunities);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch opportunities' });
    } finally {
      setLoading(false);
    }
  };

  const stageColors: Record<string, string> = {
    PROSPECTING: 'secondary',
    QUALIFICATION: 'info',
    PROPOSAL: 'primary',
    NEGOTIATION: 'warning',
    CLOSED_WON: 'success',
    CLOSED_LOST: 'danger',
  };

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesSearch =
      opp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = !filterStage || opp.stage === filterStage;
    return matchesSearch && matchesStage;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        setOpportunities(
          opportunities.map((opp) => (opp.id === editingId ? { ...opp, ...formData } : opp))
        );
        setMessage({ type: 'success', text: 'Opportunity updated successfully' });
        setEditingId(null);
      } else {
        const newOpportunity: Opportunity = {
          id: Math.random().toString(),
          ...formData,
        };
        setOpportunities([...opportunities, newOpportunity]);
        setMessage({ type: 'success', text: 'Opportunity created successfully' });
      }
      setFormData({
        name: '',
        company: '',
        value: 0,
        stage: 'PROSPECTING',
        probability: 50,
        expectedCloseDate: '',
        assignedTo: '',
        description: '',
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save opportunity' });
    }
  };

  const handleDelete = (id: string) => {
    setOpportunities(opportunities.filter((opp) => opp.id !== id));
    setMessage({ type: 'success', text: 'Opportunity deleted' });
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">💼 Opportunities</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              name: '',
              company: '',
              value: 0,
              stage: 'PROSPECTING',
              probability: 50,
              expectedCloseDate: '',
              assignedTo: '',
              description: '',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New Opportunity'}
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
                <label className="form-label">Opportunity Name *</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Company *</label>
                <Input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-4">
                <label className="form-label">Deal Value ($) *</label>
                <Input
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Probability (%)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.probability}
                  onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Stage *</label>
                <Select
                  value={formData.stage}
                  onChange={(e) => setFormData({ ...formData, stage: e.target.value as any })}
                >
                  <option value="PROSPECTING">Prospecting</option>
                  <option value="QUALIFICATION">Qualification</option>
                  <option value="PROPOSAL">Proposal</option>
                  <option value="NEGOTIATION">Negotiation</option>
                  <option value="CLOSED_WON">Closed Won</option>
                  <option value="CLOSED_LOST">Closed Lost</option>
                </Select>
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Expected Close Date</label>
                <Input
                  type="date"
                  value={formData.expectedCloseDate}
                  onChange={(e) => setFormData({ ...formData, expectedCloseDate: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Assigned To</label>
                <Input
                  type="text"
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                />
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
              {editingId ? 'Update Opportunity' : 'Create Opportunity'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <Input
            type="text"
            placeholder="Search opportunities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <Select value={filterStage} onChange={(e) => setFilterStage(e.target.value)}>
            <option value="">All Stages</option>
            <option value="PROSPECTING">Prospecting</option>
            <option value="QUALIFICATION">Qualification</option>
            <option value="PROPOSAL">Proposal</option>
            <option value="NEGOTIATION">Negotiation</option>
            <option value="CLOSED_WON">Closed Won</option>
            <option value="CLOSED_LOST">Closed Lost</option>
          </Select>
        </div>
      </div>

      <div className="row g-3">
        {filteredOpportunities.length === 0 ? (
          <div className="col-12">
            <Alert variant="info">No opportunities found</Alert>
          </div>
        ) : (
          filteredOpportunities.map((opportunity) => (
            <div key={opportunity.id} className="col-lg-4 col-md-6">
              <Card>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold">{opportunity.name}</h5>
                  <Badge bg={stageColors[opportunity.stage]}>{opportunity.stage}</Badge>
                </div>
                <p className="text-muted mb-2">{opportunity.company}</p>
                <div className="mb-2">
                  <p className="mb-1">
                    <strong>Value:</strong> ${opportunity.value.toLocaleString()}
                  </p>
                  <p className="mb-1">
                    <strong>Probability:</strong> {opportunity.probability}%
                  </p>
                  <p className="mb-1">
                    <strong>Assigned:</strong> {opportunity.assignedTo || 'Unassigned'}
                  </p>
                </div>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                  {opportunity.description}
                </p>
                <div className="d-flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingId(opportunity.id);
                      setFormData(opportunity);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(opportunity.id)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
