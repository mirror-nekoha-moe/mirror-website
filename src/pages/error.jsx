export default function Error() {
    return (
        <>
            <title>Error</title>
            <meta name="robots" content="noindex" />
            <div class="container pt-4 pb-3">
                <h1 class="h2">You should not be here</h1>
                <div>
                    <p>Invalid URL, Path or Page</p>
                    <div class="d-flex flex-wrap gap-2">
                        <a class="btn btn-primary" href="/">Home</a>
                        <a class="btn btn-primary" href="/beatmapsets">Browse Beatmaps</a>
                    </div>
                </div>
            </div>
        </>
    )
}


