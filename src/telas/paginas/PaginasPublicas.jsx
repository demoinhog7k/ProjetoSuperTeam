import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';
import { solicitarApi } from '../../modelos/clienteApi.js';
import communityPoster from '../../recursos/cartaz-comunidade-super-team.png';
import logoSuperTeam from '../../recursos/logotipo-redondo-super-team.jpg';

export function PaginaInicial() {
    return <main>
        <section className="home-hero"><div className="hero-shade" /><img className="hero-logo" src={logoSuperTeam} alt="Logotipo do Super TEAM" /><div className="hero-copy"><p className="eyebrow">COMUNIDADE DE AUTISTAS ADULTOS · PRESIDENTE PRUDENTE</p><h1>Empoderamento para a emancipação social.</h1><p>Um espaço de acolhimento, convivência e troca, criado para adultos autistas e suas diferentes formas de viver o mundo.</p><div className="hero-actions"><Link className="button button-light" to="/cadastro">Quero fazer parte <span aria-hidden="true">→</span></Link><Link className="hero-secondary" to="/sobre">Conheça a comunidade</Link></div></div><div className="hero-index"><span>01</span><span>COMUNIDADE · APOIO · AUTONOMIA</span></div></section>
        <section className="content-width home-intro"><div><p className="eyebrow">UM LUGAR PARA PERTENCER</p><h2>O encontro acontece no seu próprio ritmo.</h2></div><p>O Super TEAM aproxima adultos autistas para compartilhar experiências, desenvolver autonomia e construir uma rede de apoio sem julgamentos. A participação na comunidade privada começa depois da análise da candidatura.</p></section>
        <section className="content-width home-feature-band"><div className="feature-photo community-poster-frame"><img src={communityPoster} alt="Cartaz da comunidade Super TEAM de autistas adultos de Presidente Prudente" /></div><div className="feature-copy"><p className="eyebrow">AUTISMO NA VIDA ADULTA</p><h2>Informação que acolhe. Convivência que fortalece.</h2><p>Diagnóstico, relações, trabalho e sensibilidade sensorial fazem parte de jornadas diferentes. Aqui, informação e apoio caminham juntos.</p><Link className="underlined-link" to="/sobre">Nossa história <span aria-hidden="true">↗</span></Link></div></section>
        <section className="access-section"><div className="content-width access-inner"><div><p className="eyebrow">ACESSO À COMUNIDADE</p><h2>Um processo de entrada claro e cuidadoso.</h2><p>Para proteger a privacidade de quem participa, a área de membros é liberada após a análise da candidatura pela equipe.</p></div><ol className="access-steps"><li><b>01</b><span>Preencha seus dados e conheça a finalidade da coleta.</span></li><li><b>02</b><span>Envie o documento comprobatório pelo canal privado da equipe.</span></li><li><b>03</b><span>Aguarde a análise. O acesso só é liberado após aprovação.</span></li></ol><Link className="button" to="/cadastro">Iniciar candidatura <span aria-hidden="true">→</span></Link></div></section>
        <section className="content-width contact-strip"><div><p className="eyebrow">ENCONTROS PRESENCIAIS</p><h2>Presidente Prudente, SP</h2><p>Reuniões quinzenais aos sábados, às 13h10 · Rua Dona Leocrizia, 155.</p></div><a href="tel:+5518996391082" className="contact-phone">(18) 99639-1082 <span aria-hidden="true">↗</span></a></section>
    </main>;
}

export function PaginaSobre() {
    return <main className="content-width page-stack about-page"><section className="about-heading"><div><p className="eyebrow">QUEM SOMOS</p><h1>Uma comunidade para existir sem precisar se explicar o tempo todo.</h1></div><p>O Super TEAM é um espaço seguro de acolhimento, troca de experiências e fortalecimento mútuo para adultos autistas.</p></section><div className="about-image community-poster-display"><img src={communityPoster} alt="Cartaz Super TEAM com informações de contato da comunidade" /></div><section className="about-story"><div><p className="eyebrow">NOSSA ORIGEM</p><h2>Uma rede de apoio para a vida adulta.</h2></div><div><p>A comunidade nasceu da percepção do psicólogo e neuropsicólogo Silvio Santos Tomazin sobre a falta de espaços voltados à população autista adulta em Presidente Prudente.</p><p>Desde então, o propósito é oferecer um lugar para conexão, convivência e desenvolvimento de autonomia, respeitando as diferenças e os limites de cada pessoa.</p></div></section><section className="founder-row"><div><p className="eyebrow">FUNDADOR E COORDENAÇÃO</p><h2>Silvio Santos Tomazin</h2><p>Psicólogo e Neuropsicólogo · CRP 06/142790</p><p>Atendimentos e dúvidas: <a href="tel:+5518996391082">(18) 99639-1082</a></p></div><Link className="button" to="/cadastro">Conhecer o processo de entrada <span aria-hidden="true">→</span></Link></section></main>;
}

export function PaginaCandidatura() {
    const { solicitarVerificacaoCandidatura, confirmarVerificacaoCandidatura, reenviarVerificacaoCandidatura } = usarControladorSite();
    const [fileName, setFileName] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
    const [erro, definirErro] = useState('');
    const [estados, setStates] = useState([]);
    const [uf, setUf] = useState('');
    const [city, setCity] = useState('');
    const [municipios, setMunicipalities] = useState([]);
    const [loadingStates, setLoadingStates] = useState(true);
    const [loadingMunicipalities, setLoadingMunicipalities] = useState(false);
    const [locationError, setLocationError] = useState('');
    const [pendingEmail, setPendingEmail] = useState('');
    const [verificationOpen, setVerificationOpen] = useState(false);
    const [verificationPin, setVerificationPin] = useState('');
    const [verificationError, setVerificationError] = useState('');
    const [verificationSeconds, setVerificationSeconds] = useState(0);
    const [resendSeconds, setResendSeconds] = useState(0);
    const [remainingResends, setRemainingResends] = useState(0);
    const [requestingVerification, setRequestingVerification] = useState(false);
    const [verifyingEmail, setVerifyingEmail] = useState(false);
    const [privacyOpen, setPrivacyOpen] = useState(false);
    const [privacyRead, setPrivacyRead] = useState(false);
    const [consentAccepted, setConsentAccepted] = useState(false);
    const privacyContentRef = useRef(null);
    const hoje = new Date();
    const dataMaximaNascimento = new Date(Date.UTC(hoje.getUTCFullYear() - 16, hoje.getUTCMonth(), hoje.getUTCDate())).toISOString().slice(0, 10);
    const dataMinimaNascimento = new Date(Date.UTC(hoje.getUTCFullYear() - 120, hoje.getUTCMonth(), hoje.getUTCDate())).toISOString().slice(0, 10);

    useEffect(() => {
        if (!privacyOpen) return;
        const content = privacyContentRef.current;
        if (content && content.scrollHeight <= content.clientHeight + 1) setPrivacyRead(true);
    }, [privacyOpen]);

    useEffect(() => {
        if (!verificationOpen || verificationSeconds <= 0) return undefined;
        const temporizador = window.setInterval(() => {
            setVerificationSeconds((seconds) => Math.max(0, seconds - 1));
            setResendSeconds((seconds) => Math.max(0, seconds - 1));
        }, 1000);
        return () => window.clearInterval(temporizador);
    }, [verificationOpen, verificationSeconds]);

    useEffect(() => {
        let mounted = true;
        solicitarApi('/api/reference/states')
            .then((resultado) => {
                if (!Array.isArray(resultado.states)) throw new Error('A lista de estados retornada pela API é inválida.');
                if (mounted) setStates(resultado.states);
            })
            .catch((requestError) => {
                if (mounted) setLocationError(requestError.message);
            })
            .finally(() => {
                if (mounted) setLoadingStates(false);
            });
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        let mounted = true;
        if (!uf) {
            setMunicipalities([]);
            setLoadingMunicipalities(false);
            return () => { mounted = false; };
        }

        setMunicipalities([]);
        setLoadingMunicipalities(true);
        setLocationError('');
        solicitarApi(`/api/reference/municipalities?uf=${encodeURIComponent(uf)}`)
            .then((resultado) => {
                if (!Array.isArray(resultado.municipalities)) throw new Error('A lista de cidades retornada pela API é inválida.');
                if (mounted) setMunicipalities(resultado.municipalities);
            })
            .catch((requestError) => {
                if (mounted) setLocationError(requestError.message);
            })
            .finally(() => {
                if (mounted) setLoadingMunicipalities(false);
            });
        return () => { mounted = false; };
    }, [uf]);

    const aoEnviar = async (evento) => {
        evento.preventDefault();
        if (!consentAccepted) {
            definirErro('Leia o aviso de privacidade e confirme a autorização para continuar.');
            return;
        }
        const dados = new FormData(evento.currentTarget);
        if (dados.get('password') !== dados.get('passwordConfirmation')) {
            definirErro('As senhas não coincidem.');
            return;
        }
        const arquivo = dados.get('clinicalDocument');
        const selectedCity = String(dados.get('city') || '').trim();
        if (!uf || !estados.some((item) => item.uf === uf)) {
            definirErro('Selecione um estado válido.');
            return;
        }
        if (!municipios.includes(selectedCity)) {
            definirErro('Selecione uma cidade da lista do estado escolhido.');
            return;
        }
        if (!arquivo || !arquivo.size) { definirErro('Selecione um documento para continuar.'); return; }
        if (!['application/pdf', 'image/png', 'image/jpeg'].includes(arquivo.type)) { definirErro('Formato não aceito. Envie PDF, PNG ou JPG.'); return; }
        if (arquivo.size > 10 * 1024 * 1024) { definirErro('O arquivo deve ter até 10 MB.'); return; }
        setRequestingVerification(true);
        definirErro('');
        const resultado = await solicitarVerificacaoCandidatura({
            firstName: dados.get('firstName'),
            lastName: dados.get('lastName'),
            birthDate: dados.get('birthDate'),
            gender: dados.get('gender'),
            uf,
            city: selectedCity,
            email: dados.get('email'),
            password: dados.get('password'),
            supportLevel: dados.get('supportLevel'),
            consent: dados.get('consent') || '',
            clinicalDocument: arquivo
        });
        setRequestingVerification(false);
        if (!resultado) {
            definirErro('Não foi possível enviar o código. Confira os dados e a configuração de e-mail do sistema.');
            return;
        }
        if (resultado.verificationPending) {
            setPendingEmail(resultado.email);
            setVerificationSeconds(resultado.expiresInSeconds);
            setResendSeconds(resultado.resendAfterSeconds);
            setRemainingResends(resultado.remainingResends);
            setVerificationPin('');
            setVerificationError('');
            setVerificationOpen(true);
            return;
        }
        if (resultado.alreadyVerified) return;
        setPendingEmail(resultado.email);
        setVerificationSeconds(resultado.expiresInSeconds);
        setResendSeconds(resultado.resendAfterSeconds);
        setRemainingResends(resultado.remainingResends);
        setVerificationPin('');
        setVerificationError('');
        setVerificationOpen(true);
    };
    const confirmarEmail = async (evento) => {
        evento.preventDefault();
        if (!/^\d{6}$/.test(verificationPin)) {
            setVerificationError('Digite o código de 6 números enviado por e-mail.');
            return;
        }
        setVerifyingEmail(true);
        const resultado = await confirmarVerificacaoCandidatura(pendingEmail, verificationPin);
        setVerifyingEmail(false);
        if (!resultado) setVerificationError('Não foi possível confirmar o código. Confira o código e tente novamente.');
    };
    const reenviarCodigo = async () => {
        const resultado = await reenviarVerificacaoCandidatura(pendingEmail);
        if (!resultado) return;
        setRemainingResends(resultado.remainingResends);
        setResendSeconds(resultado.resendAfterSeconds);
        setVerificationError('');
    };
    const formatarContagemRegressiva = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    return <main className="content-width auth-layout"><section className="auth-aside"><p className="eyebrow">CANDIDATURA · SUPER TEAM</p><h1>Você só precisa criar sua conta uma vez.</h1><p>Depois de enviar os dados, a equipe analisa sua solicitação. O acesso de membro aguarda a aprovação.</p><ol><li>Preencha os dados necessários.</li><li>Leia o aviso sobre uso e proteção de dados.</li><li>Envie o documento para análise privada.</li></ol><div className="privacy-callout"><span className="material-symbols-outlined" aria-hidden="true">lock</span><p>O laudo é armazenado em uma pasta privada e removido após a decisão administrativa.</p></div></section><section className="auth-panel"><header><p className="eyebrow">NOVA CANDIDATURA</p><h2>Solicitar participação</h2><p>Os campos com * são obrigatórios. A conta será criada após a confirmação do e-mail. Se você confirmou o e-mail no chat de ajuda nos últimos 30 minutos, não precisa confirmar novamente.</p></header><form className="form-stack" onSubmit={aoEnviar}>
        <div className="form-grid">
            <CampoFormulario label="Nome *" name="firstName" required placeholder="Seu nome" />
            <CampoFormulario label="Sobrenome *" name="lastName" required placeholder="Seu sobrenome" />
            <CampoFormulario label="Data de nascimento *" name="birthDate" type="date" min={dataMinimaNascimento} max={dataMaximaNascimento} required onClick={(evento) => evento.currentTarget.showPicker?.()} />
            <label className="field"><span>Gênero *</span><select name="gender" required defaultValue=""><option value="" disabled>Selecione uma opção</option><option value="HOMEM">Homem</option><option value="MULHER">Mulher</option><option value="OUTRO">Outro</option><option value="NAO_INFORMADO">Prefiro não informar</option></select></label>
            <CampoFormulario label="E-mail *" name="email" type="email" required placeholder="voce@email.com" />
            <label className="field"><span>Estado *</span><select name="uf" value={uf} onChange={(evento) => { setUf(evento.target.value); setCity(''); definirErro(''); }} required disabled={loadingStates || estados.length === 0}><option value="">{loadingStates ? 'Carregando estados...' : 'Selecione um estado'}</option>{estados.map((item) => <option key={item.uf} value={item.uf}>{item.name} ({item.uf})</option>)}</select></label>
            <label className="field"><span>Cidade *</span><input name="city" list="application-municipalities" value={city} onChange={(evento) => { setCity(evento.target.value); definirErro(''); }} required disabled={!uf || loadingMunicipalities || municipios.length === 0} autoComplete="off" placeholder={loadingMunicipalities ? 'Carregando cidades...' : uf ? 'Digite para filtrar as cidades' : 'Selecione o estado primeiro'} aria-describedby="municipality-help" /><datalist id="application-municipalities">{municipios.map((nome) => <option key={nome} value={nome} />)}</datalist><small id="municipality-help" className="municipality-help">{locationError || (loadingMunicipalities ? 'Carregando municípios do estado...' : uf ? `${municipios.length} cidades disponíveis. Digite para filtrar.` : 'As cidades serão carregadas após selecionar o estado.')}</small></label>
            <CampoFormulario label="Senha *" name="password" type="password" value={senha} onChange={(evento) => setSenha(evento.target.value)} minLength="8" maxLength="200" pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,200}" title="Use no mínimo 8 caracteres, com letra maiúscula, minúscula, número e caractere especial." required autoComplete="new-password" placeholder="Mínimo de 8 caracteres" aria-describedby="password-requirements">
                <small id="password-requirements" className="password-requirements" aria-live="polite">{[
                [senha.length >= 8, 'Pelo menos 8 caracteres'],
                [/[A-Z]/.test(senha), 'Uma letra maiúscula'],
                [/[a-z]/.test(senha), 'Uma letra minúscula'],
                [/[0-9]/.test(senha), 'Um número'],
                [/[^A-Za-z0-9]/.test(senha), 'Um caractere especial']
            ].map(([valid, label]) => <span className={valid ? 'password-rule valid' : 'password-rule'} key={label}>{valid ? '✓' : '•'} {label}</span>)}</small>
            </CampoFormulario>
            <CampoFormulario label="Confirmar senha *" name="passwordConfirmation" type="password" value={confirmacaoSenha} onChange={(evento) => { setConfirmacaoSenha(evento.target.value); definirErro(''); }} required autoComplete="new-password" aria-describedby={confirmacaoSenha && senha !== confirmacaoSenha ? 'password-mismatch' : undefined}>
                {confirmacaoSenha && senha !== confirmacaoSenha && <small id="password-mismatch" className="password-mismatch" role="status">As senhas ainda não coincidem.</small>}
            </CampoFormulario>
        </div>
        <label className="field"><span>Nível de suporte *</span><select name="supportLevel" required defaultValue=""><option value="" disabled>Selecione uma opção</option><option value="LEVEL_1">Nível 1 de suporte</option><option value="LEVEL_2">Nível 2 de suporte</option><option value="LEVEL_3">Nível 3 de suporte</option><option value="UNDER_INVESTIGATION">Em investigação / diagnóstico</option></select></label>
        <label className="field"><span>Documento comprobatório *</span><span className="file-drop"><span className="material-symbols-outlined" aria-hidden="true">upload_file</span><strong>{fileName || 'Escolher arquivo'}</strong><small>PDF, PNG ou JPG · Máximo 10 MB</small><input type="file" name="clinicalDocument" accept="application/pdf,image/png,image/jpeg" required onChange={(evento) => { setFileName(evento.target.files?.[0]?.name || ''); definirErro(''); }} /></span></label>
        <div className="consent-check">
            <input type="hidden" name="consent" value={consentAccepted ? 'on' : ''} />
            <input
                type="checkbox"
                checked={consentAccepted}
                onChange={() => { setPrivacyRead(false); setPrivacyOpen(true); }}
                aria-label="Ler e aceitar o aviso de privacidade"
            />
            <button className="text-button privacy-open-button" type="button" onClick={() => { setPrivacyRead(false); setPrivacyOpen(true); }}>
                {consentAccepted ? '✓ Aviso de privacidade aceito' : 'Ler o aviso de privacidade *'}
            </button>
        </div>
        {erro && <p className="form-error" role="alert">{erro}</p>}
        <button className="button button-wide" type="submit" disabled={requestingVerification}>{requestingVerification ? 'Enviando código...' : 'Continuar e confirmar e-mail'} <span aria-hidden="true">→</span></button>
    </form>{pendingEmail && !verificationOpen && <button className="text-button" onClick={() => setVerificationOpen(true)}>Continuar verificação de {pendingEmail}</button>}<p className="auth-switch">Já tem uma conta? <Link to="/login">Entrar</Link></p></section>
        {verificationOpen && <div className="modal-backdrop" onMouseDown={(evento) => evento.target === evento.currentTarget && setVerificationOpen(false)}><section className="modal email-verification-modal" role="dialog" aria-modal="true" aria-labelledby="email-verification-title"><header><div><p className="eyebrow">CONFIRMAÇÃO DE E-MAIL</p><h2 id="email-verification-title">Digite seu código</h2></div><button className="icon-button" aria-label="Fechar" onClick={() => setVerificationOpen(false)}>×</button></header><p>Enviamos um código de 6 dígitos para <strong>{pendingEmail}</strong>. Ele expira em {formatarContagemRegressiva(verificationSeconds)}.</p><form className="content-form" onSubmit={confirmarEmail}><label className="field"><span>Código de verificação</span><input value={verificationPin} onChange={(evento) => { setVerificationPin(evento.target.value.replace(/\D/g, '').slice(0, 6)); setVerificationError(''); }} inputMode="numeric" autoComplete="one-time-code" maxLength="6" required /></label>{verificationError && <p className="form-error" role="alert">{verificationError}</p>}<button className="button button-wide" type="submit" disabled={verifyingEmail || verificationSeconds === 0}>{verifyingEmail ? 'Verificando...' : 'Confirmar e-mail'}</button></form><div className="verification-resend"><button className="text-button" type="button" disabled={resendSeconds > 0 || remainingResends === 0 || verificationSeconds === 0} onClick={reenviarCodigo}>Reenviar código {resendSeconds > 0 ? `em ${resendSeconds}s` : ''}</button><small>{remainingResends} reenvios restantes · intervalo de 30 segundos</small></div></section></div>}
        {privacyOpen && <div className="modal-backdrop" onMouseDown={(evento) => evento.target === evento.currentTarget && setPrivacyOpen(false)}><section className="modal privacy-modal" role="dialog" aria-modal="true" aria-labelledby="privacy-title"><header><div><p className="eyebrow">PROTEÇÃO DE DADOS</p><h2 id="privacy-title">Aviso de privacidade</h2></div><button className="icon-button" aria-label="Fechar aviso" onClick={() => setPrivacyOpen(false)}>×</button></header><div ref={privacyContentRef} className="privacy-modal-copy" onScroll={(evento) => { const elemento = evento.currentTarget; if (elemento.scrollTop + elemento.clientHeight >= elemento.scrollHeight - 8) setPrivacyRead(true); }}><p>Para analisar sua candidatura à comunidade Super TEAM, precisamos tratar os dados informados neste formulário, incluindo seus dados de contato, data de nascimento, gênero, localização, nível de suporte e documento comprobatório.</p><p>Essas informações serão acessadas somente por pessoas autorizadas da equipe e usadas para avaliar sua solicitação, entrar em contato e administrar sua participação. O documento comprobatório fica em armazenamento privado e é removido após a decisão sobre a candidatura.</p><p>Seus dados não serão publicados no blog ou compartilhados com outros membros. Você pode solicitar informações sobre seus dados ou pedir sua exclusão entrando em contato com a equipe.</p><p>Ao escolher “Sim, autorizo”, você confirma que leu este aviso e autoriza o uso dos dados para a análise da candidatura. A autorização é necessária para enviar o formulário; se escolher “Não”, a candidatura não será enviada.</p></div><small>{privacyRead ? 'Você chegou ao final do aviso.' : 'Role até o final do aviso para habilitar sua resposta.'}</small><div className="managed-actions"><button className="button button-outline" type="button" disabled={!privacyRead} onClick={() => { setConsentAccepted(false); setPrivacyOpen(false); definirErro('O consentimento é necessário para enviar a candidatura.'); }}>Não, não autorizo</button><button className="button" type="button" disabled={!privacyRead} onClick={() => { setConsentAccepted(true); setPrivacyOpen(false); definirErro(''); }}>Sim, autorizo</button></div></section></div>}
    </main>;
}

export function PaginaVerificacaoCandidatura() {
    const { confirmarVerificacaoCandidatura, reenviarVerificacaoCandidatura } = usarControladorSite();
    const [email, setEmail] = useState('');
    const [codigo, setCodigo] = useState('');
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [enviando, setEnviando] = useState(false);

    const confirmarCodigo = async (evento) => {
        evento.preventDefault();
        setErro('');
        setEnviando(true);
        const resultado = await confirmarVerificacaoCandidatura(email, codigo);
        setEnviando(false);
        if (!resultado) setErro('Não foi possível confirmar o código. Confira o e-mail e o código informado.');
    };

    const reenviarCodigo = async () => {
        setErro('');
        setMensagem('');
        const resultado = await reenviarVerificacaoCandidatura(email);
        if (resultado) setMensagem('Um novo código foi enviado para o seu e-mail.');
        else setErro('Não foi possível reenviar o código. Confira o e-mail informado.');
    };

    return <main className="content-width auth-layout login-layout">
        <section className="auth-aside login-aside">
            <p className="eyebrow">CONFIRMAÇÃO DE E-MAIL</p>
            <h1>Continue sua candidatura.</h1>
            <p>Informe o e-mail usado no cadastro e o código de 6 dígitos recebido.</p>
        </section>
        <section className="auth-panel">
            <header><p className="eyebrow">VERIFICAR E-MAIL</p><h2>Digite o código recebido</h2></header>
            <form className="form-stack" onSubmit={confirmarCodigo}>
                <CampoFormulario label="E-mail" name="email" type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required autoComplete="email" placeholder="voce@email.com" />
                <CampoFormulario label="Código de 6 dígitos" name="code" type="text" value={codigo} onChange={(evento) => setCodigo(evento.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength="6" required />
                {erro && <p className="form-error" role="alert">{erro}</p>}
                {mensagem && <p className="form-success" role="status">{mensagem}</p>}
                <button className="button button-wide" type="submit" disabled={enviando}>{enviando ? 'Verificando...' : 'Confirmar e-mail'} <span aria-hidden="true">→</span></button>
            </form>
            <button className="text-button" type="button" onClick={reenviarCodigo}>Enviar novo código</button>
            <p className="auth-switch"><Link to="/cadastro">Voltar ao cadastro</Link></p>
        </section>
    </main>;
}

function CampoFormulario({ label: rotulo, children, ...props }) {
    const [senhaVisivel, definirSenhaVisivel] = useState(false);
    const eSenha = props.type === 'password';
    const inputId = props.id || props.name;
    return <div className="field"><label htmlFor={inputId}>{rotulo}</label>{eSenha
        ? <span className="password-input-wrap"><input {...props} id={inputId} type={senhaVisivel ? 'text' : 'password'} /><button className="password-visibility-button" type="button" aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={senhaVisivel} aria-controls={inputId} onClick={() => definirSenhaVisivel((visivel) => !visivel)}><span className="material-symbols-outlined" aria-hidden="true">{senhaVisivel ? 'visibility_off' : 'visibility'}</span></button></span>
        : <input {...props} id={inputId} />}{children}</div>;
}

export function ConfirmacaoCandidatura() {
    const { applicationId: idCandidatura } = useParams();
    const [candidatura, setApplication] = useState(null);
    const [erro, definirErro] = useState('');
    useEffect(() => {
        let mounted = true;
        solicitarApi(`/api/applications/${encodeURIComponent(idCandidatura || '')}`)
            .then((resultado) => { if (mounted) setApplication(resultado); })
            .catch((requestError) => { if (mounted) definirErro(requestError.message); });
        return () => { mounted = false; };
    }, [idCandidatura]);
    if (erro) return <main className="content-width confirmation-page"><span className="confirmation-icon material-symbols-outlined" aria-hidden="true">info</span><p className="eyebrow">CONFIRMAÇÃO INDISPONÍVEL</p><h1>Não encontramos esta candidatura.</h1><p>{erro}</p><div className="confirmation-actions"><Link className="button" to="/cadastro">Voltar ao cadastro</Link><Link className="underlined-link" to="/">Voltar ao início</Link></div></main>;
    if (!candidatura) return <main className="content-width confirmation-page"><p>Consultando sua candidatura…</p></main>;
    const situacao = candidatura.status === 'APPROVED' ? 'aprovada' : candidatura.status === 'REJECTED' ? 'recusada' : 'recebida para análise';
    return <main className="content-width confirmation-page"><span className="confirmation-icon material-symbols-outlined" aria-hidden="true">task_alt</span><p className="eyebrow">CANDIDATURA REGISTRADA</p><h1>Seu próximo passo é aguardar a análise.</h1><p>Protocolo: <strong>{candidatura.protocol}</strong> · Situação: {situacao}.</p><div className="confirmation-actions"><Link className="button" to="/login">Fazer login</Link><Link className="underlined-link" to="/">Voltar ao início</Link></div></main>;
}

export function PaginaLogin() {
    const { entrar } = usarControladorSite();
    const location = useLocation();
    const [erro, definirErro] = useState('');
    const aoEnviar = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const autenticado = await entrar(dados.get('email'), dados.get('password'), location.state?.from);
        definirErro(autenticado ? '' : 'Confira suas credenciais ou a situação da candidatura.');
    };
    return <main className="content-width auth-layout login-layout"><section className="auth-aside login-aside"><p className="eyebrow">ÁREA DA COMUNIDADE</p><h1>Que bom ter você por aqui.</h1><p>Entre para acessar conversas, conteúdos e encontros do Super TEAM.</p><div className="privacy-callout"><span className="material-symbols-outlined" aria-hidden="true">verified_user</span><p>Somente contas aprovadas têm acesso à área de membros.</p></div></section><section className="auth-panel"><header><p className="eyebrow">ACESSO</p><h2>Entrar na comunidade</h2><p>Use o e-mail e a senha da candidatura aprovada.</p></header><form className="form-stack" onSubmit={aoEnviar}><CampoFormulario label="E-mail" name="email" type="email" required autoComplete="username" placeholder="voce@email.com" /><CampoFormulario label="Senha" name="password" type="password" required autoComplete="current-password" placeholder="Sua senha" /><Link className="forgot-link login-forgot-link" to="/esqueci-senha">Esqueci a senha</Link>{erro && <p className="form-error" role="alert">{erro}</p>}<button className="button button-wide" type="submit">Entrar <span aria-hidden="true">→</span></button><a className="forgot-link" href="/ajuda" target="_blank" rel="noreferrer">Precisa de ajuda? Fale com a equipe</a></form><p className="auth-switch">Sua sessão permanece ativa por até 8 horas neste dispositivo. Para sair de forma segura, use “Encerrar sessão”.</p><p className="auth-switch">Ainda não faz parte? <Link to="/cadastro">Criar candidatura</Link></p></section></main>;
}

export function PaginaAjuda() {
    const [enviado, setEnviado] = useState(() => Boolean(sessionStorage.getItem('super-team.support.access-token')));
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [email, setEmail] = useState(() => sessionStorage.getItem('super-team.support.email') || '');
    const [codigo, setCodigo] = useState('');
    const [ticketId, setTicketId] = useState(() => {
        const id = Number(sessionStorage.getItem('super-team.support.ticket-id'));
        return Number.isSafeInteger(id) && id > 0 ? id : null;
    });
    const [accessToken, setAccessToken] = useState(() => sessionStorage.getItem('super-team.support.access-token') || '');
    const [mensagem, setMensagem] = useState('');
    const [mensagensAjuda, setMensagensAjuda] = useState([]);
    const [erroAtualizacao, setErroAtualizacao] = useState('');
    const [statusConversa, setStatusConversa] = useState('ABERTA');
    const mensagensRef = useRef(null);
    const ticketAnteriorRef = useRef(null);
    const pertoDoFimRef = useRef(true);
    const [etapa, setEtapa] = useState(() => sessionStorage.getItem('super-team.support.access-token')
        ? 'chat' : sessionStorage.getItem('super-team.support.ticket-id') ? 'verify' : 'form');

    useEffect(() => {
        if (!ticketId || !accessToken) return undefined;
        let mounted = true;
        let updating = false;
        const carregarMensagens = async () => {
            if (updating || document.visibilityState === 'hidden') return;
            updating = true;
            try {
                const resultado = await solicitarApi(`/api/support/requests/${ticketId}`, {
                    headers: { 'X-Support-Email': email, 'X-Support-Token': accessToken }
                });
                if (mounted) {
                    setMensagensAjuda(resultado.messages || []);
                    setStatusConversa(resultado.status || 'ABERTA');
                    setErroAtualizacao('');
                }
            } catch (requestError) {
                if (mounted) setErroAtualizacao(requestError.message);
            } finally {
                updating = false;
            }
        };
        carregarMensagens();
        const temporizador = window.setInterval(carregarMensagens, 5000);
        document.addEventListener('visibilitychange', carregarMensagens);
        return () => {
            mounted = false;
            window.clearInterval(temporizador);
            document.removeEventListener('visibilitychange', carregarMensagens);
        };
    }, [ticketId, accessToken, email]);

    useEffect(() => {
        const lista = mensagensRef.current;
        if (!lista || !enviado) return;
        if (ticketAnteriorRef.current !== ticketId || pertoDoFimRef.current) {
            lista.scrollTop = lista.scrollHeight;
        }
        ticketAnteriorRef.current = ticketId;
    }, [ticketId, enviado, mensagensAjuda.length]);

    const solicitarCodigo = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        setCarregando(true);
        setErro('');
        try {
            const resultado = await solicitarApi('/api/support/verification/request', {
                method: 'POST',
                body: { name: dados.get('name'), email: dados.get('email'), subject: dados.get('subject'), message: dados.get('message') }
            });
            setTicketId(resultado.id);
            setEmail(String(dados.get('email')));
            sessionStorage.setItem('super-team.support.ticket-id', String(resultado.id));
            sessionStorage.setItem('super-team.support.email', String(dados.get('email')));
            sessionStorage.removeItem('super-team.support.access-token');
            setAccessToken('');
            setEnviado(false);
            setEtapa('verify');
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const confirmarEmail = async (evento) => {
        evento.preventDefault();
        setCarregando(true);
        setErro('');
        try {
            const resultado = await solicitarApi('/api/support/verification/confirm', { method: 'POST', body: { id: ticketId, email, code: codigo } });
            setAccessToken(resultado.accessToken);
            sessionStorage.setItem('super-team.support.access-token', resultado.accessToken);
            setEtapa('chat');
            setEnviado(true);
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const responderTicket = async (evento) => {
        evento.preventDefault();
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi(`/api/support/requests/${ticketId}/messages`, { method: 'POST', body: { email, accessToken, message: mensagem } });
            setMensagem('');
            const resultado = await solicitarApi(`/api/support/requests/${ticketId}`, {
                headers: { 'X-Support-Email': email, 'X-Support-Token': accessToken }
            });
            setMensagensAjuda(resultado.messages || []);
            setStatusConversa(resultado.status || 'ABERTA');
            setEnviado(true);
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    return <main className="content-width page-stack support-page"><section className="auth-panel"><header><p className="eyebrow">SUPORTE · SUPER TEAM</p><h1>{enviado ? 'Chat de ajuda' : etapa === 'verify' ? 'Confirme seu e-mail' : 'Fale com a equipe'}</h1><p>{enviado ? `Conversa confirmada para ${email}. A equipe também receberá as mensagens no e-mail de suporte.` : etapa === 'verify' ? `Enviamos um código de confirmação para ${email}.` : 'Informe um e-mail válido para confirmar sua identidade e conversar com a equipe.'}</p></header>{enviado ? <>{erroAtualizacao && <p className="form-error" role="alert">Falha ao atualizar o chat: {erroAtualizacao}</p>}<div className="support-message-list support-user-thread" ref={mensagensRef} onScroll={(evento) => {
        const lista = evento.currentTarget;
        pertoDoFimRef.current = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 120;
    }} aria-live="polite">{mensagensAjuda.map((item) => <article className={`support-message ${item.sender === 'ADMIN' ? 'admin' : item.sender === 'SISTEMA' ? 'system' : ''}`} key={item.id}><strong>{item.sender === 'ADMIN' ? 'Equipe Super TEAM' : item.sender === 'SISTEMA' ? 'Aviso do sistema' : 'Você'}</strong><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString('pt-BR')}</small></article>)}</div>{statusConversa === 'FINALIZADA' ? <p className="empty-panel">Esta conversa foi finalizada pela equipe. Para pedir ajuda novamente, abra um novo atendimento.</p> : <form className="form-stack" onSubmit={responderTicket}><label className="field"><span>Continuar a conversa</span><textarea value={mensagem} onChange={(evento) => setMensagem(evento.target.value)} rows="4" maxLength="3000" required placeholder="Escreva sua mensagem" /></label>{erro && <p className="form-error" role="alert">{erro}</p>}<button className="button" type="submit" disabled={carregando}>Enviar mensagem</button></form>}</> : etapa === 'verify' ? <form className="form-stack" onSubmit={confirmarEmail}><label className="field"><span>Código de 6 dígitos</span><input value={codigo} onChange={(evento) => setCodigo(evento.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" required /></label>{erro && <p className="form-error" role="alert">{erro}</p>}<button className="button" type="submit" disabled={carregando}>{carregando ? 'Confirmando...' : 'Confirmar e enviar'}</button></form> : <form className="form-stack" onSubmit={solicitarCodigo}><CampoFormulario label="Seu nome *" name="name" required maxLength="150" /><CampoFormulario label="E-mail válido *" name="email" type="email" required maxLength="180" /><CampoFormulario label="Assunto *" name="subject" required maxLength="160" /><label className="field"><span>Como podemos ajudar? *</span><textarea name="message" rows="5" maxLength="3000" required /></label>{erro && <p className="form-error" role="alert">{erro}</p>}<button className="button" type="submit" disabled={carregando}>{carregando ? 'Enviando código...' : 'Enviar código de confirmação'}</button></form>}</section></main>;
}

export function PaginaRedefinirSenha() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const token = new URLSearchParams(window.location.search).get('token');

    const solicitarRedefinicao = async (evento) => {
        evento.preventDefault();
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi('/api/auth/password-reset/request', { method: 'POST', body: { email } });
            setMensagem('Se o e-mail estiver associado a uma conta aprovada, enviaremos um link para redefinir a senha.');
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const salvarSenha = async (evento) => {
        evento.preventDefault();
        if (senha !== confirmacao) { setErro('As senhas não coincidem.'); return; }
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi('/api/auth/password-reset/confirm', { method: 'POST', body: { token, password: senha } });
            setMensagem('Senha alterada. Você já pode entrar com a nova senha.');
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    return <main className="content-width page-stack password-reset-page"><section className="auth-panel"><header><p className="eyebrow">ACESSO SEGURO</p><h1>{token ? 'Criar nova senha' : 'Esqueci minha senha'}</h1><p>{token ? 'Use no mínimo 8 caracteres, com letra maiúscula, minúscula, número e caractere especial.' : 'Informe o e-mail da sua conta aprovada para receber um link seguro.'}</p></header>{mensagem && <p className="success-message" role="status">{mensagem}</p>}{token ? <form className="form-stack" onSubmit={salvarSenha}><CampoFormulario label="Nova senha" name="password" type="password" value={senha} onChange={(evento) => setSenha(evento.target.value)} minLength="8" maxLength="200" pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,200}" required autoComplete="new-password" /><CampoFormulario label="Confirmar nova senha" name="passwordConfirmation" type="password" value={confirmacao} onChange={(evento) => setConfirmacao(evento.target.value)} required autoComplete="new-password" />{erro && <p className="form-error" role="alert">{erro}</p>}<button className="button" type="submit" disabled={carregando || Boolean(mensagem)}>{carregando ? 'Salvando...' : 'Alterar senha'}</button></form> : <form className="form-stack" onSubmit={solicitarRedefinicao}><CampoFormulario label="E-mail da conta" name="email" type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required autoComplete="email" />{erro && <p className="form-error" role="alert">{erro}</p>}<button className="button" type="submit" disabled={carregando}>{carregando ? 'Enviando...' : 'Enviar link de redefinição'}</button></form>}</section></main>;
}