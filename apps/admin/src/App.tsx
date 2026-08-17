import { Routes, Route } from 'react-router'
import { AdminLayout } from './components/AdminLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Login } from './pages/Login'
import { VeiculosLista } from './pages/VeiculosLista'
import { VeiculoForm } from './pages/VeiculoForm'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<VeiculosLista />} />
          <Route path="/veiculos/novo" element={<VeiculoForm />} />
          <Route path="/veiculos/:id" element={<VeiculoForm />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
