interface Props {
  slogan?: string
}

export default function Hero({ slogan }: Props) {
  return (
    <section className="hero" id="inicio">
      <div className="hero-conteudo">
        <span className="hero-eyebrow">Lash Designer · Designer de Sobrancelhas</span>
        <h1>
          {slogan ?? 'Realce a sua Beleza Natural'}
        </h1>
        <p>
          Extensão de cílios e design de sobrancelhas com técnica, cuidado e
          atendimento personalizado em Mauá.
        </p>
        <div className="hero-acoes">
          <a href="#agendar" className="btn btn-primary">
            Agendar horário
          </a>
          <a href="#servicos" className="btn btn-outline">
            Ver serviços
          </a>
        </div>
      </div>
    </section>
  )
}
