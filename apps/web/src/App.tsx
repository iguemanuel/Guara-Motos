import { Routes, Route } from 'react-router'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Catalogo } from './pages/Catalogo'
import { VeiculoDetalhe } from './pages/VeiculoDetalhe'
import { Contato } from './pages/Contato'
import { NotFound } from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/estoque" element={<Catalogo />} />
        <Route path="/veiculos/:slug" element={<VeiculoDetalhe />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
