import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resendOtp, verifyOtp } from '../api/auth';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import Button from '../components/Button';
import Input from '../components/Input';

const OTP_LENGTH = 6;
const TIMER_SECONDS = 300; // 5 daqiqa

export default function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialEmail =
    location.state?.email || sessionStorage.getItem('lazzat_verify_email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '');
    setErrorMsg('');

    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Bir nechta raqam kiritilsa yoki paste bo'lsa barchasini to'ldirish
    const chars = clean.slice(0, OTP_LENGTH - index).split('');
    const next = [...digits];
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    setDigits(next);

    const focusIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const code = digits.join('');

    if (!cleanEmail) {
      setErrorMsg('Email manzilini kiriting.');
      return;
    }
    if (code.length !== OTP_LENGTH) {
      setErrorMsg('6 xonali tasdiqlash kodini to‘liq kiriting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await verifyOtp({ email: cleanEmail, code });
      sessionStorage.removeItem('lazzat_verify_email');
      showToast('Email tasdiqlandi! Endi tizimga kirishingiz mumkin.');
      navigate('/login');
    } catch (err) {
      const parsed = parseApiError(err);
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg('Avval email manzilini kiriting.');
      return;
    }

    setResending(true);
    setErrorMsg('');

    try {
      await resendOtp(cleanEmail);
      setSecondsLeft(TIMER_SECONDS);
      setDigits(Array(OTP_LENGTH).fill(''));
      showToast('Yangi tasdiqlash kodi yuborildi.');
    } catch (err) {
      if (err?.response?.status === 404) {
        showToast("Qayta yuborish xizmati hozircha serverda yoqilmagan.", 'error');
      } else {
        const parsed = parseApiError(err);
        showToast(parsed.message, 'error');
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <main className="w-full max-w-md bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm p-6 sm:p-8 flex flex-col gap-6 text-center">
        <header className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-warm-orange text-on-warm-orange flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
              mark_email_read
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Emailni tasdiqlash
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Emailingizga 6 xonali kod yuborildi
          </p>
          {initialEmail ? (
            <p className="font-label text-label-sm text-light-on-surface bg-light-surface-container-low px-3 py-1 rounded-full">
              {email}
            </p>
          ) : (
            <div className="w-full text-left">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="azizbek@lazzat.uz"
              />
            </div>
          )}
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <fieldset className="flex flex-col gap-3" aria-label="6 xonali tasdiqlash kodi">
            <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  placeholder="•"
                  aria-label={`${idx + 1}-raqam`}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={`w-full h-12 sm:h-14 text-center font-mono text-mono-md rounded-md bg-light-surface-container-lowest ${
                    errorMsg
                      ? 'border-2 border-error'
                      : 'border border-light-outline focus:border-light-primary'
                  } text-light-on-surface focus:ring-2 focus:ring-light-primary/20 focus:outline-none`}
                />
              ))}
            </div>
            {errorMsg && (
              <p role="alert" className="font-label text-label-sm text-error">
                {errorMsg}
              </p>
            )}
          </fieldset>

          <div className="flex items-center justify-center gap-2 text-light-on-surface-variant">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              timer
            </span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {formattedTime}
            </span>
          </div>

          <Button type="submit" loading={submitting} className="w-full">
            <span>Tasdiqlash</span>
          </Button>

          {secondsLeft === 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-label text-label-lg text-light-primary hover:underline cursor-pointer disabled:opacity-50"
              >
                {resending ? 'Yuborilmoqda...' : 'Kodni qayta yuborish'}
              </button>
            </div>
          )}
        </form>

        <footer className="pt-2 border-t border-light-outline-variant">
          <Link
            to="/register"
            className="inline-flex items-center gap-1 font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_back
            </span>
            <span>Orqaga qaytish</span>
          </Link>
        </footer>
      </main>
    </div>
  );
}
