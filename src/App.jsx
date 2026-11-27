import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Top, Foot } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import Flow from './pages/Flow.jsx';
import Result from './pages/Result.jsx';
import { Traps, Shelf, Method, Mine, AiPage } from './pages/Pages.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <Top />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/s/:sid" element={<Flow />} />
        <Route path="/r/:id" element={<Result />} />
        <Route path="/traps" element={<Traps />} />
        <Route path="/shelf" element={<Shelf />} />
        <Route path="/method" element={<Method />} />
        <Route path="/mine" element={<Mine />} />
        <Route path="/ai" element={<AiPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Foot />
    </>
  );
}
