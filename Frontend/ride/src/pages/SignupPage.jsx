import React, { useState } from 'react';
import { Mail, Lock, User, Phone, AlertCircle, RefreshCw } from 'lucide-react';
import { authAPI, setToken } from '../api';

/* ── Small field-level error message ── */
const FieldError = ({ msg }) =>
  msg ? (
    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
      <AlertCircle size={12} /> {msg}
    </p>
  ) : null;

function SignupPage({ setCurrentPage, setUser }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading]         = useState(false);

  /* Update a field and clear its error */
  const setField = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setFieldErrors(e => ({ ...e, [key]: '' }));
    setGlobalError('');
  };

  /* ── Client-side validation ── */
  const validate = () => {
    const errs = {};
    if (!form.name.trim())
      errs.name = 'Naam zaroori hai';

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email)              errs.email = 'Email daalo';
    else if (!emailRx.test(form.email)) errs.email = 'Valid email daalo (e.g. abc@gmail.com)';

    if (!form.phone)              errs.phone = 'Phone daalo';
    else if (!/^\d{10}$/.test(form.phone)) errs.phone = 'Phone exactly 10 digits ka ho';

    if (!form.password)           errs.password = 'Password daalo';
    else if (form.password.length < 6) errs.password = 'Password kam se kam 6 characters ka ho';

    if (!form.confirmPassword)    errs.confirmPassword = 'Password dobara daalo';
    else if (form.password !== form.confirmPassword)
      errs.confirmPassword = 'Dono passwords same nahi hain';

    return errs;
  };

  /* ── Direct Register (no OTP) ── */
  const handleRegister = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setFieldErrors(errs);

    setGlobalError(''); setLoading(true);
    try {
      const data = await authAPI.register({
        name: form.name, email: form.email,
        phone: form.phone, password: form.password,
      });
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      try {
        const parsed = JSON.parse(err.message);
        if (parsed.field) setFieldErrors({ [parsed.field]: parsed.message });
        else setGlobalError(parsed.message || err.message);
      } catch {
        const msg = err.message || '';
        if (msg.toLowerCase().includes('email'))      setFieldErrors({ email: msg });
        else if (msg.toLowerCase().includes('phone')) setFieldErrors({ phone: msg });
        else setGlobalError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  /* Border color: red if error, else normal */
  const inputCls = (key) =>
    `w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none transition-colors ${
      fieldErrors[key]
        ? 'border-red-400 focus:border-red-500 bg-red-50'
        : 'border-gray-200 focus:border-orange-500'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-orange-100">

        {/* Header */}
        <h2 className="text-3xl font-bold text-center mb-2 text-gray-800">Create Account</h2>
        <p className="text-center text-gray-500 mb-6">Senior Ride mein join karo</p>

        {/* Global error */}
        {globalError && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-5 flex items-center gap-2 text-sm">
            <AlertCircle size={16}/> {globalError}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4" noValidate>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="text" placeholder="Ramesh Kumar"
                value={form.name} onChange={e => setField('name', e.target.value)}
                disabled={loading} className={inputCls('name')}/>
            </div>
            <FieldError msg={fieldErrors.name}/>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="email" placeholder="your@gmail.com"
                value={form.email} onChange={e => setField('email', e.target.value)}
                disabled={loading} className={inputCls('email')}/>
            </div>
            <FieldError msg={fieldErrors.email}/>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="tel" placeholder="9876543210" maxLength={10}
                value={form.phone} onChange={e => setField('phone', e.target.value.replace(/\D/g, ''))}
                disabled={loading} className={inputCls('phone')}/>
            </div>
            <FieldError msg={fieldErrors.phone}/>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="password" placeholder="••••••••"
                value={form.password} onChange={e => setField('password', e.target.value)}
                disabled={loading} className={inputCls('password')}/>
            </div>
            <FieldError msg={fieldErrors.password}/>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
              <input
                type="password" placeholder="••••••••"
                value={form.confirmPassword} onChange={e => setField('confirmPassword', e.target.value)}
                disabled={loading} className={inputCls('confirmPassword')}/>
            </div>
            <FieldError msg={fieldErrors.confirmPassword}/>
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 mt-2 flex items-center justify-center gap-2">
            {loading
              ? <><RefreshCw size={18} className="animate-spin"/> Register ho rahe hain...</>
              : '🚗 Register Karo'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-600">
          Already account hai?{' '}
          <button onClick={() => setCurrentPage('login')} className="text-orange-600 font-semibold hover:underline">
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
