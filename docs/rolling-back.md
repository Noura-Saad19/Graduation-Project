# Rolling back a deploy

Graduation-Project is the one install whose live directory is **not** a git
checkout: the Laravel app is deployed as an upload plus a `composer install`.
That is why this repository keeps one rollback tarball on the server while the
other two do not — with no git history on the host, the tarball is the fast way
back.

## The tarball

`~/gpaus-rollback-<version>.tar.gz` holds the tree as it was before the last
deploy, without `vendor`, `node_modules` or `storage/logs`. One is kept, and it
is replaced by the next deploy's tarball rather than added to.

```sh
cd ~
tar xzf gpaus-rollback-<version>.tar.gz
cd fpaus/backend/GraduationProjectLaravel
rm -f bootstrap/cache/packages.php bootstrap/cache/services.php
composer install --no-dev --optimize-autoloader --no-interaction
php artisan config:clear && php artisan view:clear && php artisan route:clear
```

The built front end lives in `public/ui` and is part of the tarball, so the UI
goes back with the API.

## The git path, when the tarball is missing

Clone the repository at the commit to return to and point the site at the new
copy, so the running install is never half-checked-out:

```sh
cd ~ && git clone https://github.com/Noura-Saad19/Graduation-Project.git gp-rollback
cd gp-rollback && git checkout <sha>
cd backend/GraduationProjectLaravel
composer install --no-dev --optimize-autoloader --no-interaction
php artisan key:generate --show     # only if the .env key cannot be copied over
```

Then copy the previous `.env` across and change the site's root in the panel to
the new `public/` directory. This takes longer than the tarball and needs a
panel change, which is the reason the tarball exists.

**Migrations do not roll back with the code.** If the deploy you are undoing
added a migration, the old code runs against the new schema; check
`php artisan migrate:status` and decide separately. The warehouse itself is
loaded with `php artisan warehouse:import`, so a rollback never has to re-import
unless the database was rebuilt.

## After a deploy: prune the PDF fonts

`composer install` restores mPDF's full font set, 88 MB of it, and the hosting
account has a fixed disk quota. Run `tools/prune-mpdf-fonts.sh` from the
repository root after every install. It removes the eight largest faces for
scripts this project does not print (Chinese, Japanese, Korean, Tibetan,
cuneiform and the historic Aegean ones) and reports the size before and after;
Arabic and Latin are untouched, and the report export still renders both.
Learning_Academy carries the same script for its certificate PDFs.
