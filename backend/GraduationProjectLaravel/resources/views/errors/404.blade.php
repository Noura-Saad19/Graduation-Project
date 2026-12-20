{{--
    A missing page.

    Laravel renders this view for every 404 the application answers with a
    page - including the ones the fallback in routes/web.php raises for a build
    directory that was deleted. The words, the palette and the two ways out are
    in errors/page.blade.php, which the 500 shares.
--}}
@include('errors.page', [
    'status' => 404,
    'kind' => 'not_found',
    'art' => 'errors.art.not-found',
])
