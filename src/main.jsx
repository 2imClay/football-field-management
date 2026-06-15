import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css'
import Dashboard from './pages/Dashboard.jsx';
import FieldManagement from './pages/FieldManagement.jsx';
import { AppProvider } from './context/AppContext.jsx';
import PaymentManagement from './pages/PaymentManagement.jsx';
import RevenueReport from './pages/RevenueReport.jsx';
import CustomerManagement from './pages/CustomerManagement.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AccountManagement from './pages/AccountManagement.jsx';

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
  {
    path: "/revenue",
    element: <RevenueReport />,
  },
  {
    path: "/customers",
    element: <CustomerManagement />,
  },
  {
    path: "/account-management",
    element: <AccountManagement />,
  },
  {
    path: "/account",
    element: <AccountManagement />,
  },
  {
    path: "/login",
    element: <AuthPage />,
  },
  {
    path: "/dang-nhap",
    element: <AuthPage />,
  },
  {
    path: "/register",
    element: <AuthPage />,
  },
  {
    path: "/dang-ky",
    element: <AuthPage />,
  },
  {
    path: "/forgot-password",
    element: <AuthPage />,
  },
  {
    path: "/quen-mat-khau",
    element: <AuthPage />,
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </StrictMode>
);
