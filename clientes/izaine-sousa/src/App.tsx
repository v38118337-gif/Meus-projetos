import { useState } from 'react'
import { isAdmin, signIn, signOut } from './lib/auth'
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

export default function App() {
  const [telaAdmin, setTelaAdmin] = useState(false)
  const [sessaoAdmin, setSessaoAdmin] = useState(isAdmin())
  const { config } = useConfiguracoes()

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
      />
      <main>
        <Hero slogan={config.slogan} />
        <Sobre />
        <Servicos />
        <Galeria />
        <Regras regras={config.regras_atendimento} />
        <Depoimentos />
        <Localizacao config={config} />
        <Agendamento />
      </main>
      <Footer config={config} />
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
