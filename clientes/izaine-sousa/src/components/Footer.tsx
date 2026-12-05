import type { Configuracoes } from '../lib/types'

interface Props {
  config: Configuracoes
}

export default function Footer({ config }: Props) {
  const endereco = config.endereco
  const instagram = config.instagram

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <span className="logo logo-footer">
            Izaine <span>Sousa</span>
          </span>
          <p className="footer-frase">{config.slogan ?? 'Realce a sua Beleza Natural'}</p>
        </div>
        <div className="footer-info">
          {endereco && (
            <p>
              {endereco.rua}, {endereco.bairro} — {endereco.cidade}
            </p>
          )}
          {instagram && <p>Instagram: {instagram}</p>}
        </div>
      </div>
      <div className="footer-copy">
        <div className="container">
          <p>© {new Date().getFullYear()} Izaine Sousa. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
