<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ShopTextRequest;
use App\Models\AdminUser;
use App\Models\AuditLog;
use App\Models\Page;
use App\Policies\PagePolicy;
use App\Services\Content\ShopTexts;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Inhalte › Texte (the client's lists: Storefront 2.1 items 12 and 17; D-528, D-538): the shop's standard texts, grouped by the page
 * they stand on in the order the shop is walked, each with its default beside it, and under each page what stays as it is and why.
 * A save is live at once — the shop's cache of the wordings is forgotten with it — and leaves one Protokoll entry with the old and
 * the new wording; „Standard wiederherstellen“ is a save of the default. Every write is refused by the Policy without the rights to
 * edit and publish.
 */
class TexteController extends Controller
{
    public const SAVED = 'Gespeichert. Der Shop zeigt den Text ab sofort.';

    public const RESTORED = 'Der Standardtext steht wieder.';

    public function index(Request $request, ShopTexts $texts): Response
    {
        $this->authorize('viewAny', Page::class);

        $admin = $request->user('admin');
        $groups = [];

        foreach (ShopTexts::PAGES as $group => [$page, $view]) {
            $groups[$group] = ['key' => $group, 'page' => $page, 'view' => $view, 'texts' => [], 'locked' => []];
        }

        foreach (ShopTexts::catalogue() as $key => $def) {
            $groups[ShopTexts::groupOf($key)]['texts'][] = [
                'key' => $key,
                'label' => $def['label'],
                'default' => $def['default'],
                'own' => $texts->own($key),
                'placeholders' => $def['placeholders'],
                'required' => $def['required'],
                'max' => $def['max'],
            ];
        }

        // What stays as it is, under the page it stands on, with the reason (B4, D-538).
        $names = array_flip(array_map(static fn (array $about): string => $about[0], ShopTexts::PAGES));

        foreach (ShopTexts::locked() as $page => $items) {
            $group = $names[$page] ?? 'allgemein';

            foreach ($items as $item) {
                $groups[$group]['locked'][] = ['text' => $item['text'], 'reason' => $item['reason'], 'whole' => $item['whole'] ?? false];
            }
        }

        return Inertia::render('Admin/Texte/Index', [
            'groups' => array_values(array_filter($groups, static fn (array $group): bool => $group['texts'] !== [] || $group['locked'] !== [])),
            // Asked of the policy itself, not through the Gate: a reader opening the page is no refused attempt.
            'can' => ['update' => $admin instanceof AdminUser && (new PagePolicy)->editTexts($admin)],
        ]);
    }

    public function update(ShopTextRequest $request, ShopTexts $texts): RedirectResponse
    {
        $key = $request->textKey();
        $this->write($texts, $request->admin(), $key, $request->value(), 'shop_text.updated');

        return back()->with('toast', self::SAVED);
    }

    public function restore(ShopTextRequest $request, ShopTexts $texts): RedirectResponse
    {
        $key = $request->textKey();
        $this->write($texts, $request->admin(), $key, null, 'shop_text.restored');

        return back()->with('toast', self::RESTORED);
    }

    private function write(ShopTexts $texts, AdminUser $admin, string $key, ?string $value, string $event): void
    {
        try {
            self::transaction($texts, $admin, $key, $value, $event);
        } finally {
            // Read inside the transaction, the new wording went into the cache before the commit: forgotten again once it is
            // decided, the shop prints only what the table holds — also when the Protokoll entry failed and nothing was saved.
            Cache::forget(ShopTexts::CACHE);
        }
    }

    private static function transaction(ShopTexts $texts, AdminUser $admin, string $key, ?string $value, string $event): void
    {
        DB::transaction(static function () use ($texts, $admin, $key, $value, $event): void {
            $before = $texts->get($key);
            $texts->save($key, $value);
            $after = $texts->get($key);

            if ($before === $after) {
                return;
            }

            activity('admin')
                ->causedBy($admin)
                ->withProperties(['key' => $key, 'old' => $before, 'new' => $after])
                ->tap(static function (AuditLog $entry) use ($admin): void {
                    $entry->forceFill([
                        'actor_email' => $admin->email,
                        'ip_address' => request()->ip(),
                    ]);
                })
                ->log($event);
        });
    }
}
