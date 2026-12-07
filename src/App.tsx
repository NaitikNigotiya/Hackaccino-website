import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Baristas = lazy(() => import('./pages/Baristas'));
const Sponsors = lazy(() => import('./pages/Sponsors'));

function RouteFallback() {
  return <div className="min-h-screen w-full bg-[#080808]" aria-hidden="true" />;
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/baristas" element={<Baristas />} />
          <Route path="/sponsors" element={<Sponsors />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
