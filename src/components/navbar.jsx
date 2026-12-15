import { NavLink, Link, useNavigate } from "react-router-dom";
import { useUser } from './userContext';

const Navbar = () => {
    const navigate = useNavigate();
    const { user, loading } = useUser();

    let accountLabel = 'Login';
    if (user) {
        accountLabel = user.username;
    }

    const handleLinkClick = (e, url) => {
        e.preventDefault();
        navigate(url);

        // close mobile menu
        const menu = document.getElementById('navbar-content');
        if (menu.classList.contains('show')) {
            document.querySelector('.navbar-toggler').click();
        }
    };

    return (
        <div class="top-container">
            <nav class="navbar navbar-expand-md bg-body-tertiary">
                <div class="container-fluid">
                    <Link to="/" class="navbar-brand">mirror.nekoha.moe</Link>
                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbar-content" aria-controls="navbarTogglerDemo02" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="navbar-content">
                        <ul class="navbar-nav w-100">
                            <li class="nav-item">
                                <a href="/" class="nav-link" onClick={(e) => handleLinkClick(e, "/")}>Home</a>
                            </li>
                            <li class="nav-item">
                                <a href="/search" class="nav-link" onClick={(e) => handleLinkClick(e, "/search")}>Beatmaps</a>
                            </li>
                            <li class="nav-item dropdown">
                                <a href="/archives" class="nav-link dropdown-toggle" role="button" data-bs-toggle="dropdown" aria-expanded="false">Archives</a>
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
                                <a href="/info" class="nav-link" onClick={(e) => handleLinkClick(e, "/info")}>Info</a>
                            </li>
                            <li class="nav-item ms-md-auto">
                                {!loading && (
                                    <a href="/account" class="nav-link" onClick={(e) => handleLinkClick(e, "/account")}>{accountLabel}</a>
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