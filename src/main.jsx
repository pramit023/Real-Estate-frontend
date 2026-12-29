import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider as BalancerProvider } from 'react-wrap-balancer'

import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <BalancerProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BalancerProvider>
  </BrowserRouter>,
)
