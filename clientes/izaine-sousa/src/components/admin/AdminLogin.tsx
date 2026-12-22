import { useState } from 'react'
import { signIn } from '../../lib/auth'

interface Props {
  onFechar: () => void
  onEntrou: () => void
}

export default function AdminLogin({ onFechar, onEntrou }: Props) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setErro(null)
    const msg = await signIn(email.trim(), senha)
    setEnviando(false)
    if (msg) setErro(msg)
    else onEntrou()
  }

  return (
    <div className="modal-fundo" role="dialog" aria-modal="true">
      <div className="modal-caixa">
        <button className="modal-fechar" onClick={onFechar} aria-label="Fechar">
          ×
        </button>
        <h2>Área da profissional</h2>
        <p>Entre com o e-mail e a senha da sua conta de administração.</p>
        <form onSubmit={enviar}>
          <div className="form-field">
            <label htmlFor="adm-email">E-mail</label>
            <input
              id="adm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="form-field">
            <label htmlFor="adm-senha">Senha</label>
            <input
              id="adm-senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          {erro && <p className="alerta alerta-erro">{erro}</p>}
          <button
            type="submit"
            className="btn btn-primary btn-bloco"
            disabled={enviando}
          >
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}
