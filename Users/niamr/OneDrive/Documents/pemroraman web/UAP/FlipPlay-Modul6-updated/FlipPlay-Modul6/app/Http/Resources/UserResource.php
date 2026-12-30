<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'name'       => $this->name,
            'email'      => $this->email,
            'role'       => $this->role,

            'collection' => $this->whenLoaded('media', function () {
                return $this->media->map(function ($media) {
                    return [
                        'id'              => $media->id,
                        'title'           => $media->title,
                        'type'            => $media->type,
                        'genre'           => $media->genre,
                        'year'            => $media->year,
                        'thumbnail_url'   => $media->thumbnail_url,
                        'collection_status' => $media->pivot->status,
                    ];
                });
            }),
        ];
    }
}
