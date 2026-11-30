import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ProvedorSite } from './controladores/ControladorSite.jsx';
import Aplicacao from './telas/Aplicacao.jsx';
import './telas/estilos.css';

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <ProvedorSite>
                <Aplicacao />
            </ProvedorSite>
        </BrowserRouter>
    </React.StrictMode>
);