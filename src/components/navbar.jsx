import nekohaImage from '../img/nekoha.webp';

import { SiKofi } from 'react-icons/si';
import { useLocation, useNavigate } from "react-router-dom";
import { useUser } from './userContext';

const Navbar = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { user, loading } = useUser();

    const handleLinkClick = (e, url) => {
        e.preventDefault();
        navigate(url);

        // close mobile menu
        const menu = document.getElementById('navbar-content');
        if (menu.classList.contains('show')) {
            document.querySelector('.navbar-toggler').click();
        }
    };

    const activeClass = (url) => {
        if (pathname === url) {
            return 'active';
        }
        return '';
    };

    let archivesClass = '';
    if (pathname.startsWith('/archives')) {
        archivesClass = 'active';
    }

    return (
        <div class="top-container sticky-top">
            <nav class="navbar navbar-expand-lg bg-body-tertiary">
                <div class="container">
                    <a href="/" class="navbar-brand d-flex align-items-center gap-2 fw-bold" onClick={(e) => handleLinkClick(e, "/")}>
                        <img src={nekohaImage} height="32" alt="" />
                        <span>mirror.nekoha.moe</span>
                    </a>
                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbar-content" aria-controls="navbar-content" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="navbar-content">
                        <ul class="navbar-nav w-100 align-items-lg-center gap-lg-2">
                            <li class="nav-item">
                                <a href="/" class={`nav-link ${activeClass("/")}`} onClick={(e) => handleLinkClick(e, "/")}>Home</a>
                            </li>
                            <li class="nav-item">
                                <a href="/beatmapsets" class={`nav-link ${activeClass("/beatmapsets")}`} onClick={(e) => handleLinkClick(e, "/beatmapsets")}>Beatmaps</a>
                            </li>
                            <li class="nav-item">
                                <a href="/collections" class={`nav-link ${activeClass("/collections")}`} onClick={(e) => handleLinkClick(e, "/collections")}>Collections</a>
                            </li>
                            <li class="nav-item dropdown">
                                <a href="/archives" class={`nav-link dropdown-toggle ${archivesClass}`} role="button" data-bs-toggle="dropdown" aria-expanded="false">Archives</a>
                                <ul class="dropdown-menu">
                                    <li>
                                        <a href="/archives/monthly" class="dropdown-item nav-link" onClick={(e) => handleLinkClick(e, "/archives/monthly")}>Monthly</a>
                                    </li>
                                    <li>
                                        <a href="/archives/yearly" class="dropdown-item nav-link" onClick={(e) => handleLinkClick(e, "/archives/yearly")}>Yearly</a>
                                    </li>
                                </ul>
                            </li>
                            <li class="nav-item">
                                <a href="/info" class={`nav-link ${activeClass("/info")}`} onClick={(e) => handleLinkClick(e, "/info")}>Info</a>
                            </li>
                            <li class="nav-item">
                                <a href="https://osufy.nekoha.moe" class="nav-link" target="_blank">Music Player</a>
                            </li>
                            {user?.admin && (
                                <li class="nav-item">
                                    <a href="/admin" class={`nav-link ${activeClass("/admin")}`} onClick={(e) => handleLinkClick(e, "/admin")}>Admin</a>
                                </li>
                            )}
                            <li class="nav-item ms-lg-auto">
                                <a href="https://ko-fi.com/railgun_osu" class="btn btn-sm btn-danger d-inline-flex align-items-center gap-2 px-3 my-2 my-lg-0" target="_blank"><SiKofi />Ko-fi</a>
                            </li>
                            <li class="nav-item">
                                {!loading && !user && (
                                    <a href="/account" class="btn btn-sm btn-primary px-3 my-2 my-lg-0" onClick={(e) => handleLinkClick(e, "/account")}>Login</a>
                                )}
                                {user && (
                                    <a href="/account" class={`nav-link d-flex align-items-center gap-2 ${activeClass("/account")}`} onClick={(e) => handleLinkClick(e, "/account")}>
                                        <img src={user.avatar_url} width="28" height="28" class="rounded-circle" alt="" />
                                        <span>{user.username}</span>
                                    </a>
                                )}
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
            <div className="bg-danger w-100 p-2 text-center d-none">
                <a className="text-white fw-bold">API is temporarily offline due to maintenance</a>
            </div>
        </div>
      );
};
export default Navbar