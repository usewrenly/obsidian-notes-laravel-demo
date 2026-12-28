import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthBento from '../../components/AuthBento';
import { ArrowRightIcon, EyeIcon, EyeOffIcon } from '../../components/Icons';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    post('/register', {
      onFinish: () => reset('password', 'password_confirmation'),
    });
  };

  return (
    <>
      <Head title="Create account" />
      <AuthBento
        eyebrow="Create Workspace"
        title="Start capturing notes"
        subtitle="Create your account to organize, pin, and filter personal notes."
      >
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="name">
              Full name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              className={`field-input${errors.name ? ' is-invalid' : ''}`}
              placeholder="Alex Rivera"
              value={data.name}
              onChange={(e) => setData('name', e.target.value)}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className={`field-input${errors.email ? ' is-invalid' : ''}`}
              placeholder="alex@example.com"
              value={data.email}
              onChange={(e) => setData('email', e.target.value)}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <div className="input-wrap">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                className={`field-input${errors.password ? ' is-invalid' : ''}`}
                placeholder="At least 8 characters"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="password_confirmation">
              Confirm password
            </label>
            <div className="input-wrap">
              <input
                id="password_confirmation"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                required
                className="field-input"
                placeholder="Repeat your password"
                value={data.password_confirmation}
                onChange={(e) => setData('password_confirmation', e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                onClick={() => setShowConfirm((prev) => !prev)}
              >
                {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary btn-full" disabled={processing}>
            <span>{processing ? 'Creating account...' : 'Create account'}</span>
            <ArrowRightIcon />
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </AuthBento>
    </>
  );
}
