import type { Configuracoes } from '../lib/types'
import { obterTexto, type ConteudoSite } from '../lib/siteContent'
interface Props { config: Configuracoes; conteudo?: ConteudoSite }

export default function Footer({ config, conteudo }: Props) {
  const endereco = config.endereco
  const instagram = config.instagram
  const direitos = obterTexto(conteudo, 'rodape', 'direitos', '© {ano} Izaine Sousa. Todos os direitos reservados.').replace('{ano}', String(new Date().getFullYear()))
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div><span className="logo logo-footer">{obterTexto(conteudo, 'rodape', 'nomeMarca', 'Izaine Sousa')}</span><p className="footer-frase">{obterTexto(conteudo, 'rodape', 'frase', config.slogan ?? 'Realce a sua Beleza Natural')}</p></div>
        <div className="footer-info">{endereco && <p>{endereco.rua}, {endereco.bairro} — {endereco.cidade}</p>}{instagram && <p>Instagram: {instagram}</p>}</div>
      </div>
      <div className="footer-copy"><div className="container"><p>{direitos}</p></div></div>
    </footer>
  )
}
