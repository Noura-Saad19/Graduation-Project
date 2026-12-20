@php
    /*
     * One error page, written once.
     *
     * The three errors that can reach a reader - a missing page, a server fault
     * and anything else Laravel answers with a 500 - are the same page with
     * different words, so the words live here and the 404 and 500 views only
     * name their kind.
     *
     * Language: the browser's own, because an error page is reached by a link
     * and has no session to remember a choice in. `?lang=ar` / `?lang=en` on the
     * address overrides it, and the switch in the bar is those two links.
     */
    // The browser's first language that is one of ours, not "Arabic appears
    // somewhere in the header": a reader who lists English first and Arabic
    // second reads this page in English.
    $browserLang = 'en';

    foreach (explode(',', (string) request()->header('Accept-Language')) as $tag) {
        $tag = strtolower(trim($tag));

        if (str_starts_with($tag, 'ar')) {
            $browserLang = 'ar';
            break;
        }

        if (str_starts_with($tag, 'en')) {
            break;
        }
    }

    $lang = in_array(request()->query('lang'), ['ar', 'en'], true)
        ? request()->query('lang')
        : $browserLang;

    $copy = [
        'not_found' => [
            'en' => [
                'title' => 'That page does not exist',
                'summary' => "The address you followed is not one of the system's pages. It may have been mistyped, or the page may have been moved.",
                'hint' => 'The menu lists every page your account can open. If a link inside the system brought you here, send us the address below and we will fix it.',
                'asked' => 'Address you asked for',
                'back' => 'Go to the sign-in page',
                'second' => 'Tell us about it',
            ],
            'ar' => [
                'title' => 'هذه الصفحة غير موجودة',
                'summary' => 'العنوان الذي فتحته ليس من صفحات النظام. قد يكون مكتوباً خطأً، أو تكون الصفحة قد نُقلت.',
                'hint' => 'القائمة تعرض كل صفحة يستطيع حسابك فتحها. وإذا وصلت إلى هنا من رابط داخل النظام فأرسل إلينا العنوان أدناه حتى نصلحه.',
                'asked' => 'العنوان المطلوب',
                'back' => 'الانتقال إلى صفحة الدخول',
                'second' => 'أبلغنا عن المشكلة',
            ],
        ],
        'server_error' => [
            'en' => [
                'title' => 'Something went wrong on our side',
                'summary' => 'The page could not be built this time. Nothing you did caused it, and nothing you entered has been lost.',
                'hint' => 'Try again in a moment. If it keeps happening, send us the address below and we will look into it.',
                'asked' => 'Address you asked for',
                'retry' => 'Try again',
                'back' => 'Back to the dashboard',
            ],
            'ar' => [
                'title' => 'حدث خطأ من جهتنا',
                'summary' => 'تعذّر تجهيز الصفحة هذه المرة. لا علاقة لهذا بما فعلته، ولم يُفقد أي شيء أدخلته.',
                'hint' => 'أعد المحاولة بعد قليل. وإذا تكرر الأمر فأرسل إلينا العنوان أدناه حتى نتحقق منه.',
                'asked' => 'العنوان المطلوب',
                'retry' => 'أعد المحاولة',
                'back' => 'العودة إلى لوحة التحكم',
            ],
        ],
    ];

    $text = $copy[$kind][$lang];
    $dir = $lang === 'ar' ? 'rtl' : 'ltr';
    $asked = '/'.ltrim(request()->path(), '/');

    // The two things a reader can do about it. A missing page offers the way
    // back to the start - the app root, which is the sign-in page for a reader
    // with no session - and a way to tell us about the link; a fault offers the
    // same request again and the dashboard behind it.
    $actions = $kind === 'not_found'
        ? [
            ['href' => url('/'), 'label' => $text['back'], 'style' => 'primary'],
            ['href' => url('/SendEmail/contact'), 'label' => $text['second'], 'style' => 'secondary'],
        ]
        : [
            ['href' => url()->current(), 'label' => $text['retry'], 'style' => 'primary'],
            ['href' => url('/'), 'label' => $text['back'], 'style' => 'secondary'],
        ];

    $switchEn = $lang === 'en' ? 'switch__link is-active' : 'switch__link';
    $switchAr = $lang === 'ar' ? 'switch__link is-active' : 'switch__link';
    $switchEnHref = request()->fullUrlWithQuery(['lang' => 'en']);
    $switchArHref = request()->fullUrlWithQuery(['lang' => 'ar']);
@endphp
<!doctype html>
<html lang="{{ $lang }}" dir="{{ $dir }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>{{ $text['title'] }} · FPAUS</title>
    <style>
        /* The same palette as the application: the bar, the card, the indigo
           accent and the soft lavender that the dashboard art sits on. Written
           with logical properties so the Arabic page mirrors by itself. */
        :root {
            --ink: #12121e;
            --ink-soft: #3d4258;
            --muted: #6d7288;
            --line: #e6e8f3;
            --brand: #5c66d0;
            --brand-dark: #4b55bd;
            --brand-soft: #8b8ff0;
            --wash: #f5f6ff;
            --bar-h: 64px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            background: #f6f7fb;
            color: var(--ink);
            font-family: 'Sora', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans Arabic', sans-serif;
            -webkit-font-smoothing: antialiased;
        }

        .bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            height: var(--bar-h);
            padding-inline: clamp(1rem, 3vw, 2rem);
            background: #fff;
            border-block-end: 1px solid #e9ebf4;
        }

        .bar__logo {
            display: block;
            width: auto;
            height: 32px;
            max-width: 132px;
            object-fit: contain;
        }

        .switch {
            display: inline-flex;
            align-items: center;
            padding: 3px;
            border: 1px solid #e3e6f2;
            border-radius: 999px;
            background: #f7f8fc;
        }

        .switch__link {
            padding: 0.32rem 0.72rem;
            border-radius: 999px;
            color: var(--ink-soft);
            font-size: 0.8rem;
            font-weight: 600;
            text-decoration: none;
        }

        .switch__link:hover {
            color: var(--ink);
        }

        .switch__link.is-active {
            background: var(--brand);
            color: #fff;
        }

        .stage {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: calc(100dvh - var(--bar-h));
            padding: clamp(1rem, 4vw, 2.5rem);
        }

        .card {
            display: grid;
            grid-template-columns: minmax(0, 19rem) minmax(0, 1fr);
            align-items: center;
            gap: clamp(1.25rem, 3.5vw, 3rem);
            width: 100%;
            max-width: 62rem;
            padding: clamp(1.5rem, 3vw, 2.75rem);
            background-color: #fff;
            background-image: radial-gradient(120% 90% at 50% 0%, var(--wash) 0%, rgba(255, 255, 255, 0) 58%);
            border: 1px solid var(--line);
            border-inline-start: 4px solid var(--brand);
            border-radius: 18px;
            box-shadow: 0 24px 60px -34px rgba(18, 18, 30, 0.45), 0 2px 6px rgba(18, 18, 30, 0.04);
        }

        .card__art {
            display: flex;
            justify-content: center;
        }

        .card__art svg {
            width: 100%;
            max-width: 17rem;
            height: auto;
        }

        .card__body {
            min-width: 0;
        }

        .card__code {
            margin: 0 0 0.45rem;
            font-size: clamp(2.6rem, 5.5vw, 3.8rem);
            font-weight: 800;
            line-height: 1;
            letter-spacing: -0.03em;
            background-image: linear-gradient(135deg, var(--brand-dark) 0%, var(--brand-soft) 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            -webkit-text-fill-color: transparent;
        }

        .card__title {
            margin: 0 0 0.7rem;
            font-size: clamp(1.4rem, 2.3vw, 1.8rem);
            line-height: 1.35;
        }

        .card__summary {
            max-width: 46ch;
            margin: 0 0 0.6rem;
            font-size: 1rem;
            line-height: 1.75;
            color: var(--ink-soft);
        }

        .card__hint {
            max-width: 52ch;
            margin: 0 0 1.5rem;
            font-size: 0.92rem;
            line-height: 1.7;
            color: var(--muted);
        }

        .card__actions {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
        }

        .button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 48px;
            padding: 0.7rem 1.4rem;
            border-radius: 12px;
            font-size: 0.95rem;
            font-weight: 600;
            text-decoration: none;
            transition: transform 120ms ease, box-shadow 160ms ease, background-color 160ms ease, border-color 160ms ease;
        }

        .button--primary {
            background-image: linear-gradient(135deg, var(--brand) 0%, var(--brand-dark) 100%);
            color: #fff;
            box-shadow: 0 12px 24px -14px rgba(92, 102, 208, 0.95);
        }

        .button--primary:hover {
            transform: translateY(-1px);
            box-shadow: 0 16px 28px -14px rgba(92, 102, 208, 1);
        }

        .button--secondary {
            background: #fff;
            border: 1px solid #d5d8e8;
            color: #2f3450;
        }

        .button--secondary:hover {
            background: #f8f9ff;
            border-color: var(--brand);
            color: #3c3f5c;
        }

        .button:focus-visible,
        .switch__link:focus-visible {
            outline: 3px solid rgba(122, 131, 223, 0.55);
            outline-offset: 2px;
        }

        .card__asked {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            gap: 0.5rem;
            margin: 1.4rem 0 0;
            padding-block-start: 1.1rem;
            border-block-start: 1px solid #eef0f8;
            font-size: 0.85rem;
            color: var(--muted);
        }

        .card__asked code {
            max-width: 100%;
            padding: 0.15rem 0.5rem;
            border: 1px solid var(--line);
            border-radius: 7px;
            background: #f5f6fc;
            color: var(--ink-soft);
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 0.82rem;
            overflow-wrap: anywhere;
        }

        /* Phone and tablet: one column, the mark above the message, both buttons
           the full width of the card. */
        @media (max-width: 900px) {
            .stage {
                align-items: flex-start;
                min-height: 0;
            }

            .card {
                grid-template-columns: minmax(0, 1fr);
                gap: 1.1rem;
                padding: 1.5rem 1.15rem 1.75rem;
                border-radius: 16px;
                text-align: center;
            }

            .card__art svg {
                max-width: 9rem;
            }

            .card__summary,
            .card__hint {
                margin-inline: auto;
            }

            .card__actions {
                justify-content: center;
            }

            .card__asked {
                justify-content: center;
            }
        }

        @media (max-width: 480px) {
            .card__actions > * {
                flex: 1 1 100%;
            }

            .card__code {
                font-size: 2.7rem;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .button {
                transition: none;
            }

            .button--primary:hover {
                transform: none;
            }
        }
    </style>
</head>
<body>
<header class="bar">
    <img class="bar__logo" src="{{ asset('img/fpaus-logo.png') }}" alt="FPAUS" width="132" height="63">
    <div class="switch" role="group" aria-label="Language">
        <a class="{{ $switchEn }}" href="{{ $switchEnHref }}" lang="en">English</a>
        <a class="{{ $switchAr }}" href="{{ $switchArHref }}" lang="ar">العربية</a>
    </div>
</header>

<main class="stage">
    <section class="card">
        <div class="card__art" aria-hidden="true">
            @include($art)
        </div>

        <div class="card__body">
            <p class="card__code">{{ $status }}</p>
            <h1 class="card__title">{{ $text['title'] }}</h1>
            <p class="card__summary">{{ $text['summary'] }}</p>
            <p class="card__hint">{{ $text['hint'] }}</p>

            <div class="card__actions">
                @foreach ($actions as $action)
                    <a class="button button--{{ $action['style'] }}" href="{{ $action['href'] }}">{{ $action['label'] }}</a>
                @endforeach
            </div>

            <p class="card__asked">
                <span>{{ $text['asked'] }}</span>
                <code dir="ltr">{{ $asked }}</code>
            </p>
        </div>
    </section>
</main>
</body>
</html>
