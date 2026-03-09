import { useState, useEffect } from 'react';
import { getCurrentUser, signIn, signUp, confirmSignUp, signOut } from 'aws-amplify/auth';
import styles from './AuthGuard.module.css';

export default function AuthGuard({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('signIn'); // signIn | signUp | confirm
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await signIn({ username: email, password });
      if (result.isSignedIn) {
        const u = await getCurrentUser();
        setUser(u);
      }
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUp(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await signUp({ username: email, password });
      if (result.nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        setView('confirm');
      }
    } catch (err) {
      setError(err.message || 'Sign up failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirm(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await confirmSignUp({ username: email, confirmationCode: code });
      const result = await signIn({ username: email, password });
      if (result.isSignedIn) {
        const u = await getCurrentUser();
        setUser(u);
      }
    } catch (err) {
      setError(err.message || 'Confirmation failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    setUser(null);
    setView('signIn');
    setPassword('');
  }

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (!user) {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1 className={styles.title}>Grocery App</h1>

          {view === 'signIn' && (
            <form onSubmit={handleSignIn}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
              />
              {error && <p className={styles.error}>{error}</p>}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
              <p className={styles.switch}>
                Don&apos;t have an account?{' '}
                <button type="button" onClick={() => { setView('signUp'); setError(''); }}>
                  Sign Up
                </button>
              </p>
            </form>
          )}

          {view === 'signUp' && (
            <form onSubmit={handleSignUp}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
              <input
                type="password"
                placeholder="Password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
                minLength={8}
              />
              {error && <p className={styles.error}>{error}</p>}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Sign Up'}
              </button>
              <p className={styles.switch}>
                Already have an account?{' '}
                <button type="button" onClick={() => { setView('signIn'); setError(''); }}>
                  Sign In
                </button>
              </p>
            </form>
          )}

          {view === 'confirm' && (
            <form onSubmit={handleConfirm}>
              <p className={styles.hint}>Check your email for a verification code.</p>
              <input
                type="text"
                placeholder="Verification code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={styles.input}
                required
              />
              {error && <p className={styles.error}>{error}</p>}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Verifying...' : 'Verify'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      <div className={styles.signOutBar}>
        <button className="btn btn-sm btn-outline" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>
    </>
  );
}
