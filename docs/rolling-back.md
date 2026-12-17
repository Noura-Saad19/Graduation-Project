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

## Deploying when the host cannot run `composer install`

Since Laravel 13 the live account cannot install this app's dependencies at all:
mPDF is 94 MB, and composer needs the downloaded archive and the extracted tree
on disk at the same time, about 144 MB of peak on an account with a fixed quota
that has less than that spare. The install is built where there is no quota and
shipped finished, so the host only ever holds the final size and never a zip.

1. On the branch, the workflow's **vendor for the host** job installs the
   production dependencies on the runner, runs `tools/prune-mpdf-fonts.sh`, and
   uploads the finished `vendor` directory as the artifact `vendor-no-dev`.
2. Download that artifact and put it on the server as a single tar, in a staging
   path outside the application:

   ```sh
   cd ~ && mkdir -p staging && cd staging
   # the artifact arrives as a zip; unpack it here
   tar czf vendor-new.tar.gz vendor
   ```

3. Swap it in, keeping the old one until the site has been checked:

   ```sh
   cd ~/fpaus/backend/GraduationProjectLaravel
   mv vendor vendor-old
   tar xzf ~/staging/vendor-new.tar.gz          # writes ./vendor
   rm -f bootstrap/cache/packages.php bootstrap/cache/services.php
   php artisan config:clear && php artisan view:clear && php artisan route:clear
   php artisan migrate --force
   ```

4. Smoke the live site: the sign-in page, one dashboard, one report and one
   export, because the export is what uses mPDF.

5. Only then delete `vendor-old` and `~/staging/vendor-new.tar.gz`. Until that
   point the swap is reversible with `rm -rf vendor && mv vendor-old vendor`.

The peak disk during the swap is the old vendor plus the new one; if that is
close to the quota, move the old vendor to `~/staging` first, which is on the
same filesystem and costs nothing to move back.
