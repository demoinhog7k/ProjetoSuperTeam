import { Route } from 'react-router-dom';
import { RotaProtegida } from '../componentes/RotaProtegida.jsx';
import {
    PaginaComunidade,
    PaginaDiscussao,
    PaginaEventos,
    PaginaForum,
    InicioMembro,
    PaginaPerfilMembro,
    PaginaMensagens,
    PaginaEdicaoPerfil,
    PaginaPerfil,
    PaginaSobreMembro
} from '../paginas/PaginasMembro.jsx';

const rotaMembro = (chave, caminho, pagina) => (
    <Route
        key={chave}
        path={caminho}
        element={<RotaProtegida roles={['MEMBER']}>{pagina}</RotaProtegida>}
    />
);

const rotaMembroOuAdministrador = (chave, caminho, pagina) => (
    <Route
        key={chave}
        path={caminho}
        element={<RotaProtegida roles={['MEMBER', 'ADMIN']}>{pagina}</RotaProtegida>}
    />
);

export const rotasMembros = [
    rotaMembro('inicio-membro', '/membro', <InicioMembro />),
    rotaMembro('sobre-membro', '/membro/sobre', <PaginaSobreMembro />),
    rotaMembroOuAdministrador('comunidade', '/comunidade', <PaginaComunidade />),
    rotaMembro('forum', '/forum', <PaginaForum />),
    rotaMembroOuAdministrador('discussao', '/discussao/:discussionId', <PaginaDiscussao />),
    rotaMembro('mensagens', '/mensagens', <PaginaMensagens />),
    rotaMembroOuAdministrador('eventos', '/eventos', <PaginaEventos />),
    rotaMembro('perfil', '/perfil', <PaginaPerfil />),
    rotaMembro('edicao-perfil', '/perfil/editar', <PaginaEdicaoPerfil />),
    rotaMembro('perfil-membro', '/membros/:memberId', <PaginaPerfilMembro />)
];
