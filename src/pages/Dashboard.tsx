import React, { useEffect, useState } from 'react';
import { Card, Badge } from '@/components/ui';
import { useApi } from '@/lib/apiClient';

interface DashboardMetric {
  label: string;
  value: string | number;
  change?: string;
  icon: string;
  color: string;
}

export const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const api = useApi();

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Simulate fetching dashboard data - in production, call real endpoints
        const dashboardData: DashboardMetric[] = [
          {
            label: 'Total Revenue',
            value: '$250,000',
            change: '+12% this month',
            icon: '💰',
            color: 'primary',
          },
          {
            label: 'Active Orders',
            value: 45,
            change: '+5 new this week',
            icon: '📋',
            color: 'success',
          },
          {
            label: 'Outstanding Invoices',
            value: '$45,000',
            change: '-3 overdue',
            icon: '📌',
            color: 'warning',
          },
          {
            label: 'Inventory Items',
            value: 1234,
            change: 'Low stock: 12',
            icon: '📦',
            color: 'info',
          },
          {
            label: 'Active Leads',
            value: 156,
            change: 'Conversion: 12%',
            icon: '🎯',
            color: 'secondary',
          },
          {
            label: 'Active Services',
            value: 18,
            change: '+3 newly published',
            icon: '🛠️',
            color: 'info',
          },
          {
            label: 'Sales Pipeline',
            value: '$1.2M',
            change: '+8% vs last month',
            icon: '📈',
            color: 'primary',
          },
        ];

        setMetrics(dashboardData);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [api]);

  return (
    <div>
      <h1 className="mb-4 fw-bold">📊 Dashboard</h1>

      <div className="row g-4 mb-5">
        {metrics.map((metric, idx) => (
          <div key={idx} className="col-lg-4 col-md-6">
            <Card>
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-1" style={{ fontSize: '0.9rem' }}>
                    {metric.label}
                  </p>
                  <h3 className="fw-bold mb-0">{metric.value}</h3>
                </div>
                <span style={{ fontSize: '2rem' }}>{metric.icon}</span>
              </div>
              {metric.change && <p className="text-muted mt-2 mb-0" style={{ fontSize: '0.85rem' }}>{metric.change}</p>}
            </Card>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <Card title="Recent Orders">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { order: 'ORD-001', customer: 'Acme Corp', amount: '$5,200', status: 'SHIPPED' },
                  { order: 'ORD-002', customer: 'Tech Solutions', amount: '$8,500', status: 'CONFIRMED' },
                  { order: 'ORD-003', customer: 'Fashion Plus', amount: '$3,100', status: 'PENDING' },
                ].map((row) => (
                  <tr key={row.order}>
                    <td>
                      <code>{row.order}</code>
                    </td>
                    <td>{row.customer}</td>
                    <td className="fw-bold">{row.amount}</td>
                    <td>
                      <Badge
                        variant={
                          row.status === 'SHIPPED'
                            ? 'success'
                            : row.status === 'CONFIRMED'
                              ? 'info'
                              : 'warning'
                        }
                      >
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <div className="col-lg-6">
          <Card title="Top Leads">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Lead Name</th>
                  <th>Company</th>
                  <th>Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'John Smith', company: 'Tech Startup', score: 95, status: 'QUALIFIED' },
                  { name: 'Sarah Johnson', company: 'Enterprise Inc', score: 87, status: 'CONTACTED' },
                  { name: 'Mike Brown', company: 'Small Business', score: 72, status: 'NEW' },
                ].map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.company}</td>
                    <td>
                      <Badge>{row.score}</Badge>
                    </td>
                    <td>
                      <Badge
                        variant={row.status === 'QUALIFIED' ? 'success' : row.status === 'CONTACTED' ? 'info' : 'secondary'}
                      >
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      <div className="row g-4 mt-2">
        <div className="col-lg-6">
          <Card title="Sales Pipeline">
            <div className="mb-3">
              {[
                { stage: 'PROSPECT', value: 15, total: 100 },
                { stage: 'QUALIFICATION', value: 25, total: 100 },
                { stage: 'PROPOSAL', value: 45, total: 100 },
                { stage: 'NEGOTIATION', value: 60, total: 100 },
              ].map((item) => (
                <div key={item.stage} className="mb-2">
                  <div className="d-flex justify-content-between mb-1">
                    <small className="fw-bold">{item.stage}</small>
                    <small className="text-muted">${item.value}K / ${item.total}K</small>
                  </div>
                  <div className="progress" style={{ height: '20px' }}>
                    <div
                      className="progress-bar"
                      style={{ width: `${(item.value / item.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-lg-6">
          <Card title="Inventory Status">
            <div className="row text-center">
              {[
                { label: 'In Stock', value: 1150, color: 'success' },
                { label: 'Low Stock', value: 84, color: 'warning' },
                { label: 'Out of Stock', value: 12, color: 'danger' },
              ].map((item) => (
                <div key={item.label} className="col-4">
                  <div style={{ padding: '1rem', backgroundColor: `var(--bs-${item.color})`, color: 'white', borderRadius: '0.5rem' }}>
                    <h4 className="fw-bold mb-0">{item.value}</h4>
                    <small>{item.label}</small>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
