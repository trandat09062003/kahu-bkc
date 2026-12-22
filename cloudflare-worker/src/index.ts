export interface Env {
  DB: {
    prepare: (sql: string) => {
      bind: (...args: unknown[]) => {
        all: <T = unknown>() => Promise<{ results: T[] }>;
        run: () => Promise<unknown>;
      };
      all: <T = unknown>() => Promise<{ results: T[] }>;
    };
  };
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json;charset=UTF-8', ...CORS_HEADERS },
  });
}

function isAllowedStorageLink(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    return (
      h.includes('drive.google.com') ||
      h.includes('1drv.ms') ||
      h.includes('onedrive.live.com') ||
      h.includes('sharepoint.com') ||
      h.includes('github.com') ||
      h.includes('gitlab.com')
    );
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/api/components') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM components ORDER BY created_at DESC LIMIT 200'
      ).all<Record<string, unknown>>();

      const formatted = results.map((r) => ({
        id: r.id,
        partNumber: r.part_number,
        title: r.title,
        category: r.category,
        packageName: r.package_name,
        footprintVisual: r.footprint_visual,
        dimensionsMm: JSON.parse(String(r.dimensions_json)),
        specs: r.specs,
        formats: JSON.parse(String(r.formats_json)),
        includes: JSON.parse(String(r.includes_json)),
        storageProvider: r.storage_provider,
        downloadUrl: r.download_url,
        contributor: r.contributor,
        downloadsCount: r.downloads_count,
        createdAt: r.created_at,
      }));
      return jsonResponse(formatted);
    }

    if (request.method === 'POST' && url.pathname === '/api/components') {
      const body = (await request.json()) as Record<string, unknown>;
      const downloadUrl = String(body.downloadUrl ?? '').trim();
      if (!isAllowedStorageLink(downloadUrl)) {
        return jsonResponse({ error: 'Only HTTPS Google Drive / OneDrive / GitHub / GitLab links are allowed.' }, 400);
      }

      const id = String(body.id ?? `lib-${Date.now()}`);
      await env.DB.prepare(
        `INSERT INTO components (
          id, part_number, title, category, package_name, footprint_visual,
          dimensions_json, specs, formats_json, includes_json,
          storage_provider, download_url, contributor, downloads_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
      )
        .bind(
          id,
          String(body.partNumber ?? '').slice(0, 80),
          String(body.title ?? '').slice(0, 140),
          String(body.category ?? 'resistor'),
          String(body.packageName ?? 'SMD'),
          String(body.footprintVisual ?? 'smd2pin'),
          JSON.stringify(body.dimensionsMm ?? { length: 2, width: 1.2, height: 0.8 }),
          String(body.specs ?? '').slice(0, 240),
          JSON.stringify(body.formats ?? ['KiCad']),
          JSON.stringify(body.includes ?? { symbol: true, footprint: true, model3dStep: true, pcbLayoutSample: false }),
          String(body.storageProvider ?? 'Google Drive'),
          downloadUrl,
          String(body.contributor ?? 'Community').slice(0, 60),
          new Date().toISOString().slice(0, 10)
        )
        .run();

      return jsonResponse({ ok: true, id }, 201);
    }

    const dlMatch = url.pathname.match(/^\/api\/components\/([^/]+)\/download$/);
    if (request.method === 'POST' && dlMatch) {
      const id = decodeURIComponent(dlMatch[1]);
      await env.DB.prepare('UPDATE components SET downloads_count = downloads_count + 1 WHERE id = ?')
        .bind(id)
        .run();
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ error: 'Not found' }, 404);
  },
};

