
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menambahkan kolom status pada personal collection.
     */
    public function up(): void
    {
        Schema::table('media_user', function (Blueprint $table) {
            $table->string('status')
                  ->default('planned')
                  ->after('media_id');
        });
    }

    /**
     * Menghapus kolom status jika migration di-rollback.
     */
    public function down(): void
    {
        Schema::table('media_user', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
