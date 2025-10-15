<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class UpdateHotelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'sometimes|string|max:255',
            'address1' => 'sometimes|string',
            'address2' => 'nullable|string',
            'zipcode' => 'sometimes|string',
            'city' => 'sometimes|string',
            'country' => 'sometimes|string',
            'lat' => 'sometimes|numeric|between:-90,90',
            'lng' => 'sometimes|numeric|between:-180,180',
            'description' => 'nullable|string|max:5000',
            'max_capacity' => 'sometimes|integer|min:1|max:200',
            'price_per_night' => 'sometimes|numeric|min:0',
        ];
    }

    protected function prepareForValidation(): void
    {
        $input = $this->all();
        foreach (['name','address1','address2','zipcode','city','country'] as $field) {
            if (isset($input[$field]) && is_string($input[$field])) {
                $input[$field] = strip_tags($input[$field]);
            }
        }
        if (isset($input['description']) && is_string($input['description'])) {
            $input['description'] = strip_tags($input['description']);
        }
        $this->replace($input);
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'errors' => $validator->errors()
        ], 422));
    }
}
