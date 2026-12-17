<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Tests\TestCase;

class HostedUiTest extends TestCase
{
    public function test_a_hosted_build_serves_root_and_deep_links_without_eating_api_or_asset_errors(): void
    {
        $directory = sys_get_temp_dir().DIRECTORY_SEPARATOR.'gp-ui-'.Str::uuid();
        $html = $directory.DIRECTORY_SEPARATOR.'ui'.DIRECTORY_SEPARATOR.'index.html';
        File::makeDirectory(dirname($html), 0700, true);
        File::put($html, '<!doctype html><div id="root"></div>');
        // Laravel 10 reads the public path from the application, not from the
        // container binding the older versions used
        $this->app->usePublicPath($directory);

        try {
            $this->assertSame($html, $this->get('/')->assertOk()->baseResponse->getFile()->getPathname());
            $this->assertSame($html, $this->get('/reset-password')->assertOk()->baseResponse->getFile()->getPathname());
            $this->getJson('/api/does-not-exist')->assertNotFound();
            $this->get('/ui/missing.css')->assertNotFound();
            $this->get('/sanctum/csrf-cookie')->assertNoContent();
        } finally {
            File::deleteDirectory($directory);
        }
    }
}
