import { starStyle } from './beatmapsetHelpers';

const starRange = (set) => {
    let min = null;
    let max = null;
    for (const beatmap of set.beatmaps ?? []) {
        const stars = beatmap.difficulty_rating;
        if (stars === null || stars === undefined) {
            continue;
        }
        if (min === null || stars < min) {
            min = stars;
        }
        if (max === null || stars > max) {
            max = stars;
        }
    }
    return { min, max };
};

export default function StarBadges({ set }) {
    const { min, max } = starRange(set);
    if (min === null) {
        return null;
    }

    if (min === max) {
        return (
            <div className="star-badges d-flex flex-shrink-0 rounded-pill" title="Star rating">
                <span className="badge shadow-none" style={starStyle(min, '50rem')}>{min.toFixed(2)}★</span>
            </div>
        );
    }

    return (
        <div className="star-badges d-flex flex-shrink-0 rounded-pill" title="Star rating">
            <span className="badge shadow-none" style={starStyle(min, '50rem 0 0 50rem')}>{min.toFixed(2)}★</span>
            <span className="badge shadow-none" style={starStyle(max, '0 50rem 50rem 0')}>{max.toFixed(2)}★</span>
        </div>
    );
}