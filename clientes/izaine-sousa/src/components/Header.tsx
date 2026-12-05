import { useEffect, useState } from 'react'

interface Props {
  onAreaAdmin: () => void
  whatsapp?: string
}

const LINKS = [
  { href: '#inicio', label: 'Início' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#galeria', label: 'Galeria' },
  { href: '#regras', label: 'Regras' },
  { href: '#contato', label: 'Contato' },
]

export default function Header({ onAreaAdmin, whatsapp }: Props) {
  const [menuAberto, setMenuAberto] = useState(false)
  const [rolado, setRolado] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolado(window.scrollY > 40)
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  return (
    <header className={`header ${rolado ? 'header-solido' : ''}`}>
      <div className="container header-inner">
        <a href="#inicio" className="logo" onClick={() => setMenuAberto(false)}>
          Izaine <span>Sousa</span>
        </a>
        <nav className={`nav ${menuAberto ? 'nav-aberta' : ''}`}>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMenuAberto(false)}>
              {l.label}
            </a>
          ))}
          <a
            href="#agendar"
            className="nav-cta"
            onClick={() => setMenuAberto(false)}
          >
            Agendar
          </a>
          <button
            className="nav-admin"
            onClick={() => {
              setMenuAberto(false)
              onAreaAdmin()
            }}
          >
            Área da profissional
          </button>
        </nav>
        {whatsapp && (
          <a
            className="header-whats"
            href={`https://wa.me/55${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        )}
        <button
          className="menu-botao"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
