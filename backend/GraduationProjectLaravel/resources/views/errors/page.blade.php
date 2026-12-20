@php
    /*
     * One error page, written once.
     *
     * It is the card the application shows a visitor who has no session: the
     * navy backdrop, the white card in the middle, the unit's mark, the number,
     * the sentence and one way back. The 404 and the 500 are the same card with
     * different words, so the words live here and the two views only name their
     * kind.
     *
     * Language: the browser's own. An error page is reached by a link and has no
     * session to remember a choice in, so the first language in Accept-Language
     * that is one of ours decides it, and there is no switch to click.
     */
    $lang = 'en';

    foreach (explode(',', (string) request()->header('Accept-Language')) as $tag) {
        $tag = strtolower(trim($tag));

        if (str_starts_with($tag, 'ar')) {
            $lang = 'ar';
            break;
        }

        if (str_starts_with($tag, 'en')) {
            break;
        }
    }

    $copy = [
        'not_found' => [
            'en' => [
                'title' => 'That page does not exist',
                'summary' => "The address you followed is not one of the system's pages. It may have been mistyped, or the page may have been moved.",
                'back' => 'Back to the sign in page',
            ],
            'ar' => [
                'title' => 'هذه الصفحة غير موجودة',
                'summary' => 'العنوان الذي فتحته ليس من صفحات النظام. قد يكون مكتوباً خطأً، أو تكون الصفحة قد نُقلت.',
                'back' => 'الرجوع إلى صفحة الدخول',
            ],
        ],
        'server_error' => [
            'en' => [
                'title' => 'Something went wrong on our side',
                'summary' => 'The page could not be built this time. Nothing you did caused it, and nothing you entered has been lost.',
                'back' => 'Back to the sign in page',
            ],
            'ar' => [
                'title' => 'حدث خطأ من جهتنا',
                'summary' => 'تعذّر تجهيز الصفحة هذه المرة. لا علاقة لهذا بما فعلته، ولم يُفقد أي شيء أدخلته.',
                'back' => 'الرجوع إلى صفحة الدخول',
            ],
        ],
    ];

    $text = $copy[$kind][$lang];
    $dir = $lang === 'ar' ? 'rtl' : 'ltr';
@endphp
<!doctype html>
<html lang="{{ $lang }}" dir="{{ $dir }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <link rel="icon" type="image/png" sizes="32x32" href="{{ asset('img/favicon-32.png') }}">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('img/apple-touch-icon.png') }}">
    <title>{{ $text['title'] }} · FPAUS</title>
    <style>
        /* The card the application shows when it has no session in front of it,
           copied from it rule for rule: the navy backdrop of the sign-in screen,
           the white card, the mark, the small grey number, the sentence and one
           button. Written with logical properties, so the Arabic page mirrors
           without a second set of rules. */
        :root {
            --ink: #22252f;
            --ink-soft: #4b5063;
            --muted: #8b90a3;
            --indigo: #5c66d0;
            --indigo-dark: #4b55bd;
        }

        * {
            box-sizing: border-box;
        }

        html,
        body {
            height: 100%;
        }

        body {
            margin: 0;
            display: grid;
            place-items: center;
            padding: 2.5rem 1rem;
            background:
                radial-gradient(1100px 520px at 15% 0%, rgba(92, 102, 208, 0.28), transparent 60%),
                radial-gradient(900px 460px at 85% 100%, rgba(21, 205, 252, 0.16), transparent 55%),
                linear-gradient(160deg, #12121e 0%, #1b1e3a 55%, #232a52 100%);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen",
                "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
            color: var(--ink);
        }

        html[dir="rtl"] body {
            font-family: "Segoe UI", Tahoma, "Noto Naskh Arabic", "Geeza Pro", sans-serif;
        }

        .card {
            width: min(34rem, 100%);
            padding: 2.5rem 2rem 2.75rem;
            border-radius: 16px;
            background: #fff;
            box-shadow: 0 24px 60px rgba(6, 8, 24, 0.45), 0 2px 6px rgba(6, 8, 24, 0.25);
            text-align: center;
        }

        .mark {
            display: block;
            width: 148px;
            height: auto;
            margin: 0 auto 1.25rem;
        }

        .code {
            margin: 0 0 0.35rem;
            font-size: 0.8rem;
            font-weight: 700;
            letter-spacing: 0.08em;
            color: var(--muted);
        }

        .title {
            margin: 0 0 0.6rem;
            font-size: 1.35rem;
            /* 500, not the browser's bold: the application's own headings come
               from Bootstrap's reboot, and the card has to look the same. */
            font-weight: 500;
            color: var(--ink);
        }

        .summary {
            margin: 0 0 0.6rem;
            color: var(--ink-soft);
            line-height: 1.7;
        }

        .actions {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            margin-block-start: 1.1rem;
        }

        .button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 44px;
            padding: 0.6rem 1.3rem;
            border-radius: 9px;
            background: var(--indigo);
            color: #fff;
            font-weight: 600;
            text-decoration: none;
        }

        .button:hover,
        .button:focus-visible {
            background: var(--indigo-dark);
            color: #fff;
        }

        .button:focus-visible {
            outline: 3px solid rgba(122, 131, 223, 0.55);
            outline-offset: 2px;
        }

        @media (max-width: 480px) {
            .card {
                padding: 1.9rem 1.15rem 2.1rem;
            }

            .mark {
                width: 120px;
            }

            .actions > * {
                flex: 1 1 100%;
            }
        }
    </style>
</head>
<body>
    <main class="card">
        <img class="mark" src="{{ asset('img/fpaus-logo.png') }}" alt="FPAUS" width="148" height="71">
        <p class="code">{{ $status }}</p>
        <h1 class="title">{{ $text['title'] }}</h1>
        <p class="summary">{{ $text['summary'] }}</p>
        <div class="actions">
            <a class="button" href="{{ url('/') }}">{{ $text['back'] }}</a>
        </div>
    </main>
</body>
</html>
