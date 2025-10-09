<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHotelPictureRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'picture' => 'required|image|mimes:jpeg,png,webp|max:5120', // 5MB
        ];
    }

    public function authorize(): bool
    {
        return true;
    }
}
