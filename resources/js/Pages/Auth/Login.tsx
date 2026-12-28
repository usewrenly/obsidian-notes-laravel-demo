import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthBento from '../../components/AuthBento';
import { ArrowRightIcon, EyeIcon, EyeOffIcon } from '../../components/Icons';

interface LoginProps {
  status?: string | null;
}

export default function Login({ status }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    post('/login', {
      onFinish: () => reset('password'),
    });
  };

  return (
    <>
      <Head title="Sign in" />
      <AuthBento
        eyebrow="Private Notes Workspace"
        title="Welcome back"
        subtitle="Sign in to access your encrypted session and personal notes."
      >
        {status && <div className="banner banner-info">{status}</div>}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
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
              placeholder="you@example.com"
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
                autoComplete="current-password"
                required
                className={`field-input${errors.password ? ' is-invalid' : ''}`}
                placeholder="Enter your password"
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

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={data.remember}
              onChange={(e) => setData('remember', e.target.checked)}
            />
            <span>Keep me signed in on this browser</span>
          </label>

          <button type="submit" className="btn-primary btn-full" disabled={processing}>
            <span>{processing ? 'Signing in...' : 'Sign in'}</span>
            <ArrowRightIcon />
          </button>
        </form>

        <p className="auth-switch">
          New to Obsidian Notes? <Link href="/register">Create an account</Link>
        </p>
      </AuthBento>
    </>
  );
}
