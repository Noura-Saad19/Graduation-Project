{{--
    A missing page.

    Laravel renders this view for every 404 the application answers with a page,
    including the ones the fallback in routes/web.php raises: a client route the
    app does not know, a build directory that was deleted, and the build folder
    itself. The card, the words and the one way back are in errors/page.blade.php,
    which the 500 shares.
--}}
@include('errors.page', [
    'status' => 404,
    'kind' => 'not_found',
])
