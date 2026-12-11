<?php

use Inertia\Testing\AssertableInertia as Assert;

test('api documentation page is accessible at /doc/api', function () {
    $this->get(route('doc.api'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('doc/api')
            ->has('baseUrl')
            ->has('openApiUrl')
            ->has('enums.formats')
            ->has('enums.pillars')
            ->has('enums.statuses'),
        );
});

test('openapi json specification is accessible at /doc/api/openapi.json', function () {
    $this->getJson(route('doc.api.openapi'))
        ->assertOk()
        ->assertJsonPath('openapi', '3.1.0')
        ->assertJsonStructure([
            'openapi',
            'info' => ['title', 'version'],
            'servers',
            'components' => ['securitySchemes'],
            'paths' => [
                '/v1/integrations/ig-posts',
                '/v1/integrations/ig-posts/{igPost}',
                '/v1/integrations/ig-posts/{igPost}/carousel-data',
                '/v1/integrations/ig-posts/{igPost}/media',
                '/v1/cron/ig-reminders',
            ],
        ]);
});
