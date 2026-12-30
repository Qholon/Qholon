import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    success: 'btn-success',
    warning: 'btn-warning',
    outline: 'btn-outline-primary',
  };

  const sizeClasses = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
  };

  return (
    <button
      className={`btn ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="spinner-border spinner-border-sm me-2" />}
      {children}
    </button>
  );
};

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '' }) => (
  <div className={`card ${className}`}>
    {title && <div className="card-header bg-light">{title}</div>}
    <div className="card-body">{children}</div>
  </div>
);

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', id, ...props }) => (
  <div className="mb-3">
    {label && <label htmlFor={id} className="form-label">{label}</label>}
    <input
      id={id}
      className={`form-control ${error ? 'is-invalid' : ''} ${className}`}
      {...props}
    />
    {error && <div className="invalid-feedback d-block">{error}</div>}
  </div>
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options?: Array<{ value: string; label: string }>;
  children?: React.ReactNode;
  dismissible?: boolean;
}

export const Select: React.FC<SelectProps> = ({ label, error, options, children, className = '', id, ...props }) => (
  <div className="mb-3">
    {label && <label htmlFor={id} className="form-label">{label}</label>}
    <select
      id={id}
      className={`form-select ${error ? 'is-invalid' : ''} ${className}`}
      {...props}
    >
      {options ? (
        <>
          <option value="">Select...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </>
      ) : (
        children
      )}
    </select>
    {error && <div className="invalid-feedback d-block">{error}</div>}
  </div>
);

interface AlertProps {
  variant?: 'success' | 'danger' | 'warning' | 'info';
  children: React.ReactNode;
  onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({ variant = 'info', children, onClose }) => (
  <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
    {children}
    {onClose && (
      <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
    )}
  </div>
);

interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'primary', children }) => (
  <span className={`badge bg-${variant}`}>{children}</span>
);
