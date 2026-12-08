<?php

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ig_posts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('caption')->nullable();
            $table->text('hashtags')->nullable();
            $table->string('format')->default(IgPostFormat::Carousel->value);
            $table->string('pillar')->default(IgPostPillar::Devlog->value);
            $table->string('status')->default(IgPostStatus::Idea->value)->index();
            $table->dateTime('scheduled_at')->nullable()->index();
            $table->dateTime('published_at')->nullable();
            $table->string('instagram_url')->nullable();
            $table->foreignId('copywriter_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('designer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ig_posts');
    }
};
