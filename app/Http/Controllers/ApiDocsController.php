<?php

namespace App\Http\Controllers;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Models\StudioSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApiDocsController extends Controller
{
    public function index(Request $request): Response
    {
        $hasIntegrationToken = false;

        try {
            $token = StudioSetting::query()->value('integration_api_token');
            $hasIntegrationToken = is_string($token) && $token !== '';
        } catch (\Throwable) {
            $hasIntegrationToken = false;
        }

        return Inertia::render('doc/api', [
            'baseUrl' => rtrim($request->getSchemeAndHttpHost(), '/'),
            'openApiUrl' => route('doc.api.openapi'),
            'hasIntegrationToken' => $hasIntegrationToken,
            'enums' => [
                'formats' => array_map(static fn (IgPostFormat $case): string => $case->value, IgPostFormat::cases()),
                'pillars' => array_map(static fn (IgPostPillar $case): string => $case->value, IgPostPillar::cases()),
                'statuses' => array_map(static fn (IgPostStatus $case): string => $case->value, IgPostStatus::cases()),
            ],
        ]);
    }

    public function openapi(Request $request): JsonResponse
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');

        return response()->json([
            'openapi' => '3.1.0',
            'info' => [
                'title' => config('app.name', 'RTRw Studio').' API',
                'version' => '1.0.0',
                'description' => 'Dokumentasi REST API resmi untuk integrasi Carousel Maker dan otomatisasi jadwal konten RTRw Studio.',
            ],
            'servers' => [
                ['url' => $baseUrl.'/api', 'description' => 'Active Environment'],
            ],
            'components' => [
                'securitySchemes' => [
                    'BearerToken' => [
                        'type' => 'http',
                        'scheme' => 'bearer',
                        'description' => 'Token integrasi dari Studio Settings (format: Authorization: Bearer <token>).',
                    ],
                    'StudioTokenHeader' => [
                        'type' => 'apiKey',
                        'in' => 'header',
                        'name' => 'X-Studio-Token',
                        'description' => 'Alternatif header token integrasi.',
                    ],
                    'CronSecret' => [
                        'type' => 'http',
                        'scheme' => 'bearer',
                        'description' => 'Secret token dari environment CRON_SECRET.',
                    ],
                ],
            ],
            'paths' => [
                '/v1/blog/posts' => [
                    'get' => [
                        'tags' => ['Blog Public'],
                        'summary' => 'List published blog posts',
                        'parameters' => [
                            ['name' => 'category', 'in' => 'query', 'required' => false, 'schema' => ['type' => 'string']],
                            ['name' => 'tag', 'in' => 'query', 'required' => false, 'schema' => ['type' => 'string']],
                            ['name' => 'search', 'in' => 'query', 'required' => false, 'schema' => ['type' => 'string']],
                            ['name' => 'per_page', 'in' => 'query', 'required' => false, 'schema' => ['type' => 'integer', 'default' => 10]],
                            ['name' => 'page', 'in' => 'query', 'required' => false, 'schema' => ['type' => 'integer', 'default' => 1]],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Daftar artikel blog berstatus PUBLISHED dengan pagination.'],
                        ],
                    ],
                ],
                '/v1/blog/posts/{slug}' => [
                    'get' => [
                        'tags' => ['Blog Public'],
                        'summary' => 'Get a published blog post by slug',
                        'parameters' => [
                            ['name' => 'slug', 'in' => 'path', 'required' => true, 'schema' => ['type' => 'string']],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Detail artikel blog lengkap beserta SEO metadata.'],
                            '404' => ['description' => 'Artikel tidak ditemukan atau masih berstatus DRAFT.'],
                        ],
                    ],
                ],
                '/v1/blog/categories' => [
                    'get' => [
                        'tags' => ['Blog Public'],
                        'summary' => 'List blog categories with published post counts',
                        'responses' => [
                            '200' => ['description' => 'Daftar kategori blog beserta jumlah artikel terpublikasi.'],
                        ],
                    ],
                ],
                '/v1/integrations/blog/posts' => [
                    'post' => [
                        'tags' => ['Blog Management'],
                        'summary' => 'Create a blog post via API token',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'responses' => [
                            '201' => ['description' => 'Artikel blog berhasil dibuat.'],
                            '401' => ['description' => 'Token tidak valid.'],
                            '422' => ['description' => 'Validasi payload gagal.'],
                        ],
                    ],
                ],
                '/v1/integrations/blog/posts/{post}' => [
                    'put' => [
                        'tags' => ['Blog Management'],
                        'summary' => 'Update a blog post via API token',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'parameters' => [
                            ['name' => 'post', 'in' => 'path', 'required' => true, 'schema' => ['type' => 'integer']],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Artikel blog berhasil diperbarui.'],
                            '404' => ['description' => 'Artikel tidak ditemukan.'],
                        ],
                    ],
                    'delete' => [
                        'tags' => ['Blog Management'],
                        'summary' => 'Delete a blog post via API token',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'parameters' => [
                            ['name' => 'post', 'in' => 'path', 'required' => true, 'schema' => ['type' => 'integer']],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Artikel blog berhasil dihapus.'],
                            '404' => ['description' => 'Artikel tidak ditemukan.'],
                        ],
                    ],
                ],
                '/v1/integrations/ig-posts' => [
                    'get' => [
                        'tags' => ['Carousel Integration'],
                        'summary' => 'List non-published IG posts',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'responses' => [
                            '200' => ['description' => 'Daftar hingga 50 konten IG yang belum berstatus published.'],
                            '401' => ['description' => 'Token tidak valid atau tidak disertakan.'],
                            '503' => ['description' => 'Token integrasi belum dikonfigurasi di Studio Settings.'],
                        ],
                    ],
                    'post' => [
                        'tags' => ['Carousel Integration'],
                        'summary' => 'Create a new IG post with slides and/or carousel_data JSON',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'responses' => [
                            '201' => ['description' => 'Konten IG berhasil dibuat.'],
                            '422' => ['description' => 'Validasi payload gagal.'],
                        ],
                    ],
                ],
                '/v1/integrations/ig-posts/{igPost}' => [
                    'get' => [
                        'tags' => ['Carousel Integration'],
                        'summary' => 'Get a single IG post with carousel_data and slides',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'parameters' => [
                            [
                                'name' => 'igPost',
                                'in' => 'path',
                                'required' => true,
                                'schema' => ['type' => 'integer'],
                            ],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Detail konten IG beserta slide dan carousel_data.'],
                            '404' => ['description' => 'Konten IG tidak ditemukan.'],
                        ],
                    ],
                ],
                '/v1/integrations/ig-posts/{igPost}/carousel-data' => [
                    'put' => [
                        'tags' => ['Carousel Integration'],
                        'summary' => 'Update editable carousel_data JSON on an existing IG post',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'parameters' => [
                            [
                                'name' => 'igPost',
                                'in' => 'path',
                                'required' => true,
                                'schema' => ['type' => 'integer'],
                            ],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Carousel JSON berhasil disimpan.'],
                            '422' => ['description' => 'Validasi gagal (slides harus 1–10 item).'],
                        ],
                    ],
                ],
                '/v1/integrations/ig-posts/{igPost}/media' => [
                    'post' => [
                        'tags' => ['Carousel Integration'],
                        'summary' => 'Upload or replace carousel slide images',
                        'security' => [['BearerToken' => []], ['StudioTokenHeader' => []]],
                        'parameters' => [
                            [
                                'name' => 'igPost',
                                'in' => 'path',
                                'required' => true,
                                'schema' => ['type' => 'integer'],
                            ],
                        ],
                        'responses' => [
                            '200' => ['description' => 'Slide carousel berhasil diunggah.'],
                            '422' => ['description' => 'Validasi gagal (maksimal total 10 slide).'],
                        ],
                    ],
                ],
                '/v1/cron/ig-reminders' => [
                    'get' => [
                        'tags' => ['Cron & Automation'],
                        'summary' => 'Trigger IG schedule reminder notifications',
                        'security' => [['CronSecret' => []]],
                        'responses' => [
                            '200' => ['description' => 'Perintah ig:send-reminders berhasil dijalankan.'],
                            '401' => ['description' => 'CRON_SECRET tidak valid.'],
                        ],
                    ],
                ],
            ],
        ]);
    }
}
