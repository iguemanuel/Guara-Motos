import { useState, type SyntheticEvent } from 'react'
import { useLocation, useNavigate, type Location } from 'react-router'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Button } from 'primereact/button'
import { Message } from 'primereact/message'
import { brand } from '@web-motors/shared/theme'
import { useAuth } from '../context/AuthContext'

interface LocationState {
  from?: Location
}

// "Racing" vira um badge à parte, mesmo tratamento do cabeçalho do site público.
const brandMainName = brand.name.replace(/\s+Racing$/, '')
const brandBadge = brand.name.slice(brandMainName.length).trim()

export function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    const result = await signIn(email, password)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    void navigate(state?.from?.pathname ?? '/', { replace: true })
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          {brandMainName}
          {brandBadge && <span className="login-card__badge">{brandBadge}</span>}
        </div>
        <p className="login-card__subtitle">Painel administrativo</p>

        <form onSubmit={(e) => void handleSubmit(e)} className="login-form" noValidate>
          <div className="field">
            <label htmlFor="login-email">E-mail</label>
            <InputText
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
              }}
              autoComplete="username"
              autoFocus
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-senha">Senha</label>
            <Password
              inputId="login-senha"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
              }}
              feedback={false}
              toggleMask
              autoComplete="current-password"
              required
            />
          </div>

          {error && <Message severity="error" text={error} className="login-form__error" />}

          <Button type="submit" label="Entrar" icon="pi pi-sign-in" loading={submitting} />
        </form>
      </div>
    </div>
  )
}
