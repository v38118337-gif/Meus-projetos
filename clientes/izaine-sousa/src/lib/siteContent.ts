export type CampoConteudo = string | string[]
export type ConteudoSite = Record<string, Record<string, CampoConteudo>>

export const SECOES_TEXTO = [
  { id: 'inicio', nome: 'Início', identificacao: 'Topo da página' },
  { id: 'sobre', nome: 'Sobre a profissional', identificacao: 'Seção Sobre a profissional' },
  { id: 'servicos', nome: 'Serviços e valores', identificacao: 'Seção Serviços e valores' },
  { id: 'galeria', nome: 'Galeria', identificacao: 'Seção Galeria' },
  { id: 'regras', nome: 'Para uma boa experiência', identificacao: 'Seção Regras de atendimento' },
  { id: 'depoimentos', nome: 'Depoimentos', identificacao: 'Seção Depoimentos' },
  { id: 'contato', nome: 'Localização e contato', identificacao: 'Seção Contato' },
  { id: 'agendamento', nome: 'Agendamento online', identificacao: 'Seção Agendamento' },
  { id: 'rodape', nome: 'Rodapé', identificacao: 'Final do site' },
] as const

export const CAMPOS_TEXTO: Record<string, { chave: string; nome: string; tipo: 'texto' | 'paragrafos' }[]> = {
  inicio: [
    { chave: 'subtitulo', nome: 'Texto pequeno acima do título principal', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da página', tipo: 'texto' },
    { chave: 'descricao', nome: 'Texto abaixo do título principal', tipo: 'texto' },
    { chave: 'botaoAgendar', nome: 'Texto do botão de agendamento', tipo: 'texto' },
    { chave: 'botaoServicos', nome: 'Texto do botão para ver serviços', tipo: 'texto' },
    { chave: 'menuInicio', nome: 'Texto do link Início no menu', tipo: 'texto' },
    { chave: 'menuSobre', nome: 'Texto do link Sobre no menu', tipo: 'texto' },
    { chave: 'menuServicos', nome: 'Texto do link Serviços no menu', tipo: 'texto' },
    { chave: 'menuGaleria', nome: 'Texto do link Galeria no menu', tipo: 'texto' },
    { chave: 'menuRegras', nome: 'Texto do link Regras no menu', tipo: 'texto' },
    { chave: 'menuContato', nome: 'Texto do link Contato no menu', tipo: 'texto' },
    { chave: 'menuAgendar', nome: 'Texto do botão Agendar no menu', tipo: 'texto' },
    { chave: 'menuAdmin', nome: 'Texto do botão Área da profissional', tipo: 'texto' },
    { chave: 'botaoWhatsApp', nome: 'Texto do botão WhatsApp no cabeçalho', tipo: 'texto' },
  ],
  sobre: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'paragrafos', nome: 'Parágrafos de apresentação', tipo: 'paragrafos' },
    { chave: 'destaque1Titulo', nome: 'Primeiro título de destaque', tipo: 'texto' },
    { chave: 'destaque1Texto', nome: 'Texto do primeiro destaque', tipo: 'texto' },
    { chave: 'destaque2Titulo', nome: 'Segundo título de destaque', tipo: 'texto' },
    { chave: 'destaque2Texto', nome: 'Texto do segundo destaque', tipo: 'texto' },
    { chave: 'destaque3Titulo', nome: 'Terceiro título de destaque', tipo: 'texto' },
    { chave: 'destaque3Texto', nome: 'Texto do terceiro destaque', tipo: 'texto' },
    { chave: 'fraseDestaque', nome: 'Frase do quadro azul', tipo: 'texto' },
    { chave: 'assinatura', nome: 'Assinatura abaixo da frase', tipo: 'texto' },
  ],
  servicos: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'descricao', nome: 'Texto abaixo do título', tipo: 'texto' },
    { chave: 'nota', nome: 'Aviso abaixo dos serviços', tipo: 'texto' },
    { chave: 'botao', nome: 'Texto dos botões de serviço', tipo: 'texto' },
  ],
  galeria: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'descricao', nome: 'Texto abaixo do título', tipo: 'texto' },
    { chave: 'vazia', nome: 'Mensagem quando não houver fotos', tipo: 'texto' },
  ],
  regras: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'descricao', nome: 'Texto abaixo do título', tipo: 'texto' },
    { chave: 'pagamentosTitulo', nome: 'Título da caixa de pagamentos', tipo: 'texto' },
    { chave: 'pagamentosNota', nome: 'Aviso sobre as formas de pagamento', tipo: 'texto' },
  ],
  depoimentos: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'vazio', nome: 'Mensagem quando não houver depoimentos', tipo: 'texto' },
  ],
  contato: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'enderecoTitulo', nome: 'Título do cartão de endereço', tipo: 'texto' },
    { chave: 'mapaBotao', nome: 'Texto do link para o mapa', tipo: 'texto' },
    { chave: 'horariosTitulo', nome: 'Título do cartão de horários', tipo: 'texto' },
    { chave: 'horariosNota', nome: 'Aviso abaixo dos horários', tipo: 'texto' },
    { chave: 'contatoTitulo', nome: 'Título do cartão de contato', tipo: 'texto' },
    { chave: 'contatoNota', nome: 'Aviso abaixo dos contatos', tipo: 'texto' },
  ],
  agendamento: [
    { chave: 'etiqueta', nome: 'Título dourado da seção', tipo: 'texto' },
    { chave: 'titulo', nome: 'Título principal da seção', tipo: 'texto' },
    { chave: 'descricao', nome: 'Texto abaixo do título', tipo: 'texto' },
    { chave: 'aceite', nome: 'Texto de aceite das regras', tipo: 'texto' },
    { chave: 'nota', nome: 'Aviso sobre confirmação da reserva', tipo: 'texto' },
    { chave: 'botao', nome: 'Texto do botão de confirmação', tipo: 'texto' },
  ],
  rodape: [
    { chave: 'nomeMarca', nome: 'Nome exibido na marca do cabeçalho e rodapé', tipo: 'texto' },
    { chave: 'frase', nome: 'Frase abaixo do nome', tipo: 'texto' },
    { chave: 'direitos', nome: 'Texto de direitos autorais (use {ano} para o ano atual)', tipo: 'texto' },
  ],
}

export const CONTEUDO_PADRAO: ConteudoSite = {
  inicio: {
    subtitulo: 'Lash Designer · Designer de Sobrancelhas',
    titulo: 'Realce a sua Beleza Natural',
    descricao: 'Extensão de cílios e design de sobrancelhas com técnica, cuidado e atendimento personalizado em Mauá.',
    botaoAgendar: 'Agendar horário',
    botaoServicos: 'Ver serviços',
    menuInicio: 'Início', menuSobre: 'Sobre', menuServicos: 'Serviços',
    menuGaleria: 'Galeria', menuRegras: 'Regras', menuContato: 'Contato',
    menuAgendar: 'Agendar', menuAdmin: 'Área da profissional', botaoWhatsApp: 'WhatsApp',
  },
  sobre: {
    etiqueta: 'Sobre a profissional',
    titulo: 'Paixão por realçar a sua beleza natural',
    paragrafos: [
      'Sou Izaine Sousa, Lash Designer e Designer de Sobrancelhas especializada em realçar a beleza natural de cada cliente. Trabalho com técnicas atualizadas e produtos de alta qualidade para garantir resultados naturais e duradouros.',
      'Cada atendimento dura aproximadamente 3 horas, dependendo da técnica e da quantidade de fios — um momento só seu, com calma e atenção aos detalhes.',
    ],
    destaque1Titulo: 'Produtos premium',
    destaque1Texto: 'Materiais de alta qualidade e hipoalergênicos.',
    destaque2Titulo: 'Atendimento exclusivo',
    destaque2Texto: 'Cada cliente recebe atenção personalizada.',
    destaque3Titulo: 'Técnicas avançadas',
    destaque3Texto: 'Atualização constante nas tendências do mercado.',
    fraseDestaque: 'Meu compromisso é que você saia do estúdio se sentindo ainda mais confiante e luminosa.',
    assinatura: 'Izaine Sousa',
  },
  servicos: {
    etiqueta: 'Serviços e valores',
    titulo: 'Escolha o seu tratamento',
    descricao: 'Conheça os procedimentos e escolha o que mais combina com você.',
    nota: 'A manutenção só é recomendada até 20 dias após a aplicação e pode ser feita no máximo duas vezes — depois disso, é necessário novo agendamento de aplicação.',
    botao: 'Agendar',
  },
  galeria: {
    etiqueta: 'Galeria',
    titulo: 'Trabalhos e espaço',
    descricao: 'Um pouco do nosso estúdio e dos resultados do nosso trabalho.',
    vazia: 'As fotos estarão disponíveis em breve.',
  },
  regras: {
    etiqueta: 'Para uma boa experiência',
    titulo: 'Regras de atendimento',
    descricao: 'Combinados simples que garantem um momento tranquilo para você e para as demais clientes.',
    pagamentosTitulo: 'Formas de pagamento',
    pagamentosNota: 'A taxa da maquininha no crédito e no débito é informada no local, antes do pagamento.',
  },
  depoimentos: {
    etiqueta: 'Depoimentos',
    titulo: 'O que dizem as clientes',
    vazio: 'Depoimentos serão publicados aqui após autorização das clientes.',
  },
  contato: {
    etiqueta: 'Localização e contato',
    titulo: 'Onde nos encontrar',
    enderecoTitulo: 'Endereço',
    mapaBotao: 'Abrir no Google Maps',
    horariosTitulo: 'Horários',
    horariosNota: 'Horários sujeitos a confirmação pela profissional.',
    contatoTitulo: 'Contato',
    contatoNota: 'O WhatsApp é um canal de dúvidas. Para reservar, use o agendamento online.',
  },
  agendamento: {
    etiqueta: 'Agendamento online',
    titulo: 'Reserve o seu horário',
    descricao: 'Escolha o serviço, o dia e o horário. A reserva fica pendente até a confirmação da profissional.',
    aceite: 'Li e aceito as regras de atendimento, incluindo a tolerância de atraso e as condições de manutenção.',
    nota: 'Sua reserva ficará pendente até a confirmação da profissional pelo WhatsApp.',
    botao: 'Confirmar reserva',
  },
  rodape: {
    nomeMarca: 'Izaine Sousa',
    frase: 'Realce a sua Beleza Natural',
    direitos: '© {ano} Izaine Sousa. Todos os direitos reservados.',
  },
}

export function obterTexto(
  conteudo: ConteudoSite | undefined,
  secao: string,
  campo: string,
  padrao: string,
): string {
  const valor = conteudo?.[secao]?.[campo]
  return typeof valor === 'string' ? valor : padrao
}

export function obterParagrafos(
  conteudo: ConteudoSite | undefined,
  secao: string,
  campo: string,
  padrao: string[],
): string[] {
  const valor = conteudo?.[secao]?.[campo]
  return Array.isArray(valor) ? valor.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : padrao
}
