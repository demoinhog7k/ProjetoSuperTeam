import { Route } from 'react-router-dom';
import { PaginaSobre, PaginaCandidatura, ConfirmacaoCandidatura, PaginaInicial, PaginaLogin } from '../paginas/PaginasPublicas.jsx';
import { PaginaArtigo, PaginaBlog } from '../paginas/PaginasMembro.jsx';

export const rotasPublicas = [
    <Route key="inicio-publico" path="/" element={<PaginaInicial />} />,
    <Route key="sobre-publico" path="/sobre" element={<PaginaSobre />} />,
    <Route key="cadastro" path="/cadastro" element={<PaginaCandidatura />} />,
    <Route key="confirmacao-cadastro-id" path="/cadastro/confirmacao/:applicationId" element={<ConfirmacaoCandidatura />} />,
    <Route key="confirmacao-cadastro" path="/cadastro/confirmacao" element={<ConfirmacaoCandidatura />} />,
    <Route key="login" path="/login" element={<PaginaLogin />} />,
    <Route key="blog" path="/blog" element={<PaginaBlog />} />,
    <Route key="artigo" path="/artigo/:slug" element={<PaginaArtigo />} />
];
