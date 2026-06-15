import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css'
import Dashboard from './pages/Dashboard.jsx';
import FieldManagement from './pages/FieldManagement.jsx';
import { AppProvider } from './context/AppContext.jsx';
import PaymentManagement from './pages/PaymentManagement.jsx';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Dashboard />,
  },
  {
    path: "/field-management",
    element: <FieldManagement />,
  },
  {
    path: "/payment-management",
    element: <PaymentManagement />,
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </StrictMode>
);
