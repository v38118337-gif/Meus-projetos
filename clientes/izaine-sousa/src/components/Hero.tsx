import { obterTexto, type ConteudoSite } from '../lib/siteContent'

interface Props {
  slogan?: string
  conteudo?: ConteudoSite
}

export default function Hero({ slogan, conteudo }: Props) {
  return (
    <section className="hero" id="inicio">
      <div className="hero-conteudo">
        <span className="hero-eyebrow">{obterTexto(conteudo, 'inicio', 'subtitulo', 'Lash Designer · Designer de Sobrancelhas')}</span>
        <h1>{obterTexto(conteudo, 'inicio', 'titulo', slogan ?? 'Realce a sua Beleza Natural')}</h1>
        <p>{obterTexto(conteudo, 'inicio', 'descricao', 'Extensão de cílios e design de sobrancelhas com técnica, cuidado e atendimento personalizado em Mauá.')}</p>
        <div className="hero-acoes">
          <a href="#agendar" className="btn btn-primary">{obterTexto(conteudo, 'inicio', 'botaoAgendar', 'Agendar horário')}</a>
          <a href="#servicos" className="btn btn-outline">{obterTexto(conteudo, 'inicio', 'botaoServicos', 'Ver serviços')}</a>
        </div>
      </div>
    </section>
  )
}
