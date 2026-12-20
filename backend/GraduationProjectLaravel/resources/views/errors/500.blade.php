{{--
    A fault on the server.

    Shown only when APP_DEBUG is off: with debugging on Laravel prints the
    exception instead, which is what a developer wants and what a reader must
    never see. Same page as the 404, different words and a different mark.
--}}
@include('errors.page', [
    'status' => 500,
    'kind' => 'server_error',
    'art' => 'errors.art.server-error',
])
