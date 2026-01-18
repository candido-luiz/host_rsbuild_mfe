import React, { Suspense, lazy } from 'react';
import { 
  createBrowserRouter, 
  RouterProvider, 
  Outlet, 
  useNavigate
} from 'react-router';

// Importação dinâmica do Micro-Frontend
// O path 'auth/App' deve ser exposto no rsbuild.config.ts do Remote
const AuthRemoteApp = lazy(() => import('./remote-apps/AuthRemoteApp'));

// Layout Principal do Host
const MainLayout = () => {
  const navigate = useNavigate()
  const loginAction = () => {
    navigate('/auth')
  }
  return (
  <div className="host-container">
    <nav>
      <button onClick={loginAction}>Login</button>
    </nav>
    <main>
      <Outlet /> {/* Onde as rotas serão renderizadas */}
    </main>
  </div>
)
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <h1>Dashboard Host</h1>,
      },
      {
        // Captura "/auth" e qualquer sub-rota como "/auth/login"
        path: "auth/*",
        element: (
          <Suspense fallback={<div>Carregando Auth...</div>}>
            <AuthRemoteApp />
          </Suspense>
        ),
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}