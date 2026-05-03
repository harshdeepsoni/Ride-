import React, { useState } from 'react';
import { Mail, Lock, AlertCircle, RefreshCw } from 'lucide-react';
import { authAPI, setToken } from '../api';

/* ── Small field-level error message ── */
const FieldError = ({ msg }) =>
  msg ? (
    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
      <AlertCircle size={12}/> {msg}
    </p>
  ) : null;

function LoginPage({ setCurrentPage, setUser }) {
  const [form, setForm]           = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading]     = useState(false);

  const setField = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setFieldErrors(e => ({ ...e, [key]: '' }));
    setGlobalError('');
  };

  /* ── Client-side validation ── */
  const validate = () => {
    const errs = {};
    if (!form.email)
      errs.email = 'Email daalo';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Valid email daalo (e.g. abc@gmail.com)';
    if (!form.password)
      errs.password = 'Password daalo';
    return errs;
  };

  const handle = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setFieldErrors(errs);

    setGlobalError(''); setLoading(true);
    try {
      const data = await authAPI.login(form);
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      /* Server returns specific field errors — highlight correct field */
      const msg = err.message || '';
      if (msg.toLowerCase().includes('email') || msg.toLowerCase().includes('registered'))
        setFieldErrors({ email: msg });
      else if (msg.toLowerCase().includes('password') || msg.toLowerCase().includes('galat'))
        setFieldErrors({ password: msg });
      else
        setGlobalError(msg || 'Login mein problem aayi. Dobara try karo.');
    } finally {
      setLoading(false);
    }
  };

  /* Border: red if error, orange on focus otherwise */
  const inputCls = (key) =>
    `w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
      fieldErrors[key]
        ? 'border-red-400 focus:border-red-500 bg-red-50'
        : 'border-gray-200 focus:border-orange-500'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-orange-100">

        <h2 className="text-3xl font-bold text-center mb-2 text-gray-800">Welcome Back</h2>
        <p className="text-center text-gray-500 mb-8">Login to book your ride</p>

        {/* Global error */}
        {globalError && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-5 flex items-center gap-2 text-sm">
            <AlertCircle size={16}/> {globalError}
          </div>
        )}

        <form onSubmit={handle} className="space-y-5" noValidate>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="email"
                value={form.email}
                onChange={e => setField('email', e.target.value)}
                className={inputCls('email')}
                placeholder="your@gmail.com"
                disabled={loading}/>
            </div>
            <FieldError msg={fieldErrors.email}/>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="password"
                value={form.password}
                onChange={e => setField('password', e.target.value)}
                className={inputCls('password')}
                placeholder="••••••••"
                disabled={loading}/>
            </div>
            <FieldError msg={fieldErrors.password}/>
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading
              ? <><RefreshCw size={18} className="animate-spin"/> Login ho raha hai...</>
              : 'Login'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-600">
          Account nahi hai?{' '}
          <button onClick={() => setCurrentPage('signup')} className="text-orange-600 font-semibold hover:underline">
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
