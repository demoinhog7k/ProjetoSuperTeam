import { Route } from 'react-router-dom';
import { RotaProtegida } from '../componentes/RotaProtegida.jsx';
import { PainelAdministrativo } from '../paginas/PaginasAdministrativas.jsx';
import { PaginaEditorial } from '../paginas/PaginaEditorial.jsx';

export const rotasAdministrativas = [
    <Route
        key="painel-administrativo"
        path="/admin"
        element={<RotaProtegida roles={['ADMIN']}><PainelAdministrativo /></RotaProtegida>}
    />,
    <Route
        key="editorial-administrativo"
        path="/admin/blog"
        element={<RotaProtegida roles={['ADMIN']}><PaginaEditorial /></RotaProtegida>}
    />
];
