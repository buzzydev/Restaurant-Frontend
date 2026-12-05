import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showVerifyLink, setShowVerifyLink] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMsg('Username va parolni kiriting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setShowVerifyLink(false);

    try {
      await login({ username: username.trim(), password });
      showToast('Xush kelibsiz!');
      navigate('/');
    } catch (err) {
      const parsed = parseApiError(err);
      setErrorMsg(parsed.message);
      setShowVerifyLink(parsed.isUnverifiedLogin);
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
            Akkauntingizga kiring
          </p>
        </header>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-md bg-error-bg text-on-error-bg font-body text-body-md flex flex-col gap-2"
          >
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-lg shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <span>{errorMsg}</span>
            </div>
            {showVerifyLink && (
              <Link
                to="/verify"
                className="font-label text-label-lg underline self-start ml-7"
              >
                Emailni OTP bilan tasdiqlash
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="Username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username kiriting"
            autoComplete="username"
          />

          <Input
            label="Parol"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Parolni kiriting"
            autoComplete="current-password"
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                className="absolute right-3 p-1.5 rounded-sm text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            }
          />

          <Button type="submit" loading={submitting} className="w-full mt-2">
            <span>Kirish</span>
          </Button>
        </form>

        <footer className="text-center pt-2 border-t border-light-outline-variant">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Akkaunt yo&apos;qmi?{' '}
            <Link to="/register" className="font-label text-label-lg text-light-primary hover:underline ml-1">
              Ro&apos;yxatdan o&apos;ting
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
