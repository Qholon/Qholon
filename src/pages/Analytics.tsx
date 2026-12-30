import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui';

interface AnalyticsMetric {
  label: string;
  value: string | number;
  icon: string;
  trend: number;
  color: string;
}

interface ChartData {
  period: string;
  revenue: number;
  orders: number;
  leads: number;
}

export const AnalyticsPage: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const metricsData: AnalyticsMetric[] = [
        {
          label: 'Total Revenue (YTD)',
          value: '$1,250,000',
          icon: '💰',
          trend: 12.5,
          color: 'success',
        },
        {
          label: 'Total Orders',
          value: 524,
          icon: '📋',
          trend: 8.2,
          color: 'primary',
        },
        {
          label: 'Total Leads',
          value: 1856,
          icon: '🎯',
          trend: 15.3,
          color: 'info',
        },
        {
          label: 'Conversion Rate',
          value: '14.2%',
          icon: '📈',
          trend: 2.1,
          color: 'success',
        },
        {
          label: 'Average Order Value',
          value: '$2,385',
          icon: '💳',
          trend: 5.8,
          color: 'warning',
        },
        {
          label: 'Customer Satisfaction',
          value: '4.7/5',
          icon: '⭐',
          trend: 1.3,
          color: 'success',
        },
      ];

      const chartDataMock: ChartData[] = [
        { period: 'Jan', revenue: 95000, orders: 34, leads: 245 },
        { period: 'Feb', revenue: 125000, orders: 42, leads: 298 },
        { period: 'Mar', revenue: 145000, orders: 48, leads: 356 },
        { period: 'Apr', revenue: 162000, orders: 52, leads: 412 },
        { period: 'May', revenue: 185000, orders: 58, leads: 478 },
        { period: 'Jun', revenue: 210000, orders: 64, leads: 521 },
      ];

      setMetrics(metricsData);
      setChartData(chartDataMock);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const maxRevenue = Math.max(...chartData.map((d) => d.revenue));
  const maxOrders = Math.max(...chartData.map((d) => d.orders));

  return (
    <div className="container-fluid py-4">
      <h1 className="mb-4 fw-bold">📈 Analytics & Reports</h1>

      {/* Key Metrics */}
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
              <div className="mt-2">
                <span className={`text-${metric.color} fw-bold`}>
                  ↑ {metric.trend}% vs last period
                </span>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="row g-4 mb-5">
        <div className="col-lg-6">
          <Card>
            <h5 className="fw-bold mb-3">Revenue Trend</h5>
            <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
              {chartData.map((data, idx) => (
                <div key={idx} style={{ flex: 1, textAlign: 'center' }}>
                  <div
                    style={{
                      height: `${(data.revenue / maxRevenue) * 250}px`,
                      backgroundColor: '#007bff',
                      borderRadius: '4px 4px 0 0',
                      marginBottom: '5px',
                    }}
                  />
                  <span style={{ fontSize: '0.8rem' }}>{data.period}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 text-muted" style={{ fontSize: '0.85rem' }}>
              Total YTD Revenue: $922,000
            </div>
          </Card>
        </div>

        <div className="col-lg-6">
          <Card>
            <h5 className="fw-bold mb-3">Orders by Month</h5>
            <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
              {chartData.map((data, idx) => (
                <div key={idx} style={{ flex: 1, textAlign: 'center' }}>
                  <div
                    style={{
                      height: `${(data.orders / maxOrders) * 250}px`,
                      backgroundColor: '#28a745',
                      borderRadius: '4px 4px 0 0',
                      marginBottom: '5px',
                    }}
                  />
                  <span style={{ fontSize: '0.8rem' }}>{data.period}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 text-muted" style={{ fontSize: '0.85rem' }}>
              Total Orders: 298
            </div>
          </Card>
        </div>
      </div>

      {/* Summary Tables */}
      <div className="row g-4">
        <div className="col-lg-4">
          <Card>
            <h5 className="fw-bold mb-3">Top Products</h5>
            <div className="table-responsive" style={{ fontSize: '0.9rem' }}>
              <table className="table table-sm">
                <tbody>
                  <tr>
                    <td>Laptop Pro 15</td>
                    <td className="text-end fw-bold">125 units</td>
                  </tr>
                  <tr>
                    <td>Wireless Mouse</td>
                    <td className="text-end fw-bold">248 units</td>
                  </tr>
                  <tr>
                    <td>Monitor Stand</td>
                    <td className="text-end fw-bold">89 units</td>
                  </tr>
                  <tr>
                    <td>USB-C Cable</td>
                    <td className="text-end fw-bold">156 units</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="col-lg-4">
          <Card>
            <h5 className="fw-bold mb-3">Sales by Region</h5>
            <div className="table-responsive" style={{ fontSize: '0.9rem' }}>
              <table className="table table-sm">
                <tbody>
                  <tr>
                    <td>North America</td>
                    <td className="text-end fw-bold">$485,000</td>
                  </tr>
                  <tr>
                    <td>Europe</td>
                    <td className="text-end fw-bold">$325,000</td>
                  </tr>
                  <tr>
                    <td>Asia Pacific</td>
                    <td className="text-end fw-bold">$285,000</td>
                  </tr>
                  <tr>
                    <td>Other</td>
                    <td className="text-end fw-bold">$155,000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="col-lg-4">
          <Card>
            <h5 className="fw-bold mb-3">Performance Overview</h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Lead Generation</span>
                <span className="fw-bold">92%</span>
              </div>
              <div className="progress" style={{ height: '8px' }}>
                <div
                  className="progress-bar bg-success"
                  style={{ width: '92%' }}
                />
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Order Fulfillment</span>
                <span className="fw-bold">87%</span>
              </div>
              <div className="progress" style={{ height: '8px' }}>
                <div
                  className="progress-bar bg-info"
                  style={{ width: '87%' }}
                />
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Customer Retention</span>
                <span className="fw-bold">78%</span>
              </div>
              <div className="progress" style={{ height: '8px' }}>
                <div
                  className="progress-bar bg-warning"
                  style={{ width: '78%' }}
                />
              </div>
            </div>

            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Invoice Payment</span>
                <span className="fw-bold">94%</span>
              </div>
              <div className="progress" style={{ height: '8px' }}>
                <div
                  className="progress-bar bg-success"
                  style={{ width: '94%' }}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
