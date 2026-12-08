<?php

use App\Enums\ProjectStatus;
use App\Enums\ProjectType;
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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('type')->default(ProjectType::Game->value);
            $table->string('status')->default(ProjectStatus::Planning->value)->index();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->string('external_link')->nullable();
            $table->date('deadline')->nullable()->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
