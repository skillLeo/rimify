<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\AdminUser;
use App\Models\Page;
use App\Services\Content\ShopTexts;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

/**
 * One standard text of the shop, worded in Inhalte › Texte (D-528): plain text in one line, within its length, with only the
 * placeholders its place can fill — and a title of the RIMIFY-Check always naming the car. Blank puts the default back.
 */
class ShopTextRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user('admin');

        return $user instanceof AdminUser && $user->can('editTexts', Page::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $key = $this->textKey();

        // „Standard wiederherstellen“ carries no wording: it puts the default back.
        if ($this->isMethod('DELETE')) {
            return [];
        }

        return [
            'value' => ['present', 'nullable', 'string', 'max:2000', static function (string $attribute, mixed $value, Closure $fail) use ($key): void {
                $problem = is_string($value) ? ShopTexts::problem($key, $value) : null;

                if ($problem !== null) {
                    $fail($problem);
                }
            }],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'value.present' => 'Der Text fehlt in der Anfrage – bitte lade die Seite neu.',
            'value.string' => 'Bitte schreib den Text als einfachen Text.',
            'value.max' => 'Dieser Text ist zu lang.',
        ];
    }

    public function textKey(): string
    {
        $key = $this->route('key');

        if (! is_string($key) || ! ShopTexts::knows($key)) {
            abort(404);
        }

        return $key;
    }

    public function value(): ?string
    {
        $value = $this->input('value');

        return is_string($value) ? $value : null;
    }

    public function admin(): AdminUser
    {
        $user = $this->user('admin');

        if (! $user instanceof AdminUser) {
            abort(403);
        }

        return $user;
    }
}
