import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Register() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    email: '',
    full_name: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateClient = () => {
    const nextErrors = {};
    if (form.username.trim().length < 5) {
      nextErrors.username = "Username kamida 5 ta belgidan iborat bo'lishi kerak";
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email kiritilishi shart';
    }
    if (!form.full_name.trim()) {
      nextErrors.full_name = "To'liq ism kiritilishi shart";
    }
    if (form.password.length < 6) {
      nextErrors.password = "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
    }
    if (form.password !== form.confirm_password) {
      nextErrors.confirm_password = 'Parollar mos emas';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const cleanEmail = form.email.trim();
      await registerUser({
        username: form.username.trim(),
        email: cleanEmail,
        full_name: form.full_name.trim(),
        password: form.password,
        confirm_password: form.confirm_password,
      });

      sessionStorage.setItem('lazzat_verify_email', cleanEmail);
      showToast("Ro'yxatdan o'tish yakunlandi. Emailingizga kod yuborildi.");
      navigate('/verify', { state: { email: cleanEmail } });
    } catch (err) {
      const parsed = parseApiError(err);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors(parsed.fieldErrors);
      } else {
        showToast(parsed.message, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <main className="w-full max-w-md bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm p-6 sm:p-8 flex flex-col gap-6">
        <header className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-lg bg-warm-orange text-on-warm-orange flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
              restaurant
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Lazzat</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Yangi akkaunt yarating va mazali taomlardan buyurtma bering
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="Username"
            type="text"
            value={form.username}
            onChange={handleChange('username')}
            placeholder="Kamida 5 ta belgi"
            minLength={5}
            autoComplete="username"
            error={errors.username}
          />

          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="azizbek@lazzat.uz"
            autoComplete="email"
            error={errors.email}
          />

          <Input
            label="To'liq ism"
            type="text"
            value={form.full_name}
            onChange={handleChange('full_name')}
            placeholder="Ism va familiyangiz"
            autoComplete="name"
            error={errors.full_name}
          />

          <Input
            label="Parol"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="Parolni kiriting"
            autoComplete="new-password"
            error={errors.password}
          />

          <Input
            label="Parolni tasdiqlang"
            type="password"
            value={form.confirm_password}
            onChange={handleChange('confirm_password')}
            placeholder="Parolni qayta kiriting"
            autoComplete="new-password"
            error={errors.confirm_password}
          />

          <Button type="submit" loading={submitting} className="w-full mt-2">
            <span>Ro&apos;yxatdan o&apos;tish</span>
          </Button>
        </form>

        <footer className="text-center pt-2 border-t border-light-outline-variant">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Akkauntingiz bormi?{' '}
            <Link to="/login" className="font-label text-label-lg text-light-primary hover:underline ml-1">
              Kirish
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
