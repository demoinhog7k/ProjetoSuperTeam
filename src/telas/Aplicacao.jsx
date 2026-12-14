import { Route, Routes } from 'react-router-dom';
import { EstruturaSite, AvisoFlutuante } from './componentes/EstruturaSite.jsx';
import { rotasPublicas } from './rotas/rotasPublicas.jsx';
import { rotasMembros } from './rotas/rotasMembros.jsx';
import { rotasAdministrativas } from './rotas/rotasAdministrativas.jsx';

export default function Aplicacao() {
    return <EstruturaSite>
        <Routes>
            {rotasPublicas}
            {rotasMembros}
            {rotasAdministrativas}
            <Route path="*" element={<PaginaNaoEncontrada />} />
        </Routes>
        <AvisoFlutuante />
    </EstruturaSite>;
}

function PaginaNaoEncontrada() {
    return <main className="content-width empty-state"><p className="eyebrow">404 · PÁGINA NÃO ENCONTRADA</p><h1>Este caminho não existe.</h1><a className="button" href="/">Voltar ao início</a></main>;
}