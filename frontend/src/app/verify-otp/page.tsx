"use client";

import { useState, useEffect, Suspense, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './page.module.css';

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(59);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [timeLeft]);

  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value.substring(value.length - 1);
    setOtpValues(newOtpValues);
    setError('');

    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otpValues[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').slice(0, 6).split('');
    const newOtpValues = [...otpValues];
    
    for (let i = 0; i < pastedData.length; i++) {
      if (!isNaN(Number(pastedData[i]))) {
        newOtpValues[i] = pastedData[i];
      }
    }
    setOtpValues(newOtpValues);
    
    const nextEmptyIndex = newOtpValues.findIndex(val => val === '');
    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus();
    } else {
      inputRefs.current[5]?.focus();
    }
  };

  const triggerError = (message: string) => {
    setError(message);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;
    setError('');
    setSuccess('');
    
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('A new OTP has been sent!');
        setTimeLeft(59);
      } else {
        triggerError(data.message || 'Failed to resend OTP.');
      }
    } catch (err) {
      triggerError('An error occurred while resending.');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const otp = otpValues.join('');
    
    if (otp.length < 6) {
      triggerError('Please enter all 6 digits');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Email verified successfully! Redirecting...');
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else {
        triggerError('OTP not matched');
      }
    } catch (err) {
      triggerError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${styles.container || ""} container`}>
      <div className={`${styles.formWrapper} animate-fade-in`}>
        <h1 className={styles.title}>OTP Verification</h1>
        <p className={styles.subtitle}>
          Please enter the OTP sent to {email || 'your registered email'} to complete your verification.
        </p>

        {success && <div className={styles.successText}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className={`${styles.otpContainer} ${isShaking ? styles.shake : ''}`} onPaste={handlePaste}>
            {otpValues.map((digit, index) => (
              <input
                key={index}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                ref={el => { inputRefs.current[index] = el; }}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`${styles.otpInput} ${error ? styles.otpInputError : ''}`}
                disabled={loading}
              />
            ))}
          </div>
          
          {error && <div className={styles.errorText}>{error}</div>}

          <div className={styles.timerContainer}>
            <span className={styles.timer}>
              Remaining time: 00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}s
            </span>
            <span>
              Didn't get the code?{' '}
              <button
                type="button"
                className={styles.resendBtn}
                disabled={timeLeft > 0 || loading}
                onClick={handleResend}
              >
                Resend
              </button>
            </span>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading || !email}>
            {loading ? 'Verifying...' : 'Verify'}
          </button>
          
          <button 
            type="button" 
            className={styles.submitBtn} 
            style={{ backgroundColor: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--text-primary)', marginTop: '10px' }}
            onClick={() => router.push('/register')}
            disabled={loading}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default function VerifyOtp() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}
