import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Button, Input, Alert, Card } from '@/components/ui';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login, isLoading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!email) setErrors((prev) => ({ ...prev, email: 'Email is required' }));
    if (!password) setErrors((prev) => ({ ...prev, password: 'Password is required' }));

    if (!email || !password) return;

    try {
      await login(email, password);
      window.location.href = '/';
    } catch (err) {
      // Error handled in context
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Card className="shadow" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold">📦 Mattible</h2>
          <p className="text-muted">ERP/CRM Login</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <Input
            id="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            disabled={isLoading}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            disabled={isLoading}
            required
          />

          <Button type="submit" variant="primary" loading={isLoading} className="w-100">
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <hr />

        <div className="text-center">
          <p className="text-muted">
            Don't have an account?{' '}
            <a href="/register" className="text-primary fw-bold">
              Register here
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    organizationName: '',
    organizationSlug: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { register, isLoading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.organizationName) newErrors.organizationName = 'Organization name is required';
    if (!formData.organizationSlug) newErrors.organizationSlug = 'Organization slug is required';
    if (formData.organizationSlug && !/^[a-z0-9-]+$/.test(formData.organizationSlug)) {
      newErrors.organizationSlug = 'Use lowercase letters, numbers, and hyphens only';
    }
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await register(
        formData.email,
        formData.password,
        formData.firstName,
        formData.lastName,
        formData.organizationName,
        formData.organizationSlug,
      );
      window.location.href = '/';
    } catch (err) {
      // Error handled in context
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'organizationSlug' ? value.toLowerCase().replace(/\s+/g, '-') : value,
    }));
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Card className="shadow" style={{ width: '100%', maxWidth: '450px' }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold">📦 Mattible</h2>
          <p className="text-muted">Create New Account</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-6">
              <Input
                label="First Name"
                value={formData.firstName}
                onChange={handleChange}
                name="firstName"
                error={errors.firstName}
                disabled={isLoading}
                required
              />
            </div>
            <div className="col-6">
              <Input
                label="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                name="lastName"
                error={errors.lastName}
                disabled={isLoading}
                required
              />
            </div>
          </div>

          <Input
            id="organizationName"
            label="Organization Name"
            value={formData.organizationName}
            onChange={handleChange}
            name="organizationName"
            error={errors.organizationName}
            disabled={isLoading}
            required
          />
          <Input
            id="organizationSlug"
            label="Organization Slug"
            value={formData.organizationSlug}
            onChange={handleChange}
            name="organizationSlug"
            error={errors.organizationSlug}
            disabled={isLoading}
            required
          />

          <Input
            id="email"
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={handleChange}
            name="email"
            error={errors.email}
            disabled={isLoading}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            name="password"
            error={errors.password}
            disabled={isLoading}
            required
          />
          <Input
            id="confirmPassword"
            label="Confirm Password"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            name="confirmPassword"
            error={errors.confirmPassword}
            disabled={isLoading}
            required
          />

          <Button type="submit" variant="primary" loading={isLoading} className="w-100">
            {isLoading ? 'Creating Account...' : 'Register'}
          </Button>
        </form>

        <hr />

        <div className="text-center">
          <p className="text-muted">
            Already have an account?{' '}
            <a href="/login" className="text-primary fw-bold">
              Login here
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};
