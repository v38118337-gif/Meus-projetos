import type { Configuracoes } from '../lib/types'
import { useHorarios } from '../lib/hooks'
import { DIAS_SEMANA } from '../lib/types'

interface Props {
  config: Configuracoes
}

export default function Localizacao({ config }: Props) {
  const { horarios } = useHorarios()
  const endereco = config.endereco
  const enderecoTexto = endereco
    ? `${endereco.rua}, ${endereco.bairro}, ${endereco.cidade} - CEP ${endereco.cep}`
    : 'Endereço em atualização.'

  const mapaUrl = endereco
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${endereco.rua}, ${endereco.bairro}, ${endereco.cidade}`
      )}`
    : undefined

  const whatsapp = config.whatsapp?.numero

  return (
    <section className="section" id="contato">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Localização e contato</span>
          <h2 className="section-title">Onde nos encontrar</h2>
        </div>

        <div className="contato-grid">
          <div className="contato-card">
            <h3>Endereço</h3>
            <p>{enderecoTexto}</p>
            {mapaUrl && (
              <a
                href={mapaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contato-link"
              >
                Abrir no Google Maps
              </a>
            )}
          </div>

          <div className="contato-card">
            <h3>Horários</h3>
            <ul className="horarios-lista">
              {DIAS_SEMANA.map((nome, i) => {
                const h = horarios.find((x) => x.dia_semana === i)
                return (
                  <li key={nome}>
                    <span>{nome}</span>
                    <strong>
                      {!h || !h.aberto
                        ? 'Fechado'
                        : `${h.hora_inicio.slice(0, 5)} – ${h.hora_fim.slice(0, 5)}`}
                    </strong>
                  </li>
                )
              })}
            </ul>
            <p className="horarios-nota">
              Horários sujeitos a confirmação pela profissional.
            </p>
          </div>

          <div className="contato-card">
            <h3>Contato</h3>
            {whatsapp && (
              <a
                href={`https://wa.me/55${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="contato-link"
              >
                WhatsApp: ({whatsapp.slice(0, 2)}) {whatsapp.slice(2, 7)}-
                {whatsapp.slice(7)}
              </a>
            )}
            {config.instagram && (
              <a
                href={`https://instagram.com/${config.instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="contato-link"
              >
                Instagram: {config.instagram}
              </a>
            )}
            <p className="horarios-nota">
              O WhatsApp é um canal de dúvidas. Para reservar, use o
              agendamento online.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
