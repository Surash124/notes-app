import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Home from './screens/Home'

export default function App() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  // session is null when logged out; it holds the user and tokens when logged in
  // useEffect: subscribe to auth changes, and unsubscribe on unmount
  useEffect(() => {
    // runs on page load and on every login or logout
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // signUp / logIn: Supabase Auth handles password hashing and issues a JWT
  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password })
    setMessage(error ? error.message : 'Account created')
  }

  async function logIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setMessage(error ? error.message : '')
  }

  // if (session): conditional rendering, show the app only when logged in
  if (session) {
  return (
    <main>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
      <Home />
    </main>
  )
}

  return (
    <main>
      <h1>Notes</h1>
      <input type="email" placeholder="Email" value={email}
        onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password}
        onChange={e => setPassword(e.target.value)} />
      <button onClick={logIn}>Log in</button>
      <button onClick={signUp}>Sign up</button>
      <p>{message}</p>
    </main>
  )
}