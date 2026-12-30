import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface InventoryItem {
  id: string;
  product: string;
  sku: string;
  warehouse: string;
  quantity: number;
  minimumLevel: number;
  maximumLevel: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'OVERSTOCK';
  lastUpdated: string;
}

export const InventoryPage: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterWarehouse, setFilterWarehouse] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    product: '',
    sku: '',
    warehouse: '',
    quantity: 0,
    minimumLevel: 0,
    maximumLevel: 0,
    status: 'IN_STOCK' as InventoryItem['status'],
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const mockItems: InventoryItem[] = [
        {
          id: '1',
          product: 'Laptop Pro 15',
          sku: 'SKU-LP-001',
          warehouse: 'Main Warehouse',
          quantity: 45,
          minimumLevel: 10,
          maximumLevel: 100,
          status: 'IN_STOCK',
          lastUpdated: '2024-04-20',
        },
        {
          id: '2',
          product: 'Wireless Mouse',
          sku: 'SKU-MOU-002',
          warehouse: 'Secondary Warehouse',
          quantity: 250,
          minimumLevel: 50,
          maximumLevel: 500,
          status: 'OVERSTOCK',
          lastUpdated: '2024-04-19',
        },
        {
          id: '3',
          product: 'USB-C Cable',
          sku: 'SKU-CAB-003',
          warehouse: 'Main Warehouse',
          quantity: 8,
          minimumLevel: 20,
          maximumLevel: 200,
          status: 'LOW_STOCK',
          lastUpdated: '2024-04-20',
        },
        {
          id: '4',
          product: 'Monitor Stand',
          sku: 'SKU-MNS-004',
          warehouse: 'Secondary Warehouse',
          quantity: 0,
          minimumLevel: 5,
          maximumLevel: 50,
          status: 'OUT_OF_STOCK',
          lastUpdated: '2024-04-18',
        },
      ];
      setItems(mockItems);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch inventory' });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    IN_STOCK: 'success',
    LOW_STOCK: 'warning',
    OUT_OF_STOCK: 'danger',
    OVERSTOCK: 'info',
  };

  const getStatus = (quantity: number, min: number, max: number): InventoryItem['status'] => {
    if (quantity === 0) return 'OUT_OF_STOCK';
    if (quantity < min) return 'LOW_STOCK';
    if (quantity > max) return 'OVERSTOCK';
    return 'IN_STOCK';
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWarehouse = !filterWarehouse || item.warehouse === filterWarehouse;
    const matchesStatus = !filterStatus || item.status === filterStatus;
    return matchesSearch && matchesWarehouse && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const status = getStatus(formData.quantity, formData.minimumLevel, formData.maximumLevel);
      const itemData = { ...formData, status, lastUpdated: new Date().toISOString().split('T')[0] };

      if (editingId) {
        setItems(
          items.map((item) =>
            item.id === editingId ? { ...item, ...itemData } : item
          )
        );
        setMessage({ type: 'success', text: 'Inventory updated successfully' });
        setEditingId(null);
      } else {
        const newItem: InventoryItem = {
          id: Math.random().toString(),
          ...itemData,
        };
        setItems([...items, newItem]);
        setMessage({ type: 'success', text: 'Inventory item created successfully' });
      }
      setFormData({
        product: '',
        sku: '',
        warehouse: '',
        quantity: 0,
        minimumLevel: 0,
        maximumLevel: 0,
        status: 'IN_STOCK',
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save inventory' });
    }
  };

  const handleDelete = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
    setMessage({ type: 'success', text: 'Inventory item deleted' });
  };

  const warehouses = [...new Set(items.map((item) => item.warehouse))];
  const lowStockCount = items.filter((i) => i.status === 'LOW_STOCK' || i.status === 'OUT_OF_STOCK').length;
  const totalValue = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">📊 Inventory</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              product: '',
              sku: '',
              warehouse: '',
              quantity: 0,
              minimumLevel: 0,
              maximumLevel: 0,
              status: 'IN_STOCK',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New Item'}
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
            <p className="text-muted mb-1">Total Items</p>
            <h4 className="fw-bold">{items.length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Critical Items</p>
            <h4 className="fw-bold text-danger">{lowStockCount}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Total Quantity</p>
            <h4 className="fw-bold">{totalValue}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Warehouses</p>
            <h4 className="fw-bold">{warehouses.length}</h4>
          </Card>
        </div>
      </div>

      {showForm && (
        <Card className="mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Product Name *</label>
                <Input
                  type="text"
                  value={formData.product}
                  onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">SKU *</label>
                <Input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-3">
                <label className="form-label">Warehouse *</label>
                <Input
                  type="text"
                  value={formData.warehouse}
                  onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Current Quantity *</label>
                <Input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Minimum Level *</label>
                <Input
                  type="number"
                  value={formData.minimumLevel}
                  onChange={(e) => setFormData({ ...formData, minimumLevel: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Maximum Level *</label>
                <Input
                  type="number"
                  value={formData.maximumLevel}
                  onChange={(e) => setFormData({ ...formData, maximumLevel: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>

            <Button variant="primary" type="submit">
              {editingId ? 'Update Inventory' : 'Create Inventory Item'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-4">
          <Input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <Select value={filterWarehouse} onChange={(e) => setFilterWarehouse(e.target.value)}>
            <option value="">All Warehouses</option>
            {warehouses.map((warehouse) => (
              <option key={warehouse} value={warehouse}>
                {warehouse}
              </option>
            ))}
          </Select>
        </div>
        <div className="col-md-4">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="OVERSTOCK">Overstock</option>
          </Select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <Alert variant="info">No inventory items found</Alert>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Warehouse</th>
                <th>Quantity</th>
                <th>Min Level</th>
                <th>Max Level</th>
                <th>Status</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td className="fw-bold">{item.product}</td>
                  <td>{item.sku}</td>
                  <td>{item.warehouse}</td>
                  <td>
                    <strong className={item.status === 'LOW_STOCK' || item.status === 'OUT_OF_STOCK' ? 'text-danger' : ''}>
                      {item.quantity}
                    </strong>
                  </td>
                  <td>{item.minimumLevel}</td>
                  <td>{item.maximumLevel}</td>
                  <td>
                    <Badge bg={statusColors[item.status]}>{item.status}</Badge>
                  </td>
                  <td>{item.lastUpdated}</td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(item.id);
                        setFormData(item);
                        setShowForm(true);
                      }}
                      className="me-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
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
