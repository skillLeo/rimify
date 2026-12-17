#!/usr/bin/env node
// Masks every credential this machine holds before it can reach a terminal or a tool's output (D-184). Pipe any command
// that may print one through it:
//
//   <command> | node scripts/dev/redact.mjs
//
// What it knows and masks, longest first:
//   - the value of every key in .env and .env.* (not .env.example) whose name says secret: PASSWORD, PWD, SECRET, TOKEN,
//     PRIVATE, CREDENTIAL, a name ending in KEY, and APP_KEY;
//   - every cell of a „Passwort“ column in docs/review/ACCOUNTS.md (the review accounts' passwords), in this checkout and,
//     from a linked worktree, in the main checkout;
//   - every line of .redact, a local file of further values (one per line, never committed);
//   - anything shaped like a credential, whatever it belongs to: Stripe keys (sk_/rk_/pk_ live and test, whsec_), an
//     AWS access key id (AKIA…), a private-key block, and the value after MYSQL_PWD=, password=, secret= or token=.
//
// A value shorter than six characters is not masked by itself (it would mask ordinary words), nor is one that also
// stands openly under a name that does not say secret (a database named like its password); the shapes still apply.
// The command reads its input line by line, so a long output streams through without waiting for its end.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

export const MASK = '[verborgen]'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
/** Where the main checkout is, from a linked worktree: the review accounts' file stands there only. */
export function mainCheckout(root) {
    const gitFile = read(join(root, '.git'))
    const m = /^gitdir:\s*(.+?)[\\/]\.git[\\/]worktrees[\\/]/m.exec(gitFile)

    return m ? m[1].trim() : null
}

const SECRET_NAME = /(PASSWORD|PASSWD|PWD|SECRET|TOKEN|PRIVATE|CREDENTIAL|_KEY$|^APP_KEY$)/i

const read = (path) => {
    try {
        return existsSync(path) ? readFileSync(path, 'utf8') : ''
    } catch {
        return ''
    }
}

/** The secret values in .env-style text. */
export function fromEnv(text) {
    const values = []

    for (const line of text.split(/\r?\n/)) {
        const m = /^\s*(?:export\s+)?([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(line)

        if (m && SECRET_NAME.test(m[1])) {
            const value = m[2].trim().replace(/^(['"])(.*)\1$/, '$2')

            if (value !== '' && value !== 'null') {
                values.push(value)
            }
        }
    }

    return values
}

/** The values in .env-style text whose names do not say secret — they are printed openly, so they are never masked. */
export function openValues(text) {
    const values = []

    for (const line of text.split(/\r?\n/)) {
        const m = /^\s*(?:export\s+)?([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(line)

        if (m && !SECRET_NAME.test(m[1])) {
            values.push(m[2].trim().replace(/^(['"])(.*)\1$/, '$2'))
        }
    }

    return values
}

/** The cells of every „Passwort“ column in a Markdown file's tables. */
export function fromAccounts(text) {
    const values = []
    let column = -1

    for (const line of text.split(/\r?\n/)) {
        if (!line.trim().startsWith('|')) {
            column = -1
            continue
        }

        const cells = line.split('|').slice(1, -1).map((c) => c.trim())
        const header = cells.findIndex((c) => /^(Passwort|Kennwort|Password)$/i.test(c))

        if (header !== -1) {
            column = header
            continue
        }

        if (column === -1 || /^:?-{3,}/.test(cells[0] ?? '')) {
            continue
        }

        const value = (cells[column] ?? '').replace(/^`|`$/g, '').trim()

        if (value !== '' && value !== '–' && value !== '-') {
            values.push(value)
        }
    }

    return values
}

/** Every secret value this checkout knows of, longest first. */
export function knownSecrets(root = ROOT) {
    const files = (() => {
        try {
            return readdirSync(root).filter((name) => /^\.env(\..+)?$/.test(name) && name !== '.env.example')
        } catch {
            return []
        }
    })()

    // A local database whose password is its own name (DB_DATABASE=rimify, DB_PASSWORD=rimify) holds no secret, and
    // masking that word would blank every path and database name in an output.
    const env = files.map((name) => read(join(root, name)))
    const open = new Set(env.flatMap(openValues))

    // A linked worktree has no accounts file of its own (it is never committed): the main checkout's is the one a command
    // can reach from here, so it is masked here too (found by two reviews on 07.11.2026, which printed it).
    const main = mainCheckout(root)
    const accounts = [root, ...(main === null ? [] : [main])].flatMap((dir) => fromAccounts(read(join(dir, 'docs', 'review', 'ACCOUNTS.md'))))

    const values = [
        ...env.flatMap(fromEnv).filter((value) => !open.has(value)),
        ...accounts,
        ...read(join(root, '.redact')).split(/\r?\n/).map((v) => v.trim()).filter(Boolean),
    ]

    return [...new Set(values.filter((v) => v.length >= 6))].sort((a, b) => b.length - a.length)
}

const SHAPES = [
    [/\b((?:sk|rk|pk)_(?:live|test)_)[A-Za-z0-9]{6,}/g, `$1${MASK}`],
    [/\b(whsec_)[A-Za-z0-9]{6,}/g, `$1${MASK}`],
    [/\bAKIA[0-9A-Z]{16}\b/g, MASK],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, MASK],
    [/\b(MYSQL_PWD|PASSWORD|PASSWD|SECRET|TOKEN)(\s*[=:]\s*)("[^"]*"|'[^']*'|\S+)/gi, `$1$2${MASK}`],
    // A database account's stored password: SHOW GRANTS prints `IDENTIFIED BY PASSWORD '*<40 hex>'`, and the hash alone
    // opens the password to an offline guess (D-473: a grant on the preview printed one, 13.11.2026).
    [/\b(IDENTIFIED\s+(?:BY|VIA|WITH)\s+(?:PASSWORD\s+|[a-z_]+\s+(?:AS|USING)\s+)?)('[^']*'|"[^"]*")/gi, `$1${MASK}`],
    [/\*[0-9A-Fa-f]{40}\b/g, MASK],
    // The review accounts' own shapes, masked wherever they turn up — also from a checkout that cannot reach the accounts
    // file, a separate clone (17.12.2026: a grep of the file from one printed the passwords and the TOTP key): a generated
    // password of four groups of five, a TOTP key in base32, and a recovery code of two groups with letters and digits.
    [/\b[A-Za-z0-9]{5}(?:-[A-Za-z0-9]{5}){3}\b/g, MASK],
    [/\b[A-Z2-7]{32}\b/g, MASK],
    [/\b[a-z0-9]{5}-[a-z0-9]{5}\b/g, (code) => (/\d/.test(code) && /[a-z]/.test(code) ? MASK : code)],
]

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** One line with every known value and every credential shape masked. */
export function redactLine(line, secrets) {
    let out = line

    for (const secret of secrets) {
        if (out.includes(secret)) {
            out = out.replace(new RegExp(escape(secret), 'g'), MASK)
        }
    }

    for (const [pattern, replacement] of SHAPES) {
        out = out.replace(pattern, replacement)
    }

    return out
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const secrets = knownSecrets()
    const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })

    for await (const line of lines) {
        process.stdout.write(redactLine(line, secrets) + '\n')
    }
}
