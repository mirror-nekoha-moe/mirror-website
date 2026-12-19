import nekohaImage from '../img/nekoha.webp';

import dayjs from 'dayjs';
import { FaChartLine, FaDiscord, FaGithub } from 'react-icons/fa';
import { SiKofi } from 'react-icons/si';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer class="mt-5 py-4 bg-body-tertiary">
            <div class="container d-flex flex-column flex-md-row align-items-center gap-3">
                <img src={nekohaImage} height="48" alt="" />
                <div class="text-center text-md-start">
                    <div class="fw-bold">mirror.nekoha.moe</div>
                    <div class="small">Compiled on: {dayjs(__BUILD_DATE__).format('DD.MM.YYYY HH:mm:ss')}</div>
                </div>
                <div class="d-flex flex-wrap justify-content-center gap-4 ms-md-auto">
                    <a class="d-flex align-items-center gap-2" href="https://discord.gg/QNCmZBqwBQ" target="_blank"><FaDiscord />Discord Server</a>
                    <a class="d-flex align-items-center gap-2" href="https://github.com/mirror-nekoha-moe" target="_blank"><FaGithub />GitHub</a>
                    <a class="d-flex align-items-center gap-2" href="https://ko-fi.com/railgun_osu" target="_blank"><SiKofi />Ko-fi</a>
                    <Link class="d-flex align-items-center gap-2" to="/monitor"><FaChartLine />Monitor</Link>
                </div>
            </div>
        </footer>
    );
};
export default Footer;