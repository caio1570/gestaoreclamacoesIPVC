import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'


import Login from './pages/Login'
import Home from './pages/Home'

import NovaOcorrencia
  from './pages/NovaOcorrencia'

import MinhasOcorrencias
  from './pages/MinhasOcorrencias'

import OcorrenciaDetalhe
  from './pages/OcorrenciaDetalhe'

import AcompanharOcorrencia
  from './pages/AcompanharOcorrencia'

import AdminDashboard
  from './pages/AdminDashboard'

import AdminOcorrencias
  from './pages/AdminOcorrencias'

import AdminUtilizadores
  from './pages/AdminUtilizadores'

import AdminUtilizador
  from './pages/AdminUtilizador'


import ProtectedRoute
  from './components/ProtectedRoute'

import {
  ROLES_ADMINISTRACAO as rolesAdministracao
} from './utils/storage'


function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />


        <Route
          path="/login"
          element={<Login />}
        />


        <Route
          path="/home"
          element={
            <ProtectedRoute>

              <Home />

            </ProtectedRoute>
          }
        />


        <Route
          path="/ocorrencias/nova"
          element={
            <ProtectedRoute>

              <NovaOcorrencia />

            </ProtectedRoute>
          }
        />


        <Route
          path="/ocorrencias"
          element={
            <ProtectedRoute>

              <MinhasOcorrencias />

            </ProtectedRoute>
          }
        />


        <Route
          path="/acompanhar"
          element={
            <ProtectedRoute>

              <AcompanharOcorrencia />

            </ProtectedRoute>
          }
        />


        <Route
          path="/acompanhar/:codigo"
          element={
            <ProtectedRoute>

              <OcorrenciaDetalhe />

            </ProtectedRoute>
          }
        />


        <Route
          path="/ocorrencias/:tipo/:id"
          element={
            <ProtectedRoute>

              <OcorrenciaDetalhe />

            </ProtectedRoute>
          }
        />


        <Route
          path="/admin"
          element={
            <ProtectedRoute
              allowedRoles={
                rolesAdministracao
              }
            >

              <AdminDashboard />

            </ProtectedRoute>
          }
        />


        <Route
          path="/admin/ocorrencias"
          element={
            <ProtectedRoute
              allowedRoles={
                rolesAdministracao
              }
            >

              <AdminOcorrencias />

            </ProtectedRoute>
          }
        />


        <Route
          path="/admin/utilizadores"
          element={
            <ProtectedRoute
              allowedRoles={
                rolesAdministracao
              }
            >

              <AdminUtilizadores />

            </ProtectedRoute>
          }
        />


        <Route
          path="/admin/utilizadores/:id"
          element={
            <ProtectedRoute
              allowedRoles={
                rolesAdministracao
              }
            >

              <AdminUtilizador />

            </ProtectedRoute>
          }
        />


        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App