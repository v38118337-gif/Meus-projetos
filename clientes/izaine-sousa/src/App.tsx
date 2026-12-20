import { useState } from 'react'
import { isAdmin, signOut } from './lib/auth'
import { useConfiguracoes } from './lib/hooks'
import Header from './components/Header'
import Hero from './components/Hero'
import Sobre from './components/Sobre'
import Servicos from './components/Servicos'
import Galeria from './components/Galeria'
import Regras from './components/Regras'
import Depoimentos from './components/Depoimentos'
import Localizacao from './components/Localizacao'
import Agendamento from './components/Agendamento'
import Footer from './components/Footer'
import AdminLogin from './components/admin/AdminLogin'
import Painel from './components/admin/Painel'
import { obterTexto, obterParagrafos, type ConteudoSite } from './lib/siteContent'

export default function App() {
  const [telaAdmin, setTelaAdmin] = useState(false)
  const [sessaoAdmin, setSessaoAdmin] = useState(isAdmin())
  const { config } = useConfiguracoes()
  const conteudo = config.conteudo_site as ConteudoSite | undefined

  if (telaAdmin && sessaoAdmin) {
    return (
      <Painel
        onSair={() => {
          signOut()
          setSessaoAdmin(false)
          setTelaAdmin(false)
        }}
      />
    )
  }

  return (
    <>
      <Header
        onAreaAdmin={() => setTelaAdmin(true)}
        whatsapp={config.whatsapp?.numero}
        conteudo={conteudo}
      />
      <main>
        <Hero slogan={config.slogan} conteudo={conteudo} />
        <Sobre conteudo={conteudo} />
        <Servicos conteudo={conteudo} />
        <Galeria conteudo={conteudo} />
        <Regras regras={config.regras_atendimento} conteudo={conteudo} />
        <Depoimentos conteudo={conteudo} />
        <Localizacao config={config} conteudo={conteudo} />
        <Agendamento conteudo={conteudo} />
      </main>
      <Footer config={config} conteudo={conteudo} />
      {telaAdmin && !sessaoAdmin && (
        <AdminLogin
          onFechar={() => setTelaAdmin(false)}
          onEntrou={() => {
            setSessaoAdmin(true)
          }}
        />
      )}
    </>
  )
}
