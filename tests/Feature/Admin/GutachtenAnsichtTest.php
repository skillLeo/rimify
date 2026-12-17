<?php

declare(strict_types=1);

use App\Domain\Fitment\Verdict\ConditionKind;
use App\Enums\DocumentStatus;
use App\Models\AdminUser;
use App\Models\ApprovalDocument;
use App\Models\AuditLog;
use App\Models\DocumentCarEntry;
use App\Models\DocumentCondition;
use App\Models\DocumentConditionRework;
use App\Models\DocumentFastener;
use App\Models\DocumentNotice;
use App\Models\DocumentWheelCombination;
use App\Models\Fitment;
use App\Models\Vehicle;
use App\Models\WheelConfig;
use App\Models\WheelFinish;
use App\Models\WheelModel;
use App\Services\Storage\StorageSettings;
use App\Support\GermanFormat;
use Database\Seeders\AccessSeeder;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route as Router;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Tests\Support\Gutachten\EntryDriver;
use Tests\Support\Gutachten\ReleaseAnswers;

/*
 * Admin 2.1 Nr. 2 (D-533): „Ansehen“ — a Fassung of a Gutachten in the five steps, to read, without a new Fassung. Opening it
 * writes nothing: no draft, no Protokoll, no row and no stamp of the paper change. And nothing sent against a Fassung it
 * shows is taken: every write route of the paper refuses, and every table keeps its rows.
 */

beforeEach(function (): void {
    $this->seed(AccessSeeder::class);
    $this->seed(ReferenceDataSeeder::class);
    config(['media.s3' => ['key' => null, 'secret' => null, 'region' => 'eu-north-1', 'bucket' => null, 'url' => null, 'endpoint' => null, 'path_style' => false]]);
    app(StorageSettings::class)->flush();
    Storage::fake('docs_private');
    Storage::fake('docs_public');
});

function ansichtAdmin(string $role = 'super-admin'): AdminUser
{
    return AdminUser::query()->where('email', $role.'@rimify.test')->firstOrFail();
}

/** A paper entered through the five steps and released: a car with two pairs, codes, a fastener, a notice and a rework. */
function ansichtReleased(): ApprovalDocument
{
    $document = ApprovalDocument::factory()->draft()->create(['kind' => 'TEILEGUTACHTEN', 'report_number' => '5330000001', 'page_count' => 6]);

    DocumentCondition::factory()->kind(ConditionKind::Hinweis, 'Nur mit dem Zubehörsatz aus dem Lieferumfang.')->create(['approval_document_id' => $document->id, 'code' => '0', 'level' => 'auflage']);
    $abnahme = DocumentCondition::factory()->kind(ConditionKind::Abnahme, 'Abnahme nach § 19 Abs. 3 StVZO.')->create(['approval_document_id' => $document->id, 'code' => 'A01']);
    DocumentConditionRework::query()->create(['document_condition_id' => $abnahme->id, 'vehicle_type' => 'F30', 'axle' => 'REAR', 'from_mm' => 10, 'to_mm' => 20, 'flare_mm' => null, 'note_de' => null]);
    DocumentFastener::query()->create(['approval_document_id' => $document->id, 'number' => 'S01', 'thread' => 'M14x1,25', 'seat' => 'Kegelbund 60°', 'torque_nm' => 120, 'source_page' => 4]);
    DocumentNotice::query()->create(['approval_document_id' => $document->id, 'text_de' => 'Radschrauben nach 50 km nachziehen.', 'source_page' => 4, 'sort_order' => 1]);

    $model = WheelModel::factory()->draft()->create(['is_demo' => false, 'name' => 'Ansicht']);
    $size = WheelConfig::factory()->create(['wheel_model_id' => $model->id, 'wheel_finish_id' => WheelFinish::factory()->create(['wheel_model_id' => $model->id])->id, 'diameter_in' => 18.0]);
    EntryDriver::enter(test(), ansichtAdmin(), $document->id, [
        'vehicle_ids' => [Vehicle::factory()->create(['eg_nummer_raw' => 'e1*2007/46*0533*01', 'eg_nummer_norm' => 'e1*2007/46*0533*01'])->id],
        'config_ids' => [$size->id], 'axle' => 'ALL', 'entry_note' => '', 'source_page' => 3,
        'tyre_sizes' => [['width_mm' => 225, 'aspect' => 40, 'diameter' => 18, 'min_load_index' => null, 'min_speed_symbol' => '', 'axle' => 'ALL', 'codes' => ['A01']]],
        'conditions' => [['code' => '0', 'note' => null]],
    ]);

    foreach (DocumentCarEntry::query()->where('approval_document_id', $document->id)->get() as $entry) {
        test()->actingAs(ansichtAdmin(), 'admin')->putJson("/admin/gutachten/{$document->id}/erfassung/fahrzeuge/{$entry->id}", [
            'lines' => [
                ['id' => null, 'front' => '225/40 R18', 'rear' => '225/40 R18', 'kw' => '', 'codes' => ['A01']],
                ['id' => null, 'front' => '225/40 R18', 'rear' => '255/35 R18', 'kw' => '', 'codes' => [], 'rear_on_rim' => true],
            ],
            'codes' => [['code' => '0', 'note' => null]],
            'source_page' => 3,
        ])->assertOk();
    }

    test()->actingAs(ansichtAdmin(), 'admin')->post("/admin/gutachten/{$document->id}/freigeben", ReleaseAnswers::for($document))->assertSessionHasNoErrors();

    return $document->refresh();
}

/** Its next Fassung, started and released: the one before is then replaced. */
function ansichtNextReleased(ApprovalDocument $released): ApprovalDocument
{
    test()->actingAs(ansichtAdmin(), 'admin')->post("/admin/gutachten/{$released->id}/neue-fassung")->assertSessionHasNoErrors();
    $next = ApprovalDocument::query()->where('supersedes_id', $released->id)->sole();
    test()->actingAs(ansichtAdmin(), 'admin')->post("/admin/gutachten/{$next->id}/freigeben", ReleaseAnswers::for($next))->assertSessionHasNoErrors();

    return $next->refresh();
}

/**
 * What „writes nothing“ is held to: the row count of every table, and every row of the papers named — the documents' own
 * rows (their EditStamp) and every row that names one of them.
 *
 * @param  list<int>  $documents
 * @return array{counts: array<string, int>, rows: string}
 */
function ansichtState(array $documents): array
{
    $counts = [];

    foreach (DB::select("SELECT table_name AS t FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE' ORDER BY table_name") as $table) {
        $counts[(string) $table->t] = DB::table((string) $table->t)->count();
    }

    $rows = ['approval_documents' => DB::table('approval_documents')->whereIn('id', $documents)->orderBy('id')->get()->toJson()];

    foreach (DB::select("SELECT table_name AS t FROM information_schema.columns WHERE table_schema = DATABASE() AND column_name = 'approval_document_id' ORDER BY table_name") as $table) {
        $rows[(string) $table->t] = DB::table((string) $table->t)->whereIn('approval_document_id', $documents)->get()
            ->map(static fn (object $row): string => (string) json_encode($row))->sort()->values()->toJson();
    }

    return ['counts' => $counts, 'rows' => hash('sha256', (string) json_encode($rows))];
}

/**
 * Every route that writes to one paper, with the ids of the paper's own rows where it names one.
 *
 * @return array<string, array{method: string, uri: string}>
 */
function ansichtWrites(ApprovalDocument $document): array
{
    $children = [
        'document' => $document->id,
        'combination' => DocumentWheelCombination::query()->where('approval_document_id', $document->id)->value('id'),
        'entry' => DocumentCarEntry::query()->where('approval_document_id', $document->id)->value('id'),
        'condition' => DocumentCondition::query()->where('approval_document_id', $document->id)->value('id'),
        'fastener' => DocumentFastener::query()->where('approval_document_id', $document->id)->value('id'),
        'notice' => DocumentNotice::query()->where('approval_document_id', $document->id)->value('id'),
        'rework' => DocumentConditionRework::query()->whereIn('document_condition_id', DocumentCondition::query()->where('approval_document_id', $document->id)->select('id'))->value('id'),
        'file' => 1,
    ];
    $writes = [];

    foreach (Router::getRoutes()->getRoutes() as $route) {
        /** @var Route $route */
        $verbs = array_diff($route->methods(), ['GET', 'HEAD']);

        if ($verbs === [] || ! str_starts_with($route->uri(), 'admin/gutachten/{document}')) {
            continue;
        }

        $uri = (string) preg_replace_callback('/\{(\w+)\??\}/', static function (array $m) use ($children): string {
            expect($children[$m[1]] ?? null)->not->toBeNull("Kein Wert für {{$m[1]}}");

            return (string) $children[$m[1]];
        }, $route->uri());

        $writes[(string) $route->getName()] = ['method' => (string) array_values($verbs)[0], 'uri' => '/'.$uri];
    }

    return $writes;
}

/**
 * Sends every write, empty, and gives back the ones taken. A refusal writes its own Protokoll entry, „permission.denied“, as
 * every refusal in the admin does; besides those, every table keeps its rows and the paper its own.
 *
 * @param  array<string, array{method: string, uri: string}>  $writes
 * @return array<string, int> each write not refused, with its answer
 */
function ansichtSend(array $writes, ApprovalDocument $document): array
{
    $before = ansichtState([$document->id]);
    $last = (int) AuditLog::query()->max('id');
    $taken = [];
    $refused = 0;

    foreach ($writes as $name => $write) {
        $status = test()->actingAs(ansichtAdmin(), 'admin')->json($write['method'], $write['uri'], [])->status();
        $refused += $status === 403 ? 1 : 0;

        // Every row a route names is the paper's own, so the refusal is the paper's; only a PDF's number is made up.
        if ($status !== 403 && ! ($status === 404 && str_contains($write['uri'], '/pdfs/'))) {
            $taken[$name] = $status;
        }
    }

    $after = ansichtState([$document->id]);
    $before['counts']['audit_logs'] += $refused;

    expect($after)->toBe($before)
        ->and(AuditLog::query()->where('id', '>', $last)->pluck('description')->unique()->values()->all())->toBe($refused > 0 ? ['permission.denied'] : []);

    return $taken;
}

it('opens a released Fassung in the five steps to read: every control off, the line names the Fassung, and nothing is written', function (): void {
    $released = ansichtReleased();
    $day = GermanFormat::date($released->valid_from);
    $before = ansichtState([$released->id]);

    $this->actingAs(ansichtAdmin(), 'admin')->get("/admin/gutachten/{$released->id}/ansehen")->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Admin/Gutachten/Erfassung')
            ->where('ansicht.banner', "Ansicht · Fassung vom {$day} · nur lesen")
            ->where('ansicht.back', "/admin/gutachten/{$released->id}")
            ->where('ansicht.fassungen', [['id' => $released->id, 'label' => "Fassung 1 · freigegeben seit {$day}", 'href' => "/admin/gutachten/{$released->id}/ansehen"]])
            ->where('can', ['edit' => false, 'release' => false, 'levels' => false, 'revise' => false, 'answer' => false, 'files' => false])
            ->where('revisionDraft', null)
            ->where('weiter', 1)
            ->has('entry.cars', 1));

    // No draft, no Protokoll entry, no row anywhere — and the paper's own rows, its stamp included, as they were.
    expect(ansichtState([$released->id]))->toBe($before)
        ->and(ApprovalDocument::query()->where('supersedes_id', $released->id)->exists())->toBeFalse();

    // Its own page offers it; that page still offers what a released paper allows.
    $this->actingAs(ansichtAdmin(), 'admin')->get("/admin/gutachten/{$released->id}")->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Admin/Gutachten/Show')->where('can.revise', true)->where('can.levels', true));
});

it('shows a paper from before the five steps and keeps nothing of carrying it in', function (): void {
    $document = ApprovalDocument::factory()->create();
    $model = WheelModel::factory()->draft()->create(['is_demo' => false]);
    $config = WheelConfig::factory()->create(['wheel_model_id' => $model->id, 'wheel_finish_id' => WheelFinish::factory()->create(['wheel_model_id' => $model->id])->id]);
    Fitment::factory()->create(['approval_document_id' => $document->id, 'wheel_config_id' => $config->id]);
    $before = ansichtState([$document->id]);

    $this->actingAs(ansichtAdmin(), 'admin')->get("/admin/gutachten/{$document->id}/ansehen")->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Admin/Gutachten/Erfassung')->has('entry.cars', 1)->has('entry.combinations', 1));

    expect(ansichtState([$document->id]))->toBe($before);
});

it('lists every Fassung of the paper, the newest first, and opens a draft in its own five steps', function (): void {
    $first = ansichtReleased();
    $second = ansichtNextReleased($first);
    $this->actingAs(ansichtAdmin(), 'admin')->post("/admin/gutachten/{$second->id}/neue-fassung")->assertSessionHasNoErrors();
    $third = ApprovalDocument::query()->where('supersedes_id', $second->id)->sole();
    $first->refresh();

    $this->actingAs(ansichtAdmin(), 'admin')->get("/admin/gutachten/{$first->id}/ansehen")->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Admin/Gutachten/Erfassung')
            ->where('ansicht.banner', 'Ansicht · Fassung vom '.GermanFormat::date($first->valid_from).' · nur lesen')
            ->where('ansicht.fassungen', [
                ['id' => $third->id, 'label' => 'Fassung 3 · Entwurf, in Arbeit', 'href' => "/admin/gutachten/{$third->id}"],
                ['id' => $second->id, 'label' => 'Fassung 2 · freigegeben seit '.GermanFormat::date($second->valid_from), 'href' => "/admin/gutachten/{$second->id}/ansehen"],
                ['id' => $first->id, 'label' => 'Fassung 1 · ersetzt am '.GermanFormat::date($first->valid_to), 'href' => "/admin/gutachten/{$first->id}/ansehen"],
            ]));

    expect($first->status)->toBe(DocumentStatus::Superseded);

    $this->actingAs(ansichtAdmin(), 'admin')->get("/admin/gutachten/{$third->id}/ansehen")->assertRedirect("/admin/gutachten/{$third->id}");
});

it('opens for who may only read Gutachten, and for no one signed out', function (): void {
    $released = ansichtReleased();

    $this->actingAs(ansichtAdmin('support-agent'), 'admin')->get("/admin/gutachten/{$released->id}/ansehen")->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Admin/Gutachten/Erfassung')->where('can.edit', false));

    auth('admin')->logout();
    $this->get("/admin/gutachten/{$released->id}/ansehen")->assertRedirect();
});

it('takes no write against a replaced Fassung: every write route of the paper refuses, and every table keeps its rows', function (): void {
    $first = ansichtReleased();
    ansichtNextReleased($first);
    $writes = ansichtWrites($first->refresh());

    expect(count($writes))->toBeGreaterThan(30)
        ->and(ansichtSend($writes, $first))->toBe([]);
});

it('takes none of the five steps\' writes against the released Fassung either — what it allows stays on its own page', function (): void {
    $released = ansichtReleased();
    // What a released paper allows by design, from its own page, and never offered while it is only looked at (D-104, D-227, D-494, ADMIN-GEFUNDEN 510).
    $onItsPage = ['admin.gutachten.vollstaendigkeit', 'admin.gutachten.pdfs.store', 'admin.gutachten.pdfs.update', 'admin.gutachten.pdfs.visible', 'admin.gutachten.pdfs.order', 'admin.gutachten.neue-fassung', 'admin.gutachten.auflagen.farbe', 'admin.gutachten.auflage.stufe'];
    $writes = array_diff_key(ansichtWrites($released), array_flip($onItsPage));

    expect(count($writes))->toBeGreaterThan(22)
        ->and(ansichtSend($writes, $released))->toBe([]);
});
