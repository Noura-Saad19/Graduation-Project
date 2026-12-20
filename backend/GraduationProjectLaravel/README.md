<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400"></a></p>

<p align="center">
<a href="https://travis-ci.org/laravel/framework"><img src="https://travis-ci.org/laravel/framework.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://poser.pugx.org/laravel/framework/d/total.svg" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://poser.pugx.org/laravel/framework/v/stable.svg" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://poser.pugx.org/laravel/framework/license.svg" alt="License"></a>
</p>

## The demo, and the cleanup that keeps it

`DEMO_MODE=true` turns the warehouse into a demo anyone can try: one account per
role signs in from the sign-in page, and a visitor can add courses, edit rows and
import their own data.

**Nothing rebuilds the demo, so the copy is the definition of it.** The warehouse
is imported with `php artisan warehouse:import`, not seeded, so there is no
seeder to run again and no reset command. Instead:

- `php artisan demo:baseline` records every row the demo is made of, with its key
  and its contents, in the `demo_baseline` table. Run it once after the deploy,
  when the demo looks the way it should.
- `php artisan demo:clean` removes the rows that were not there when the copy was
  recorded, writes the recorded values back over the rows a visitor changed, and
  touches nothing else. It runs hourly when `DEMO_MODE` is on, in one
  transaction, and it refuses without `DEMO_MODE` and without a copy, so it can
  never decide that a real installation is all visitor rows.

The keys are compared as strings, because this warehouse keys on doubles:
compared as numbers, a visitor's course `101.5` would look like the demo's course
`101` and survive. Tables keyed on something other than `id` say so in
`DemoBaseline::TABLES` (`departments` keys on `code`).

**Content added by hand is deleted by the next cleanup unless you record it.**
The copy is the definition of what the demo is, so a course, a user or a row
added after the copy was taken is, as far as `demo:clean` can tell, something a
visitor left behind. The order matters: change the demo, then
`php artisan demo:baseline --fresh`, then let the schedule carry on. The same
warning applies to `--fresh` itself: it records whatever is in the database at
that moment, so run it when the demo looks right.

**Recovery.** There is no reset and no rebuild command here. If the copy itself
goes wrong, or the demo has drifted past what the cleanup can repair, the way
back is to import the warehouse again (`php artisan warehouse:import`) and then
`php artisan demo:baseline --fresh`. That is worth a `demo:rebuild` command if
the import is ever made repeatable against a live database; until then it is a
manual, deliberate step.

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains over 1500 video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the Laravel [Patreon page](https://patreon.com/taylorotwell).

### Premium Partners

- **[Vehikl](https://vehikl.com/)**
- **[Tighten Co.](https://tighten.co)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Cubet Techno Labs](https://cubettech.com)**
- **[Cyber-Duck](https://cyber-duck.co.uk)**
- **[Many](https://www.many.co.uk)**
- **[Webdock, Fast VPS Hosting](https://www.webdock.io/en)**
- **[DevSquad](https://devsquad.com)**
- **[OP.GG](https://op.gg)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
