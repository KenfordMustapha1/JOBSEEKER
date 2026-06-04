import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { authApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (form) => {
    const data = await authApi.signup(form);
    login(data.token, data.user);
    navigate('/dashboard');
  };

  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <h2>Register for government services</h2>
        <p>
          Create a citizen account to submit applications, track requests, and receive official
          notifications from participating agencies.
        </p>
        <ul className="trust-list">
          <li>One account across departments</li>
          <li>Verified identity options available</li>
          <li>Privacy protected under public law</li>
        </ul>
      </aside>

      <AuthForm
        title="Create account"
        subtitle="Register as a citizen or government employee"
        submitLabel="Register account"
        alternateText="Already registered?"
        alternateLink="/signin"
        alternateLabel="Sign in"
        onSubmit={handleSubmit}
        fields={[
          {
            name: 'fullName',
            label: 'Full legal name',
            placeholder: 'Jane M. Citizen',
            required: true,
            autoComplete: 'name',
          },
          {
            name: 'email',
            label: 'Email address',
            type: 'email',
            placeholder: 'you@email.gov',
            required: true,
            autoComplete: 'email',
          },
          {
            name: 'employeeId',
            label: 'Employee / ID number (optional)',
            placeholder: 'For government staff only',
            autoComplete: 'off',
          },
          {
            name: 'department',
            label: 'Agency / department (optional)',
            placeholder: 'e.g. Department of Health',
          },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            placeholder: 'Minimum 8 characters',
            required: true,
            autoComplete: 'new-password',
            hint: 'Use at least 8 characters with letters and numbers.',
          },
        ]}
      />
    </div>
  );
}
