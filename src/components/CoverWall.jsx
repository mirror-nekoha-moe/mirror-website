const coverFiles = import.meta.glob('../img/covers/*.webp', { eager: true, import: 'default' });
const covers = Object.values(coverFiles);

export default function CoverWall() {
    return (
        <div class="cover-wall opacity-50 position-absolute top-0 start-0 w-100 h-100 overflow-hidden pe-none">
            <div class="cover-wall-grid position-absolute d-grid gap-2">
                {covers.map(cover => (
                    <div key={cover}
                        class="beatmapset-card-bg cover-wall-item rounded-3"
                        style={{ backgroundImage: `url('${cover}')` }}
                    />
                ))}
            </div>
        </div>
    );
}