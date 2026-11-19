<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('sms_messages', function (Blueprint $table) {
            $table->id(); $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('recipient', 20); $table->text('body');
            $table->string('status', 25)->default('pending')->index();
            $table->string('remote_id', 150)->nullable()->index();
            $table->unsignedSmallInteger('http_code')->nullable();
            $table->string('error_message', 400)->nullable();
            $table->timestamp('sent_at')->nullable(); $table->timestamp('checked_at')->nullable();
            $table->timestamps(); $table->index(['user_id','created_at']);
        });
    }
    public function down(): void { Schema::dropIfExists('sms_messages'); }
};
