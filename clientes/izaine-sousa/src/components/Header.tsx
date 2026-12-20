import { useEffect, useState } from 'react'
import { obterTexto, type ConteudoSite } from '../lib/siteContent'

interface Props {
  onAreaAdmin: () => void
  whatsapp?: string
  conteudo?: ConteudoSite
}

export default function Header({ onAreaAdmin, whatsapp, conteudo }: Props) {
  const [menuAberto, setMenuAberto] = useState(false)
  const [rolado, setRolado] = useState(false)
  const links = [
    { href: '#inicio', campo: 'menuInicio', padrao: 'Início' },
    { href: '#sobre', campo: 'menuSobre', padrao: 'Sobre' },
    { href: '#servicos', campo: 'menuServicos', padrao: 'Serviços' },
    { href: '#galeria', campo: 'menuGaleria', padrao: 'Galeria' },
    { href: '#regras', campo: 'menuRegras', padrao: 'Regras' },
    { href: '#contato', campo: 'menuContato', padrao: 'Contato' },
  ]

  useEffect(() => {
    const aoRolar = () => setRolado(window.scrollY > 40)
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  return (
    <header className={`header ${rolado ? 'header-solido' : ''}`}>
      <div className="container header-inner">
        <a href="#inicio" className="logo" onClick={() => setMenuAberto(false)}>
          {obterTexto(conteudo, 'rodape', 'nomeMarca', 'Izaine Sousa')}
        </a>
        <nav className={`nav ${menuAberto ? 'nav-aberta' : ''}`}>
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuAberto(false)}>
              {obterTexto(conteudo, 'inicio', link.campo, link.padrao)}
            </a>
          ))}
          <a href="#agendar" className="nav-cta" onClick={() => setMenuAberto(false)}>
            {obterTexto(conteudo, 'inicio', 'menuAgendar', 'Agendar')}
          </a>
          <button className="nav-admin" onClick={() => { setMenuAberto(false); onAreaAdmin() }}>
            {obterTexto(conteudo, 'inicio', 'menuAdmin', 'Área da profissional')}
          </button>
        </nav>
        {whatsapp && (
          <a className="header-whats" href={`https://wa.me/55${whatsapp}`} target="_blank" rel="noopener noreferrer">
            {obterTexto(conteudo, 'inicio', 'botaoWhatsApp', 'WhatsApp')}
          </a>
        )}
        <button className="menu-botao" aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuAberto} onClick={() => setMenuAberto((v) => !v)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
