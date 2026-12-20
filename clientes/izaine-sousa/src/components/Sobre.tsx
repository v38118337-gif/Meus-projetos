import { obterTexto, obterParagrafos, type ConteudoSite } from '../lib/siteContent'

interface Props { conteudo?: ConteudoSite }

export default function Sobre({ conteudo }: Props) {
  return (
    <section className="section section-alt" id="sobre">
      <div className="container sobre-grid">
        <div className="sobre-texto">
          <span className="section-eyebrow">{obterTexto(conteudo, 'sobre', 'etiqueta', 'Sobre a profissional')}</span>
          <h2 className="section-title">
            {obterTexto(conteudo, 'sobre', 'titulo', 'Paixão por realçar a sua beleza natural')}
          </h2>
          {obterParagrafos(conteudo, 'sobre', 'paragrafos', [
            'Sou Izaine Sousa, Lash Designer e Designer de Sobrancelhas especializada em realçar a beleza natural de cada cliente. Trabalho com técnicas atualizadas e produtos de alta qualidade para garantir resultados naturais e duradouros.',
            'Cada atendimento dura aproximadamente 3 horas, dependendo da técnica e da quantidade de fios — um momento só seu, com calma e atenção aos detalhes.',
          ]).map((paragrafo, indice) => <p key={indice}>{paragrafo}</p>)}
          <ul className="sobre-diferenciais">
            <li>
              <strong>{obterTexto(conteudo, 'sobre', 'destaque1Titulo', 'Produtos premium')}</strong>
              <span>{obterTexto(conteudo, 'sobre', 'destaque1Texto', 'Materiais de alta qualidade e hipoalergênicos.')}</span>
            </li>
            <li>
              <strong>{obterTexto(conteudo, 'sobre', 'destaque2Titulo', 'Atendimento exclusivo')}</strong>
              <span>{obterTexto(conteudo, 'sobre', 'destaque2Texto', 'Cada cliente recebe atenção personalizada.')}</span>
            </li>
            <li>
              <strong>{obterTexto(conteudo, 'sobre', 'destaque3Titulo', 'Técnicas avançadas')}</strong>
              <span>{obterTexto(conteudo, 'sobre', 'destaque3Texto', 'Atualização constante nas tendências do mercado.')}</span>
            </li>
          </ul>
        </div>
        <div className="sobre-destaque">
          <span className="sobre-citacao">“</span>
          <p>
            {obterTexto(conteudo, 'sobre', 'fraseDestaque', 'Meu compromisso é que você saia do estúdio se sentindo ainda mais confiante e luminosa.')}
          </p>
          <span className="sobre-assinatura">{obterTexto(conteudo, 'sobre', 'assinatura', 'Izaine Sousa')}</span>
        </div>
      </div>
    </section>
  )
}
