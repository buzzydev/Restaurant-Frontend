import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updateMe } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import Layout from '../components/Layout';
import Input from '../components/Input';
import Button from '../components/Button';

function getInitials(fullName = '', username = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (username || 'LZ').slice(0, 2).toUpperCase();
}

export default function Profile() {
  const { user, setUser, isStaff, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    username: user?.username || '',
    email: user?.email || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        username: user.username || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      const updated = await updateMe({
        full_name: form.full_name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
      });
      setUser(updated);
      showToast("Ma'lumotlar saqlandi");
    } catch (err) {
      const parsed = parseApiError(err);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors(parsed.fieldErrors);
      } else {
        showToast(parsed.message, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Layout>
      <main className="max-w-2xl w-full mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        <h1 className="font-headline text-headline-lg text-light-on-surface">Profil</h1>

        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm p-6 sm:p-8 flex flex-col gap-6">
          {/* Avatar va shaxsiy ma'lumot */}
          <div className="flex items-center gap-4 pb-4 border-b border-light-outline-variant">
            <div className="w-16 h-16 rounded-full bg-warm-orange text-on-warm-orange flex items-center justify-center font-headline text-headline-md shrink-0">
              {getInitials(user?.full_name, user?.username)}
            </div>
            <div className="min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface truncate">
                {user?.full_name || user?.username}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant truncate">
                @{user?.username} {user?.email ? `· ${user.email}` : ''}
              </p>
            </div>
          </div>

          {/* Tahrirlash formasi */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <Input
              label="To'liq ism"
              type="text"
              value={form.full_name}
              onChange={handleChange('full_name')}
              error={errors.full_name}
            />

            <Input
              label="Username"
              type="text"
              value={form.username}
              onChange={handleChange('username')}
              error={errors.username}
            />

            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
            />

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button type="submit" loading={saving} className="flex-1">
                <span>Saqlash</span>
              </Button>
              <Button variant="destructive" onClick={handleLogout}>
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  logout
                </span>
                <span>Chiqish</span>
              </Button>
            </div>
          </form>

          {isStaff && (
            <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Boshqaruv bo&apos;limi
              </span>
              <Link
                to="/admin/dishes"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Admin paneliga o&apos;tish</span>
              </Link>
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
}
