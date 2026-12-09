import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';

const fallbackAddress = 'Rua José Bonassa, 108 — Vila Feital, Mauá–SP, CEP 09333-400';
const money = (cents) => (Number(cents || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const slug = (value) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function App() {
  const isAdmin = window.location.pathname.startsWith('/admin');
  return isAdmin ? <Admin /> : <PublicSite />;
}

function PublicSite() {
  const [profile, setProfile] = useState({ business_name: 'VL Studio de Beleza', responsible_name: 'Valéria Guedes Limoni Malta' });
  const [address, setAddress] = useState(fallbackAddress);
  const [services, setServices] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      const [settings, serviceResult, proResult, galleryResult, reviewResult] = await Promise.all([
        supabase.from('site_settings').select('key,value').in('key', ['public_profile','address']),
        supabase.from('services').select('id,name,description,duration_minutes,price_cents,promotional_price_cents').eq('active', true).order('sort_order'),
        supabase.from('professionals').select('id,display_name,bio,avatar_path').eq('active', true),
        supabase.from('gallery_items').select('id,title,description,storage_path,alt_text').eq('published', true).order('sort_order'),
        supabase.from('reviews').select('id,customer_name,rating,comment').eq('published', true).order('created_at', { ascending: false }).limit(6),
      ]);
      if (!active) return;
      const rows = settings.data || [];
      const p = rows.find(x => x.key === 'public_profile')?.value;
      const a = rows.find(x => x.key === 'address')?.value;
      if (p) setProfile(p);
      if (a) setAddress([a.street, a.number, a.neighborhood, [a.city, a.state].filter(Boolean).join('–'), a.postal_code ? 'CEP ' + a.postal_code : ''].filter(Boolean).join(' — '));
      setServices(serviceResult.data || []);
      setProfessionals(proResult.data || []);
      setGallery((galleryResult.data || []).map(item => ({ ...item, url: supabase.storage.from('vl-studio-gallery').getPublicUrl(item.storage_path).data.publicUrl })));
      setReviews(reviewResult.data || []);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  const hasBookingSetup = services.length > 0 && professionals.length > 0;
  return (
    <div className="site-shell">
      <div className="topline"><span>BELEZA COM INTENÇÃO</span><span>MAUÁ · SÃO PAULO</span></div>
      <header className="header">
        <a className="brand" href="#inicio" aria-label="VL Studio início"><span className="brand-mark">VL</span><span><b>{profile.business_name}</b><small>STUDIO DE BELEZA</small></span></a>
        <nav><a href="#sobre">O espaço</a><a href="#servicos">Serviços</a><a href="#galeria">Galeria</a><a href="#contato">Contato</a></nav>
        <button className="button button-dark header-cta" onClick={() => setBookingOpen(true)}>Agendar horário <span>↗</span></button>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow"><span></span> SEU MOMENTO, SUA BELEZA</p>
            <h1>Realce o que<br/><em>já existe</em> em você.</h1>
            <p className="hero-text">Um espaço para desacelerar, cuidar de si e se sentir ainda mais confiante. Beleza com acolhimento em cada detalhe.</p>
            <div className="hero-actions"><button className="button button-dark" onClick={() => setBookingOpen(true)}>Encontre seu horário <span>↗</span></button><a className="text-link" href="#sobre">Conheça o studio <span>↓</span></a></div>
            <div className="hero-note"><span className="note-line"></span><span>ATENDIMENTO COM CUIDADO<br/>E ATENÇÃO A CADA DETALHE</span></div>
          </div>
          <div className="hero-visual">
            <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85" alt="Ambiente de salão de beleza elegante" />
            <div className="hero-stamp"><span>VL</span><small>BELEZA<br/>ESSENCIAL</small></div>
            <div className="image-caption">UM TEMPO PARA VOCÊ <span>✳</span></div>
          </div>
          <div className="hero-index">01 <span>/</span> 04</div>
        </section>

        <section className="intro section-pad" id="sobre">
          <div className="section-kicker">01 / SOBRE O STUDIO</div>
          <div className="intro-main"><p className="eyebrow">MAIS QUE BELEZA, UMA EXPERIÊNCIA</p><h2>Seu cuidado merece<br/><em>um lugar especial.</em></h2></div>
          <div className="intro-aside"><p>O VL Studio de Beleza nasceu para transformar o cuidado pessoal em um momento leve, tranquilo e cheio de autoestima.</p><p className="signature">Com carinho, <strong>Valéria</strong></p></div>
        </section>

        <section className="services section-pad" id="servicos">
          <div className="section-head"><div><div className="section-kicker">02 / CUIDADOS</div><h2>Um cuidado para<br/><em>cada versão sua.</em></h2></div><p>Conheça os serviços disponíveis no studio. Os detalhes e valores são apresentados conforme o cadastro atualizado.</p></div>
          {loading ? <div className="loading-line">Carregando serviços...</div> : services.length ? (
            <div className="service-grid">{services.map((service, i) => <article className="service-card" key={service.id}><span className="service-number">0{i + 1}</span><div><h3>{service.name}</h3><p>{service.description || 'Um cuidado pensado para você.'}</p></div><div className="service-bottom"><span>{service.duration_minutes} min</span><strong>{money(service.promotional_price_cents ?? service.price_cents)}</strong></div></article>)}</div>
          ) : <div className="empty-state"><span className="empty-symbol">✳</span><div><h3>Novidades em breve</h3><p>Estamos atualizando a lista de serviços. Entre em contato para consultar os atendimentos disponíveis.</p></div></div>}
        </section>

        <section className="quote-band"><span className="quote-mark">“</span><p>O melhor resultado é aquele que faz você se sentir<br/><em>bem na própria pele.</em></p><span className="quote-flower">✳</span></section>

        <section className="gallery section-pad" id="galeria">
          <div className="section-head"><div><div className="section-kicker">03 / INSPIRAÇÃO</div><h2>Detalhes que<br/><em>fazem diferença.</em></h2></div><p>Um pouco do nosso espaço, dos cuidados e da beleza que acontece por aqui.</p></div>
          {gallery.length ? <div className="gallery-grid">{gallery.map((item, i) => <figure className={i === 0 ? 'gallery-large' : ''} key={item.id}><img src={item.url} alt={item.alt_text || item.title || 'Imagem do VL Studio'} loading="lazy"/>{item.title && <figcaption>{item.title}</figcaption>}</figure>)}</div> : <div className="gallery-empty"><div className="gallery-placeholder"><span>VL</span></div><p>Estamos preparando nossa galeria. Volte em breve para ver os registros do studio.</p></div>}
        </section>

        {reviews.length > 0 && <section className="reviews section-pad"><div className="section-kicker">04 / EXPERIÊNCIAS</div><h2>Quem vive, <em>recomenda.</em></h2><div className="review-grid">{reviews.map(r => <article key={r.id}><div className="stars">{'★'.repeat(r.rating)}</div><p>“{r.comment}”</p><strong>{r.customer_name}</strong></article>)}</div></section>}

        <section className="contact section-pad" id="contato">
          <div className="contact-left"><div className="section-kicker">FALE COM O STUDIO</div><h2>Seu próximo<br/><em>momento começa aqui.</em></h2><p>Será um prazer receber você.</p><button className="button button-light" onClick={() => setBookingOpen(true)}>Solicitar agendamento <span>↗</span></button></div>
          <div className="contact-right"><div><span>ENDEREÇO</span><p>{address || fallbackAddress}</p><a href="https://www.google.com/maps/search/?api=1&query=Rua+Jos%C3%A9+Bonassa+108+Vila+Feital+Mau%C3%A1+SP" target="_blank" rel="noreferrer">Ver rota no mapa ↗</a></div><div><span>RESPONSÁVEL</span><p>{profile.responsible_name || 'Equipe VL Studio'}</p></div><div><span>LOCALIZAÇÃO</span><p>Vila Feital · Mauá, São Paulo</p></div></div>
        </section>
      </main>
      <footer className="footer"><a className="brand brand-footer" href="#inicio"><span className="brand-mark">VL</span><span><b>{profile.business_name}</b><small>STUDIO DE BELEZA</small></span></a><span>BELEZA COM INTENÇÃO · MAUÁ/SP</span><a href="/admin" className="admin-link">Área administrativa</a><span>© {new Date().getFullYear()} · Todos os direitos reservados.</span></footer>
      {bookingOpen && <BookingModal services={services} professionals={professionals} onClose={() => setBookingOpen(false)} onDone={setNotice}/>}
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
    </div>
  );
}

function BookingModal({ services, professionals, onClose, onDone }) {
  const [form, setForm] = useState({ name:'', phone:'', email:'', service:'', professional:'', date:'', time:'', notes:'' });
  const [hours, setHours] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const selectedService = services.find(s => s.id === form.service);
  const selectedProfessional = professionals.find(p => p.id === form.professional);
  useEffect(() => { supabase.from('business_hours').select('*').eq('active', true).then(({data}) => setHours(data || [])); }, []);
  const slots = useMemo(() => {
    if (!form.date || !selectedService || !form.professional) return [];
    const date = new Date(form.date + 'T12:00:00Z');
    const hour = hours.find(h => h.weekday === date.getDay());
    if (!hour) return [];
    const [oh, om] = hour.opens_at.split(':').map(Number);
    const [ch, cm] = hour.closes_at.split(':').map(Number);
    const start = oh * 60 + om;
    const end = ch * 60 + cm - selectedService.duration_minutes;
    const step = Number(hour.slot_interval_minutes || 15);
    const result = [];
    for (let minute = start; minute <= end; minute += step) result.push(String(Math.floor(minute / 60)).padStart(2,'0') + ':' + String(minute % 60).padStart(2,'0'));
    return result;
  }, [form.date, form.professional, selectedService, hours]);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    const startsAt = new Date(form.date + 'T' + form.time + ':00-03:00').toISOString();
    const { data, error } = await supabase.functions.invoke('public-booking', {
      body: {
        name: form.name, phone: form.phone, email: form.email || null,
        service_id: form.service, professional_id: form.professional,
        starts_at: startsAt, notes: form.notes || null, website: ''
      }
    });
    setBusy(false);
    if (error || data?.error) { setMessage(data?.error || error?.message || 'Não foi possível solicitar esse horário.'); return; }
    onDone('Solicitação enviada! O studio confirmará seu agendamento.');
    onClose();
  }
  if (!services.length || !professionals.length) return <div className="modal-backdrop" onMouseDown={onClose}><div className="booking-modal compact" onMouseDown={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button><span className="section-kicker">AGENDAMENTO</span><h2>Estamos organizando<br/><em>a agenda.</em></h2><p>Os horários serão liberados assim que os serviços e profissionais forem cadastrados. Volte em breve.</p><button className="button button-dark" onClick={onClose}>Entendi</button></div></div>;
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="booking-modal" onMouseDown={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button><span className="section-kicker">AGENDE SEU MOMENTO</span><h2>Vamos encontrar<br/><em>seu horário.</em></h2><form onSubmit={submit}>
    <input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="honeypot" />
    <label>Seu nome<input required minLength="2" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
    <div className="form-row"><label>WhatsApp / telefone<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="(11) 99999-9999"/></label><label>E-mail (opcional)<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label></div>
    <label>Serviço<select required value={form.service} onChange={e=>setForm({...form,service:e.target.value,professional:'',time:''})}><option value="">Selecione</option>{services.map(s=><option key={s.id} value={s.id}>{s.name} · {money(s.promotional_price_cents ?? s.price_cents)}</option>)}</select></label>
    <label>Profissional<select required value={form.professional} onChange={e=>setForm({...form,professional:e.target.value,time:''})}><option value="">Selecione</option>{professionals.map(p=><option key={p.id} value={p.id}>{p.display_name}</option>)}</select></label>
    <div className="form-row"><label>Data<input required type="date" min={new Date().toLocaleDateString('en-CA')} value={form.date} onChange={e=>setForm({...form,date:e.target.value,time:''})}/></label><label>Horário<select required value={form.time} onChange={e=>setForm({...form,time:e.target.value})}><option value="">Selecione</option>{slots.map(t=><option key={t}>{t}</option>)}</select></label></div>
    <label>Observações (opcional)<textarea rows="2" maxLength="500" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
    {message && <p className="form-error">{message}</p>}<p className="form-hint">Sua solicitação ficará pendente até a confirmação do studio.</p>
    <button className="button button-dark submit-button" disabled={busy || !form.time}>{busy ? 'Enviando...' : 'Solicitar horário'} <span>↗</span></button>
  </form></div></div>;
}

function Admin() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [hours, setHours] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from('staff_profiles').select('full_name,role,active').eq('user_id', session.user.id).single().then(({data}) => {
      if (data?.active && ['owner','manager'].includes(data.role)) setProfile(data);
      else { setError('Seu usuário não tem permissão de administrador.'); supabase.auth.signOut(); }
    });
  }, [session]);

  async function load() {
    const [a,s,p,g,h] = await Promise.all([
      supabase.from('appointments').select('id,starts_at,ends_at,status,customer_notes,customers(full_name,phone),services(name),professionals(display_name)').order('starts_at',{ascending:true}).limit(100),
      supabase.from('services').select('*').order('sort_order'),
      supabase.from('professionals').select('*').order('display_name'),
      supabase.from('gallery_items').select('*').order('sort_order'),
      supabase.from('business_hours').select('*').order('weekday'),
    ]);
    setAppointments(a.data || []); setServices(s.data || []); setProfessionals(p.data || []); setGallery(g.data || []); setHours(h.data || []);
  }
  useEffect(() => { if (profile) load(); }, [profile]);
  async function login(e) {
    e.preventDefault(); setBusy(true); setError('');
    const {error} = await supabase.auth.signInWithPassword({email,password});
    setBusy(false); if (error) setError('E-mail ou senha inválidos. Confira suas credenciais.');
  }
  async function updateStatus(id,status) {
    const {error} = await supabase.from('appointments').update({status}).eq('id',id);
    if (error) setError(error.message); else load();
  }
  async function addService(e) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    const {error} = await supabase.from('services').insert({name:f.get('name'),description:f.get('description'),duration_minutes:Number(f.get('duration')),price_cents:Math.round(Number(f.get('price'))*100),active:true});
    if (error) setError(error.message); else {form.reset();load();}
  }
  async function addProfessional(e) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    const {data,error} = await supabase.from('professionals').insert({display_name:f.get('name'),bio:f.get('bio'),active:true}).select().single();
    if (error) {setError(error.message);return;}
    const chosen = f.getAll('services');
    if (chosen.length) {
      const {error:linkError} = await supabase.from('professional_services').insert(chosen.map(service_id=>({professional_id:data.id,service_id})));
      if (linkError) setError(linkError.message);
    }
    form.reset();load();
  }
  async function saveHours(e) {
    e.preventDefault(); const form = e.currentTarget; const values = new FormData(form);
    for (let weekday = 0; weekday < 7; weekday++) {
      const active = values.get('active-' + weekday) === 'on';
      const existing = hours.find(item => item.weekday === weekday);
      if (active) {
        const opens_at = values.get('open-' + weekday);
        const closes_at = values.get('close-' + weekday);
        const slot_interval_minutes = Number(values.get('interval-' + weekday));
        if (!opens_at || !closes_at || opens_at >= closes_at) { setError('Confira os horários de abertura e fechamento de cada dia ativo.'); return; }
        const {error} = await supabase.from('business_hours').upsert({weekday,opens_at,closes_at,slot_interval_minutes,active:true},{onConflict:'weekday'});
        if (error) { setError(error.message); return; }
      } else if (existing) {
        const {error} = await supabase.from('business_hours').update({active:false}).eq('weekday',weekday);
        if (error) { setError(error.message); return; }
      }
    }
    load();
  }
  async function addGallery(e) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const file=f.get('image');
    if (!file || !file.size) return;
    setBusy(true); const path = Date.now() + '-' + slug(file.name);
    const {error:uploadError} = await supabase.storage.from('vl-studio-gallery').upload(path,file,{upsert:false,contentType:file.type});
    if (uploadError) {setError(uploadError.message);setBusy(false);return;}
    const {error:rowError} = await supabase.from('gallery_items').insert({title:f.get('title') || null,alt_text:f.get('title') || 'Imagem do VL Studio',storage_path:path,published:true});
    if (rowError) setError(rowError.message);
    setBusy(false);form.reset();load();
  }
  if (!session) return <div className="admin-login"><a href="/" className="back-home">← Voltar ao site</a><div className="login-card"><span className="brand-mark">VL</span><span className="section-kicker">PAINEL ADMINISTRATIVO</span><h1>Acesso do<br/><em>studio.</em></h1><form onSubmit={login}><label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Senha<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark submit-button" disabled={busy}>{busy?'Entrando...':'Entrar no painel'} ↗</button></form><p className="form-hint">Acesso restrito à equipe autorizada.</p></div></div>;
  if (!profile) return <div className="admin-login"><div className="login-card"><span className="section-kicker">VERIFICANDO ACESSO</span><h2>Um instante...</h2>{error && <p className="form-error">{error}</p>}</div></div>;
  return <div className="admin-shell"><aside className="admin-sidebar"><a href="/" className="brand"><span className="brand-mark">VL</span><span><b>VL Studio</b><small>ADMINISTRAÇÃO</small></span></a><p>Olá, {profile.full_name || 'equipe'}.</p>{[['appointments','Agendamentos'],['services','Serviços'],['team','Profissionais'],['hours','Horários'],['gallery','Galeria']].map(([id,label])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}>{label}</button>)}<button className="logout" onClick={()=>supabase.auth.signOut()}>Sair da conta ↗</button></aside>
    <main className="admin-content"><div className="admin-top"><div><span className="section-kicker">GESTÃO DO STUDIO</span><h1>{({appointments:'Agendamentos',services:'Serviços',team:'Profissionais',hours:'Horários',gallery:'Galeria'})[tab]}</h1></div><button className="button button-outline" onClick={load}>Atualizar ↻</button></div>
    {error && <p className="admin-alert">{error}<button onClick={()=>setError('')}>×</button></p>}
    {tab==='appointments' && <div className="admin-list">{appointments.length?appointments.map(a=><article key={a.id} className="admin-row"><div><strong>{a.customers?.full_name || 'Cliente'}</strong><p>{a.services?.name} · {a.professionals?.display_name}</p><small>{new Date(a.starts_at).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})} · {a.customers?.phone}</small></div><div className="row-actions"><span className={'status '+a.status}>{a.status}</span><select value={a.status} onChange={e=>updateStatus(a.id,e.target.value)}><option value="pending">Pendente</option><option value="confirmed">Confirmado</option><option value="completed">Concluído</option><option value="cancelled">Cancelado</option><option value="no_show">Não compareceu</option></select></div></article>):<p className="admin-empty">Ainda não há solicitações de agendamento.</p>}</div>}
    {tab==='services' && <><form className="admin-form" onSubmit={addService}><h3>Cadastrar serviço</h3><div className="form-row"><label>Nome<input name="name" required/></label><label>Duração (minutos)<input name="duration" type="number" min="5" max="600" defaultValue="60" required/></label><label>Preço (R$)<input name="price" type="number" min="0" step="0.01" required/></label></div><label>Descrição<input name="description"/></label><button className="button button-dark">Adicionar serviço</button></form><div className="admin-list">{services.map(s=><article className="admin-row" key={s.id}><div><strong>{s.name}</strong><p>{s.duration_minutes} min · {money(s.price_cents)}</p></div><button className="small-action" onClick={async()=>{await supabase.from('services').update({active:!s.active}).eq('id',s.id);load();}}>{s.active?'Desativar':'Ativar'}</button></article>)}</div></>}
    {tab==='team' && <><form className="admin-form" onSubmit={addProfessional}><h3>Cadastrar profissional</h3><label>Nome<input name="name" required/></label><label>Apresentação<input name="bio"/></label><fieldset><legend>Serviços realizados</legend>{services.map(s=><label className="check-label" key={s.id}><input type="checkbox" name="services" value={s.id}/>{s.name}</label>)}</fieldset><button className="button button-dark">Adicionar profissional</button></form><div className="admin-list">{professionals.map(p=><article className="admin-row" key={p.id}><strong>{p.display_name}</strong><button className="small-action" onClick={async()=>{await supabase.from('professionals').update({active:!p.active}).eq('id',p.id);load();}}>{p.active?'Desativar':'Ativar'}</button></article>)}</div></>}
    {tab==='hours' && <form className="admin-form hours-form" onSubmit={saveHours}><h3>Horários de funcionamento</h3><p className="form-hint">Preencha somente os dias em que o studio atende. Esses horários controlam as opções exibidas no agendamento público.</p>{['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'].map((day,i)=>{const h=hours.find(item=>item.weekday===i);return <div className="hours-row" key={i}><label className="hours-active"><input type="checkbox" name={'active-'+i} defaultChecked={!!h?.active}/>{day}</label><label>Abre<input type="time" name={'open-'+i} defaultValue={h?.opens_at?.slice(0,5)||''}/></label><label>Fecha<input type="time" name={'close-'+i} defaultValue={h?.closes_at?.slice(0,5)||''}/></label><label>Intervalo<select name={'interval-'+i} defaultValue={h?.slot_interval_minutes||15}><option value="15">15 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></select></label></div>})}<button className="button button-dark">Salvar horários</button></form>}
    {tab==='gallery' && <><form className="admin-form" onSubmit={addGallery}><h3>Adicionar foto à galeria</h3><label>Título<input name="title"/></label><label>Imagem<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required/></label><p className="form-hint">JPG, PNG ou WebP · até 8 MB. As imagens publicadas ficam visíveis no site.</p><button className="button button-dark" disabled={busy}>{busy?'Enviando...':'Enviar imagem'}</button></form><div className="admin-list">{gallery.map(g=><article className="admin-row" key={g.id}><div><strong>{g.title || g.storage_path}</strong><small>{g.published?'Publicada':'Oculta'}</small></div><button className="small-action" onClick={async()=>{await supabase.from('gallery_items').update({published:!g.published}).eq('id',g.id);load();}}>{g.published?'Ocultar':'Publicar'}</button></article>)}</div></>}
    </main></div>;
}

export default App;