<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // Menampilkan Collection milik user
    public function show(Request $request, User $user)
    {
        abort_unless(
            (int) auth('api')->id() === (int) $user->id,
            403,
            'Kamu hanya dapat melihat Collection milik sendiri.'
        );

        $query = $user->media();

        // Filter berdasarkan status jika dipilih
        if ($request->filled('status') && $request->status !== 'all') {
            $request->validate([
                'status' => [
                    'required',
                    Rule::in(['planned', 'in_progress', 'completed'])
                ]
            ]);

            $query->wherePivot('status', $request->status);
        }

        $user->setRelation('media', $query->get());

        return new UserResource($user);
    }

    // Menambahkan media ke Collection
    public function addToCollection(Request $request, User $user)
    {
        abort_unless(
            (int) auth('api')->id() === (int) $user->id,
            403,
            'Kamu hanya dapat mengubah Collection milik sendiri.'
        );

        $validated = $request->validate([
            'media_id' => 'required|exists:media,id',
        ]);

        $exists = $user->media()
            ->where('media_id', $validated['media_id'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi.'
            ], 409);
        }

        // Backend menentukan status awal
        $user->media()->attach($validated['media_id'], [
            'status' => 'planned'
        ]);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi.',
            'status' => 'planned'
        ], 201);
    }

    // Mengubah status media dalam Collection
    public function updateCollectionStatus(
        Request $request,
        User $user,
        Media $media
    ) {
        abort_unless(
            (int) auth('api')->id() === (int) $user->id,
            403,
            'Kamu hanya dapat mengubah Collection milik sendiri.'
        );

        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in(['planned', 'in_progress', 'completed'])
            ]
        ]);

        $exists = $user->media()
            ->where('media_id', $media->id)
            ->exists();

        if (!$exists) {
            return response()->json([
                'message' => 'Media tidak ditemukan di koleksi pengguna.'
            ], 404);
        }

        $user->media()->updateExistingPivot($media->id, [
            'status' => $validated['status']
        ]);

        return response()->json([
            'message' => 'Status Collection berhasil diperbarui.',
            'media_id' => $media->id,
            'status' => $validated['status']
        ], 200);
    }

    // Menghapus media dari Collection
    public function removeFromCollection(User $user, Media $media)
    {
        abort_unless(
            (int) auth('api')->id() === (int) $user->id,
            403,
            'Kamu hanya dapat mengubah Collection milik sendiri.'
        );

        $exists = $user->media()
            ->where('media_id', $media->id)
            ->exists();

        if (!$exists) {
            return response()->json([
                'message' => 'Media tidak ditemukan di koleksi pengguna.'
            ], 404);
        }

        $user->media()->detach($media->id);

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi.'
        ], 200);
    }
}
