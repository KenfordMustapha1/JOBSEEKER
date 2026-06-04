import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { authApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (form) => {
    const data = await authApi.signin(form);
    login(data.token, data.user);
    navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <h2>Secure access to government services</h2>
        <p>
          Sign in with your registered credentials to access permits, applications, and official
          correspondence.
        </p>
        <ul className="trust-list">
          <li>256-bit encrypted connection</li>
          <li>Multi-factor ready infrastructure</li>
          <li>Audit-logged sessions</li>
        </ul>
      </aside>

      <AuthForm
        title="Sign in"
        subtitle="Enter your official portal credentials"
        submitLabel="Sign in to portal"
        alternateText="New to the portal?"
        alternateLink="/signup"
        alternateLabel="Create an account"
        onSubmit={handleSubmit}
        fields={[
          {
            name: 'email',
            label: 'Email address',
            type: 'email',
            placeholder: 'you@agency.gov',
            required: true,
            autoComplete: 'email',
          },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            placeholder: '••••••••',
            required: true,
            autoComplete: 'current-password',
          },
        ]}
      />
    </div>
  );
}
