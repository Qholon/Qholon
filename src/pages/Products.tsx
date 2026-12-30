import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Badge, Card, Alert } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'ACTIVE' | 'DISCONTINUED' | 'DRAFT';
  description: string;
  supplier: string;
}

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    price: 0,
    stock: 0,
    status: 'ACTIVE' as Product['status'],
    description: '',
    supplier: '',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const mockProducts: Product[] = [
        {
          id: '1',
          name: 'Laptop Pro 15',
          sku: 'SKU-LP-001',
          category: 'Electronics',
          price: 1299.99,
          stock: 45,
          status: 'ACTIVE',
          description: 'High-performance laptop with 16GB RAM',
          supplier: 'TechCorp Supplies',
        },
        {
          id: '2',
          name: 'Wireless Mouse',
          sku: 'SKU-MOU-002',
          category: 'Accessories',
          price: 29.99,
          stock: 250,
          status: 'ACTIVE',
          description: 'Ergonomic wireless mouse',
          supplier: 'Office Supplies Ltd',
        },
        {
          id: '3',
          name: 'USB-C Cable',
          sku: 'SKU-CAB-003',
          category: 'Cables',
          price: 12.99,
          stock: 8,
          status: 'ACTIVE',
          description: '2 meter USB-C charging cable',
          supplier: 'TechCorp Supplies',
        },
        {
          id: '4',
          name: 'Monitor Stand',
          sku: 'SKU-MNS-004',
          category: 'Accessories',
          price: 49.99,
          stock: 0,
          status: 'ACTIVE',
          description: 'Adjustable monitor stand with storage',
          supplier: 'Office Supplies Ltd',
        },
      ];
      setProducts(mockProducts);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to fetch products' });
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    ACTIVE: 'success',
    DISCONTINUED: 'danger',
    DRAFT: 'secondary',
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || product.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        setProducts(
          products.map((product) =>
            product.id === editingId ? { ...product, ...formData } : product
          )
        );
        setMessage({ type: 'success', text: 'Product updated successfully' });
        setEditingId(null);
      } else {
        const newProduct: Product = {
          id: Math.random().toString(),
          ...formData,
        };
        setProducts([...products, newProduct]);
        setMessage({ type: 'success', text: 'Product created successfully' });
      }
      setFormData({
        name: '',
        sku: '',
        category: '',
        price: 0,
        stock: 0,
        status: 'ACTIVE',
        description: '',
        supplier: '',
      });
      setShowForm(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Failed to save product' });
    }
  };

  const handleDelete = (id: string) => {
    setProducts(products.filter((product) => product.id !== id));
    setMessage({ type: 'success', text: 'Product deleted' });
  };

  const lowStockCount = products.filter((p) => p.stock < 10).length;
  const totalInventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold">📦 Products</h1>
        <Button
          variant="primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              name: '',
              sku: '',
              category: '',
              price: 0,
              stock: 0,
              status: 'ACTIVE',
              description: '',
              supplier: '',
            });
          }}
        >
          {showForm ? 'Cancel' : '+ New Product'}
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
            <p className="text-muted mb-1">Total Products</p>
            <h4 className="fw-bold">{products.length}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Low Stock Items</p>
            <h4 className="fw-bold text-warning">{lowStockCount}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Inventory Value</p>
            <h4 className="fw-bold">${totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h4>
          </Card>
        </div>
        <div className="col-md-3">
          <Card>
            <p className="text-muted mb-1">Active Products</p>
            <h4 className="fw-bold text-success">{products.filter((p) => p.status === 'ACTIVE').length}</h4>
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
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                <label className="form-label">Category *</label>
                <Input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Price ($) *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Stock Quantity *</label>
                <Input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Status *</label>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DRAFT">Draft</option>
                  <option value="DISCONTINUED">Discontinued</option>
                </Select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Supplier</label>
              <Input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              />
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
              {editingId ? 'Update Product' : 'Create Product'}
            </Button>
          </form>
        </Card>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <Input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DRAFT">Draft</option>
            <option value="DISCONTINUED">Discontinued</option>
          </Select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <Alert variant="info">No products found</Alert>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Supplier</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className="fw-bold">{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category}</td>
                  <td>${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td>
                    <span className={product.stock < 10 ? 'text-warning fw-bold' : ''}>
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <Badge bg={statusColors[product.status]}>{product.status}</Badge>
                  </td>
                  <td>{product.supplier}</td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(product.id);
                        setFormData(product);
                        setShowForm(true);
                      }}
                      className="me-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(product.id)}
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
