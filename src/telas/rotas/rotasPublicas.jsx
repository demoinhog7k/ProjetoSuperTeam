import { Route } from 'react-router-dom';
import { PaginaSobre, PaginaCandidatura, PaginaVerificacaoCandidatura, ConfirmacaoCandidatura, PaginaInicial, PaginaLogin, PaginaAjuda, PaginaRedefinirSenha } from '../paginas/PaginasPublicas.jsx';
import { PaginaArtigo, PaginaBlog } from '../paginas/PaginasMembro.jsx';
import { RotaProtegida } from '../componentes/RotaProtegida.jsx';

export const rotasPublicas = [
    <Route key="inicio-publico" path="/" element={<PaginaInicial />} />,
    <Route key="sobre-publico" path="/sobre" element={<PaginaSobre />} />,
    <Route key="cadastro" path="/cadastro" element={<PaginaCandidatura />} />,
    <Route key="verificacao-cadastro" path="/cadastro/verificar" element={<PaginaVerificacaoCandidatura />} />,
    <Route key="confirmacao-cadastro-id" path="/cadastro/confirmacao/:applicationId" element={<ConfirmacaoCandidatura />} />,
    <Route key="confirmacao-cadastro" path="/cadastro/confirmacao" element={<ConfirmacaoCandidatura />} />,
    <Route key="login" path="/login" element={<PaginaLogin />} />,
    <Route key="ajuda" path="/ajuda" element={<PaginaAjuda />} />,
    <Route key="esqueci-senha" path="/esqueci-senha" element={<PaginaRedefinirSenha />} />,
    <Route key="redefinir-senha" path="/redefinir-senha" element={<PaginaRedefinirSenha />} />,
    <Route key="blog" path="/blog" element={<RotaProtegida roles={['MEMBER', 'ADMIN']}><PaginaBlog /></RotaProtegida>} />,
    <Route key="artigo" path="/artigo/:slug" element={<RotaProtegida roles={['MEMBER', 'ADMIN']}><PaginaArtigo /></RotaProtegida>} />
];
