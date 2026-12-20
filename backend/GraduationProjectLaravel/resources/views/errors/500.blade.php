{{--
    A fault on our side.

    The same card as the 404 with different words, so a reader who meets it knows
    the page failed and that nothing they did caused it. Nothing from the inside -
    no exception, no message - is printed here; errors/page.blade.php has no place
    to put it.
--}}
@include('errors.page', [
    'status' => 500,
    'kind' => 'server_error',
])
