import dayjs from 'dayjs';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="mx-auto mt-5 p-2 card rounded-0">
            <div className="card-body text-center">
                <div class="row align-items-center mb-2">
                    <a class="col-12" href="https://discord.gg/QNCmZBqwBQ" target="_blank">Discord Server</a>
                    <a class="col-12" href="https://github.com/mirror-nekoha-moe" target="_blank">GitHub</a>
                    <Link class="col-12" to="/monitor">Monitor</Link>
                </div>
                <span>Compiled on: {dayjs(__BUILD_DATE__).format('DD.MM.YYYY HH:mm:ss')}</span>
            </div>
        </footer>
    );
};
export default Footer;