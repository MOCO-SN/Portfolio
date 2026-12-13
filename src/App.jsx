import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import HomePage from './pages/HomePage';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const LovePage = lazy(() => import('./pages/LovePage'));
const UserHomepage = lazy(() => import('./pages/UserHomepage'));
const ErrorPage = lazy(() => import('./pages/ErrorPage'));

function RedirectWithQuery({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: to, search, hash }} replace />;
}
import SessionMonitor from "./components/SessionMonitor";

export default function App() {
  return (
    <BrowserRouter>
   <SessionMonitor />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/love" element={<LovePage />} />
          <Route path="/homepage" element={<UserHomepage />} />
          <Route path="/error" element={<ErrorPage />} />

          {/* Redirect legacy .html paths to clean React routes */}
          <Route path="/index.html" element={<RedirectWithQuery to="/" />} />
          <Route path="/LoginSystem" element={<RedirectWithQuery to="/login" />} />
          <Route path="/LoginSystem/index.html" element={<RedirectWithQuery to="/login" />} />
          <Route path="/LoginSystem/love.html" element={<RedirectWithQuery to="/love" />} />
          <Route path="/LoginSystem/homepage.html" element={<RedirectWithQuery to="/homepage" />} />
          <Route path="/error_pages/error.html" element={<RedirectWithQuery to="/error" />} />

          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
