import { useState } from 'react'

function LoginPage({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    const url = isSignUp ? '/api/auth/register' : '/api/auth/login'
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error || 'Something went wrong')
      onLogin(data) // data has { token, user }
    } catch {
      setError('Could not reach the server')
    }
  }

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={submit}>
        <h1>TaskBoard</h1>
        <p className="login-sub">{isSignUp ? 'Create your account' : 'Log in to your boards'}</p>

        {isSignUp && (
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
        </label>

        {error && <p className="login-error">{error}</p>}

        <button className="primary" type="submit">{isSignUp ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => setIsSignUp(!isSignUp)}>
          {isSignUp ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage
