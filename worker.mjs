const MAX_REQUEST_BYTES = 2 * 1024 * 1024;
const MAX_SYNC_ITEMS = 2000;
const MAX_REGISTRATIONS = 500;
const SYNC_PAGE_SIZE = 500;

function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
}

async function readJson(request) {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > MAX_REQUEST_BYTES) {
        return { error: jsonResponse({ error: 'Request body is too large' }, 413) };
    }

    try {
        return { value: body ? JSON.parse(body) : {} };
    } catch (error) {
        return { error: jsonResponse({ error: 'Request body must be valid JSON' }, 400) };
    }
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (!url.pathname.startsWith('/api/')) {
            return env.ASSETS.fetch(request);
        }

        const storeId = env.MENTORCONNECT_STORE.idFromName('mentorconnect');
        return env.MENTORCONNECT_STORE.get(storeId).fetch(request);
    }
};

export class MentorConnectStore {
    constructor(ctx) {
        this.ctx = ctx;
        this.ctx.storage.sql.exec(`
            CREATE TABLE IF NOT EXISTS sync_items (
                seq INTEGER PRIMARY KEY AUTOINCREMENT,
                id TEXT NOT NULL UNIQUE,
                kind TEXT NOT NULL,
                at TEXT NOT NULL,
                data TEXT NOT NULL
            )
        `);
        this.ctx.storage.sql.exec(`
            CREATE TABLE IF NOT EXISTS registrations (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                role TEXT NOT NULL,
                created_at TEXT NOT NULL,
                seen INTEGER NOT NULL DEFAULT 0
            )
        `);
    }

    async fetch(request) {
        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method.toUpperCase();

        if (path === '/api/health' && method === 'GET') {
            return jsonResponse({ ok: true, service: 'mentorconnect-worker' });
        }

        if (path === '/api/sync' && method === 'GET') {
            const requestedCursor = Number(url.searchParams.get('cursor') || 0);
            const cursor = Number.isSafeInteger(requestedCursor) && requestedCursor > 0 ? requestedCursor : 0;
            const rows = this.ctx.storage.sql.exec(
                'SELECT seq, id, kind, at, data FROM sync_items WHERE seq > ? ORDER BY seq LIMIT ?',
                cursor,
                SYNC_PAGE_SIZE
            ).toArray();
            return jsonResponse({
                cursor: rows.length ? rows[rows.length - 1].seq : cursor,
                items: rows.map((row) => ({
                    id: row.id,
                    kind: row.kind,
                    at: row.at,
                    data: JSON.parse(row.data)
                }))
            });
        }

        if (path === '/api/sync' && method === 'POST') {
            const parsed = await readJson(request);
            if (parsed.error) return parsed.error;
            if (!Array.isArray(parsed.value.items)) {
                return jsonResponse({ error: 'items must be an array' }, 400);
            }

            let added = 0;
            const items = parsed.value.items.slice(0, MAX_SYNC_ITEMS);
            for (const item of items) {
                if (!item || typeof item.id !== 'string' || !item.id || typeof item.kind !== 'string' || !item.kind) {
                    continue;
                }
                const result = this.ctx.storage.sql.exec(
                    'INSERT OR IGNORE INTO sync_items (id, kind, at, data) VALUES (?, ?, ?, ?)',
                    item.id.slice(0, 120),
                    item.kind.slice(0, 30),
                    String(item.at || new Date().toISOString()),
                    JSON.stringify(item.data || {})
                );
                if (result.rowsWritten) added += result.rowsWritten;
            }

            this.ctx.storage.sql.exec(`
                DELETE FROM sync_items
                WHERE seq < (
                    SELECT seq FROM sync_items ORDER BY seq DESC LIMIT 1 OFFSET ${MAX_SYNC_ITEMS - 1}
                )
            `);
            return jsonResponse({ ok: true, added });
        }

        if (path === '/api/registrations' && method === 'GET') {
            const registrations = this.ctx.storage.sql.exec(
                'SELECT id, first_name, last_name, email, role, created_at, seen FROM registrations ORDER BY created_at'
            ).toArray().map((row) => ({
                id: row.id,
                firstName: row.first_name,
                lastName: row.last_name,
                email: row.email,
                role: row.role,
                createdAt: row.created_at,
                seen: !!row.seen
            }));
            return jsonResponse({ registrations });
        }

        if (path === '/api/registrations' && method === 'POST') {
            const parsed = await readJson(request);
            if (parsed.error) return parsed.error;
            const body = parsed.value;
            const firstName = String(body.firstName || '').trim();
            const lastName = String(body.lastName || '').trim();
            const email = String(body.email || '').trim().toLowerCase();
            if (firstName.length < 2 || lastName.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
                return jsonResponse({ error: 'Valid names and email are required' }, 400);
            }

            const id = String(body.id || crypto.randomUUID()).slice(0, 120);
            const role = ['student', 'mentor'].includes(body.role) ? body.role : 'student';
            const createdAt = String(body.createdAt || new Date().toISOString());
            const result = this.ctx.storage.sql.exec(
                'INSERT OR IGNORE INTO registrations (id, email, first_name, last_name, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
                id,
                email,
                firstName,
                lastName,
                role,
                createdAt
            );
            if (result.rowsWritten) {
                this.ctx.storage.sql.exec(`
                    DELETE FROM registrations
                    WHERE id NOT IN (
                        SELECT id FROM registrations ORDER BY created_at DESC LIMIT ${MAX_REGISTRATIONS}
                    )
                `);
            }
            return jsonResponse({ ok: true, duplicate: result.rowsWritten === 0 }, result.rowsWritten ? 201 : 200);
        }

        if (path === '/api/registrations/seen' && method === 'POST') {
            const parsed = await readJson(request);
            if (parsed.error) return parsed.error;
            const ids = Array.isArray(parsed.value.ids) ? parsed.value.ids.map(String) : [];
            let updated = 0;
            for (const id of ids) {
                const result = this.ctx.storage.sql.exec(
                    'UPDATE registrations SET seen = 1 WHERE id = ? AND seen = 0',
                    id
                );
                updated += result.rowsWritten || 0;
            }
            return jsonResponse({ ok: true, updated });
        }

        if (path === '/api/registrations/delete' && method === 'POST') {
            const parsed = await readJson(request);
            if (parsed.error) return parsed.error;
            const id = String(parsed.value.id || '');
            const email = String(parsed.value.email || '').trim().toLowerCase();
            const result = id
                ? this.ctx.storage.sql.exec('DELETE FROM registrations WHERE id = ?', id)
                : this.ctx.storage.sql.exec('DELETE FROM registrations WHERE email = ?', email);
            return jsonResponse({ ok: true, removed: !!result.rowsWritten });
        }

        const registrationId = path.match(/^\/api\/registrations\/([^/]+)$/);
        if (registrationId && method === 'DELETE') {
            const id = decodeURIComponent(registrationId[1]);
            const result = this.ctx.storage.sql.exec('DELETE FROM registrations WHERE id = ?', id);
            return jsonResponse({ ok: true, removed: !!result.rowsWritten });
        }

        return jsonResponse({ error: 'Not found' }, 404);
    }
}
