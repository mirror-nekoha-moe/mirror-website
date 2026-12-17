export default function CoverWall({ ids }) {
    return (
        <div className="cover-wall opacity-50 position-absolute top-0 start-0 w-100 h-100 overflow-hidden pe-none">
            <div className="cover-wall-grid position-absolute w-100 d-grid gap-2">
                {ids.map(id => (
                    <div key={id}
                        className="beatmapset-card-bg cover-wall-item rounded-3"
                        style={{ backgroundImage: `url('https://assets.ppy.sh/beatmaps/${id}/covers/card.jpg')` }}
                    />
                ))}
            </div>
        </div>
    );
}