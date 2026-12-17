import { Navigate } from 'react-router-dom'

import {
  clearCurrentUser,
  getCurrentUser,
  getToken
} from '../utils/storage'

const ProtectedRoute = ({
  children,
  allowedRoles
}) => {
  const token = getToken()
  const utilizador = getCurrentUser()

  if (!token || !utilizador) {
    clearCurrentUser()

    return <Navigate to="/login" replace />
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(utilizador.tipo)
  ) {
    return <Navigate to="/home" replace />
  }

  return children
}

export default ProtectedRoute
