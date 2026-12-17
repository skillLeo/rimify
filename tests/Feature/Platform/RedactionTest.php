<?php

declare(strict_types=1);

use App\Services\Admin\Auth\TwoFactor;
use App\Support\Auth\Totp;
use Illuminate\Support\Facades\File;
use Symfony\Component\Process\Process;

/*
 * The redaction step (D-184): scripts/dev/redact.mjs masks every credential before it can reach a terminal or a tool's
 * output, and scripts/dev/guard-secrets.mjs — the machine's Claude Code hook — refuses a command that reads a credential
 * source without it. Written after a masking regex printed the review accounts' passwords (06.10.2026).
 */

function runNode(array $args, string $input = ''): Process
{
    $process = new Process(['node', ...$args], base_path());
    $process->setInput($input);
    $process->run();

    return $process;
}

it('masks key shapes, environment secrets and password columns, and leaves the rest of a line as it was', function (): void {
    // Key shapes are assembled at run time, so this file holds none for the scanner to find (docs/dev/SECRETS.md).
    $script = <<<'JS'
        import { fromEnv, fromAccounts, redactLine } from './scripts/dev/redact.mjs';
        const testKey = 'sk_' + 'test_' + 'abcdefgh';
        const liveKey = 'sk_' + 'live_' + 'abcdef123456';
        const awsId = 'AK' + 'IA' + 'ABCDEFGHIJKLMNOP';
        const env = fromEnv('APP_NAME=RIMIFY\nDB_PASSWORD=geheim-123\nSTRIPE_SECRET="' + testKey + '"\nAPP_KEY=base64:AbCdEf123456\nEMPTY_TOKEN=\n');
        const accounts = fromAccounts('| Rolle | E-Mail | Passwort |\n|---|---|---|\n| Admin | a@b.test | Sommer-2026-x |\n\nText');
        const secrets = [...env, ...accounts];
        console.log(JSON.stringify({ env: env.map((v) => v === testKey ? 'TESTKEY' : v), accounts, line: redactLine('DB geheim-123 · Konto Sommer-2026-x · ' + liveKey + ' · ' + awsId + ' · PASSWORD=x · RIMIFY', secrets) }));
        JS;

    $process = runNode(['--input-type=module', '-e', $script]);
    $out = json_decode(trim($process->getOutput()), true);

    expect($process->isSuccessful())->toBeTrue($process->getErrorOutput())
        ->and($out['env'])->toBe(['geheim-123', 'TESTKEY', 'base64:AbCdEf123456'])
        ->and($out['accounts'])->toBe(['Sommer-2026-x'])
        ->and($out['line'])->toBe('DB [verborgen] · Konto [verborgen] · sk_live_[verborgen] · [verborgen] · PASSWORD=[verborgen] · RIMIFY');
});

it('masks a database account\'s stored password as SHOW GRANTS prints it (D-473)', function (): void {
    // The hash is assembled at run time, so this file holds none for the scanner to find.
    $script = <<<'JS'
        import { redactLine } from './scripts/dev/redact.mjs';
        const hash = '*' + 'AB12'.repeat(10);
        console.log(JSON.stringify([
            redactLine("GRANT USAGE ON *.* TO `shop`@`::1` IDENTIFIED BY PASSWORD '" + hash + "' WITH MAX_STATEMENT_TIME 120", []),
            redactLine("ALTER USER shop IDENTIFIED VIA mysql_native_password USING '" + hash + "'", []),
            redactLine('authentication_string ' + hash, []),
            redactLine('GRANT ALL PRIVILEGES ON `shop`.* TO `shop`@`::1`', []),
        ]));
        JS;

    $process = runNode(['--input-type=module', '-e', $script]);

    expect($process->isSuccessful())->toBeTrue($process->getErrorOutput())
        ->and(json_decode(trim($process->getOutput()), true))->toBe([
            'GRANT USAGE ON *.* TO `shop`@`::1` IDENTIFIED BY PASSWORD [verborgen] WITH MAX_STATEMENT_TIME 120',
            'ALTER USER shop IDENTIFIED VIA mysql_native_password USING [verborgen]',
            'authentication_string [verborgen]',
            'GRANT ALL PRIVILEGES ON `shop`.* TO `shop`@`::1`',
        ]);
});

it('masks the main checkout\'s accounts file from a linked worktree, which has none of its own', function (): void {
    $base = sys_get_temp_dir().'/rimify-redact-'.bin2hex(random_bytes(4));
    mkdir($base.'/main/docs/review', 0777, true);
    mkdir($base.'/main/.git/worktrees/wt', 0777, true);
    mkdir($base.'/wt', 0777, true);
    file_put_contents($base.'/main/docs/review/ACCOUNTS.md', "| Rolle | E-Mail | Passwort |\n|---|---|---|\n| Admin | a@b.test | Winter-2026-y |\n");
    file_put_contents($base.'/wt/.git', 'gitdir: '.$base."/main/.git/worktrees/wt\n");

    $script = "import { knownSecrets, mainCheckout } from './scripts/dev/redact.mjs';"
        .'console.log(JSON.stringify({ main: mainCheckout('.json_encode($base.'/wt').'), none: mainCheckout('.json_encode($base.'/main').'), secrets: knownSecrets('.json_encode($base.'/wt').', '.json_encode($base.'/wt').') }));';
    $process = runNode(['--input-type=module', '-e', $script]);
    $out = json_decode(trim($process->getOutput()), true);

    expect($process->isSuccessful())->toBeTrue($process->getErrorOutput())
        ->and($out['main'])->toBe($base.'/main')
        ->and($out['none'])->toBeNull()
        ->and($out['secrets'])->toContain('Winter-2026-y');
});

it('leaves a value alone that also stands openly under a name that does not say secret', function (): void {
    $root = sys_get_temp_dir().'/rimify-redact-'.bin2hex(random_bytes(4));
    mkdir($root);
    file_put_contents($root.'/.env.e2e', "DB_DATABASE=rimify\nDB_PASSWORD=rimify\nSTRIPE_SECRET=geheim-456\n");

    try {
        $script = 'import { knownSecrets } from "./scripts/dev/redact.mjs"; console.log(JSON.stringify(knownSecrets('.json_encode($root).', '.json_encode($root).')));';
        $process = runNode(['--input-type=module', '-e', $script]);

        expect($process->isSuccessful())->toBeTrue($process->getErrorOutput())
            ->and(json_decode(trim($process->getOutput()), true))->toBe(['geheim-456']);
    } finally {
        unlink($root.'/.env.e2e');
        rmdir($root);
    }
});

it('streams a piped output through, line by line', function (): void {
    $process = runNode(['scripts/dev/redact.mjs'], "erste Zeile\n".'whsec_'."abcdef123456\n");

    expect($process->isSuccessful())->toBeTrue()
        ->and($process->getOutput())->toBe("erste Zeile\nwhsec_[verborgen]\n");
});

it('refuses a command that reads a credential source unredacted, and lets the same command through the step', function (string $command, bool $refused): void {
    $process = runNode(['scripts/dev/guard-secrets.mjs'], (string) json_encode(['tool_name' => 'PowerShell', 'tool_input' => ['command' => $command]]));
    $answer = json_decode($process->getOutput(), true);

    expect($process->isSuccessful())->toBeTrue()
        ->and(($answer['hookSpecificOutput']['permissionDecision'] ?? 'allow') === 'deny')->toBe($refused);
})->with([
    'the accounts file' => ['Get-Content docs/review/ACCOUNTS.md', true],
    'the accounts file, redacted' => ['Get-Content docs/review/ACCOUNTS.md | node scripts/dev/redact.mjs', false],
    'a .env read' => ['Select-String -Path .env -Pattern DB_', true],
    'the example .env' => ['Get-Content .env.example', false],
    'a command on the host' => ['ssh -p 65002 u@h "grep DB_ .env"', true],
    'a command on the host, redacted' => ['ssh -p 65002 u@h cmd | node scripts/dev/redact.mjs', false],
    'the environment' => ['Get-ChildItem env:', true],
    'the configuration' => ["php artisan tinker --execute=\"echo config('app.key');\"", true],
    'a test run' => ['php vendor/bin/pest tests/Unit', false],
]);

it('masks the review accounts\' shapes where the accounts file is out of reach, in every form their checkers take, and leaves the rest alone', function (): void {
    // Made by the generators themselves, so a change to a format fails here first — and this file holds none of the shapes
    // for the scanner to find (docs/dev/SECRETS.md).
    $secret = Totp::newSecret();
    /** @var list<string> $codes */
    $codes = (new ReflectionMethod(TwoFactor::class, 'newRecoveryCodes'))->invoke(null);
    $lettersOnly = implode('-', ['abcde', 'fghjk']);
    $rest = 'Bestellnummer 2612-11431 · 1f0e4c2a-9b7d-4e1f-8a2b-3c4d5e6f7a8b · smoke-01ma12rkrdam2bgn8vzdx6zrzk.txt · '
        .'rimify-20261217-0403.sql.gz · gate/049b37b9 · Die Felge passt nur mit diesen Auflagen.';
    $lines = [
        'password' => '| Admin | a@b.test | `'.implode('-', ['abcde', 'FGHIJ', '12k45', 'kLmNo']).'` |',
        'key' => 'Schlüssel: '.$secret.' (Vorschau)',
        'key, grouped' => 'TOTP-Schlüssel: '.Totp::grouped($secret),
        'key, grouped, a word before it' => 'Neue '.Totp::grouped($secret),
        'key, small letters' => strtolower(Totp::grouped($secret)),
        'key, padded' => $secret.'====',
        'codes' => implode(' ', $codes),
        'code without a digit' => 'Code: '.$lettersOnly,
        'code in capitals' => strtoupper($lettersOnly),
        'rest' => $rest,
    ];

    $script = 'import { redactLine } from "./scripts/dev/redact.mjs"; const lines = '.json_encode($lines)
        .'; console.log(JSON.stringify(Object.fromEntries(Object.entries(lines).map(([k, v]) => [k, redactLine(v, [])]))));';
    $process = runNode(['--input-type=module', '-e', $script]);
    $out = json_decode(trim($process->getOutput()), true);

    expect($process->isSuccessful())->toBeTrue($process->getErrorOutput())
        ->and($codes)->toHaveCount(8)
        ->and($out['password'])->toBe('| Admin | a@b.test | `[verborgen]` |')
        ->and($out['key'])->toBe('Schlüssel: [verborgen] (Vorschau)')
        ->and($out['key, grouped'])->toBe('TOTP-Schlüssel: [verborgen]')
        ->and($out['key, grouped, a word before it'])->toBe('[verborgen]')
        ->and($out['key, small letters'])->toBe('[verborgen]')
        ->and($out['key, padded'])->toBe('[verborgen]')
        ->and($out['codes'])->toBe(implode(' ', array_fill(0, 8, '[verborgen]')))
        ->and($out['code without a digit'])->toBe('Code: [verborgen]')
        ->and($out['code in capitals'])->toBe('[verborgen]')
        ->and($out['rest'])->toBe($rest);
});

it('masks the accounts file of the checkout a command runs in, also with the redactor of another clone', function (): void {
    $base = sys_get_temp_dir().'/rimify-redact-'.bin2hex(random_bytes(4));
    mkdir($base.'/other/docs/review', 0777, true);
    mkdir($base.'/other/.git', 0777, true);
    mkdir($base.'/other/app', 0777, true);
    file_put_contents($base.'/other/docs/review/ACCOUNTS.md', "| Rolle | E-Mail | Passwort |\n|---|---|---|\n| Admin | a@b.test | Herbst-2026-z |\n");

    $redact = static function (string $cwd): Process {
        $process = new Process(['node', base_path('scripts/dev/redact.mjs')], $cwd);
        $process->setInput("Admin Herbst-2026-z\n");
        $process->run();

        return $process;
    };

    try {
        // From inside that checkout, with this checkout's redactor — as the grep of 17.12.2026 ran; from here, the value
        // is no shape and stands in no file this checkout has, so it passes: the working directory is what masks it.
        $there = $redact($base.'/other/app');
        $here = $redact(base_path());

        expect($there->isSuccessful())->toBeTrue($there->getErrorOutput())
            ->and($there->getOutput())->toBe("Admin [verborgen]\n")
            ->and($here->getOutput())->toBe("Admin Herbst-2026-z\n");
    } finally {
        File::deleteDirectory($base);
    }
});
