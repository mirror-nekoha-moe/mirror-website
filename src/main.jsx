import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import Navbar from './components/navbar.jsx'
import Footer from './components/footer.jsx'
import PreviewProvider from './components/PreviewProvider.jsx'
import QueueProvider from './components/QueueProvider.jsx'
import UserProvider from './components/UserProvider.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

// Pages
import Index from './pages/index.jsx'
import Search from './pages/search.jsx'
import Monitor from './pages/monitor.jsx'
import Error from './pages/error.jsx'
import BeatmapSet from './pages/beatmapset.jsx';
import Archives from './pages/archives.jsx';
import MonthlyArchives from './pages/monthlyArchives.jsx';
import YearlyArchives from './pages/yearlyArchives.jsx';
import Collections from './pages/collections.jsx';
import Info from './pages/info.jsx';
import Account from './pages/account.jsx';
import Admin from './pages/admin.jsx';

// Bootstrap
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './components/tooltips.js';

// SCSS
import './scss/theme.scss'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <ScrollToTop />
            <UserProvider>
            <PreviewProvider>
            <QueueProvider>
                <Navbar />
                <div className="flex-grow-1">
                    <Routes>
                        <Route path="/" element={<Index />} />
                        <Route path="/beatmapsets" element={<Search />} />
                        <Route path="/monitor" element={<Monitor />} />
                        <Route path="/beatmapsets/:id" element={<BeatmapSet />} />
                        <Route path="/collections" element={<Collections />} />
                        <Route path="/archives" element={<Archives />} />
                        <Route path="/archives/monthly" element={<MonthlyArchives />} />
                        <Route path="/archives/yearly" element={<YearlyArchives />} />
                        <Route path="/info" element={<Info />} />
                        <Route path="/account" element={<Account />} />
                        <Route path="/admin" element={<Admin />} />
                        <Route path="*" element={<Error />} />
                    </Routes>
                </div>
                <Footer />
            </QueueProvider>
            </PreviewProvider>
            </UserProvider>
        </BrowserRouter>
    </StrictMode>,
)
