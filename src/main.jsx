import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import Navbar from './components/navbar.jsx'
import Footer from './components/footer.jsx'

// Pages
const Index = lazy(() => import('./pages/index.jsx'));
const Search = lazy(() => import('./pages/search.jsx'));
// import Monitor from './pages/monitor.jsx'
const Error = lazy(() => import('./pages/error.jsx'));
const BeatmapSet = lazy(() => import('./pages/beatmapset.jsx'));
const Archives = lazy(() => import('./pages/archives.jsx'));
const MonthlyArchives = lazy(() => import('./pages/monthlyArchives.jsx'));
const YearlyArchives = lazy(() => import('./pages/yearlyArchives.jsx'));

// Bootstrap
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// SCSS
import './scss/theme.scss'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <Navbar />
            <Suspense>
                <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/search" element={<Search />} />
                    {/* <Route path="/monitor" element={<Monitor />} /> */}
                    <Route path="/beatmapset/:id" element={<BeatmapSet />} />
                    <Route path="/archives" element={<Archives />} />
                    <Route path="/archives/monthly" element={<MonthlyArchives />} />
                    <Route path="/archives/yearly" element={<YearlyArchives />} />
                    <Route path="*" element={<Error />} />
                </Routes>
            </Suspense>
            <Footer />
        </BrowserRouter>
    </StrictMode>,
)
