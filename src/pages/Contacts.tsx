import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Alert, Card, Badge } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  type: 'COMPANY' | 'PERSON';
  isActive: boolean;
  tags: string[];
}

export const ContactsPage: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'COMPANY' | 'PERSON' | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const api = useApi();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    type: 'PERSON' as 'COMPANY' | 'PERSON',
  });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      // Simulate API call
      const mockContacts: Contact[] = [
        {
          id: '1',
          name: 'Acme Corp',
          email: 'info@acmecorp.com',
          phone: '+1-555-0100',
          company: 'Acme Corp',
          type: 'COMPANY',
          isActive: true,
          tags: ['supplier', 'key-account'],
        },
        {
          id: '2',
          name: 'John Smith',
          email: 'john@example.com',
          phone: '+1-555-0101',
          company: 'Tech Solutions',
          type: 'PERSON',
          isActive: true,
          tags: ['sales'],
        },
        {
          id: '3',
          name: 'Fashion Plus Inc',
          email: 'contact@fashionplus.com',
          phone: '+1-555-0102',
          company: 'Fashion Plus Inc',
          type: 'COMPANY',
          isActive: true,
          tags: ['customer'],
        },
      ];
      setContacts(mockContacts);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch contacts' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        // Update
        setMessage({ type: 'success', text: 'Contact updated successfully' });
      } else {
        // Create
        const newContact: Contact = {
          id: Math.random().toString(),
          ...formData,
          isActive: true,
          tags: [],
        };
        setContacts([...contacts, newContact]);
        setMessage({ type: 'success', text: 'Contact created successfully' });
      }

      setFormData({ name: '', email: '', phone: '', company: '', type: 'PERSON' });
      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save contact' });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      setContacts(contacts.filter((c) => c.id !== id));
      setMessage({ type: 'success', text: 'Contact deleted successfully' });
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filterType || c.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold mb-0">👥 Contacts</h1>
        <Button variant="primary" onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ name: '', email: '', phone: '', company: '', type: 'PERSON' }); }}>
          {showForm ? '❌ Cancel' : '➕ New Contact'}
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
                  label="Name / Company"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <Select
                  label="Type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'COMPANY' | 'PERSON' })}
                  options={[
                    { value: 'PERSON', label: 'Person' },
                    { value: 'COMPANY', label: 'Company' },
                  ]}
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
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <Input
              label="Company"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            />
            <div className="d-flex gap-2">
              <Button type="submit" variant="success">
                {editingId ? 'Update Contact' : 'Create Contact'}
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
              placeholder="🔍 Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'COMPANY' | 'PERSON' | '')}
              options={[
                { value: '', label: 'All Types' },
                { value: 'COMPANY', label: 'Companies' },
                { value: 'PERSON', label: 'People' },
              ]}
            />
          </div>
        </div>

        <table className="table table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Company</th>
              <th>Tags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredContacts.map((contact) => (
              <tr key={contact.id}>
                <td className="fw-bold">{contact.name}</td>
                <td>
                  <Badge variant={contact.type === 'COMPANY' ? 'primary' : 'info'}>
                    {contact.type}
                  </Badge>
                </td>
                <td>{contact.email}</td>
                <td>{contact.phone}</td>
                <td>{contact.company}</td>
                <td>
                  {contact.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="me-1">
                      {tag}
                    </Badge>
                  ))}
                </td>
                <td>
                  <div className="btn-group btn-group-sm" role="group">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(contact.id);
                        setFormData({
                          name: contact.name,
                          email: contact.email,
                          phone: contact.phone,
                          company: contact.company,
                          type: contact.type,
                        });
                        setShowForm(true);
                      }}
                    >
                      ✏️
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(contact.id)}>
                      🗑️
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredContacts.length === 0 && (
          <div className="text-center text-muted py-4">
            <p>No contacts found</p>
          </div>
        )}
      </Card>
    </div>
  );
};
