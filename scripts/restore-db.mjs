import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Cargar .env si existe
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const backupArg = process.argv[2];
if (!backupArg) {
  console.error('❌ Uso: node scripts/restore-db.mjs <ruta-archivo.sql.gz>');
  process.exit(1);
}

const backupFile = path.isAbsolute(backupArg) ? backupArg : path.join(rootDir, backupArg);
if (!fs.existsSync(backupFile)) {
  console.error(`❌ Archivo no encontrado: ${backupFile}`);
  process.exit(1);
}

function unescapeCopyField(raw) {
  if (raw === '\\N') return null;
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '\\' && i + 1 < raw.length) {
      const next = raw[++i];
      if (next === 't') out += '\t';
      else if (next === 'n') out += '\n';
      else if (next === 'r') out += '\r';
      else if (next === 'b') out += '\b';
      else if (next === 'f') out += '\f';
      else if (next === 'v') out += '\v';
      else out += next;
    } else {
      out += raw[i];
    }
  }
  return out;
}

function parseCopyBlocks(sqlText) {
  const lines = sqlText.split(/\r?\n/);
  const blocks = new Map();
  const headerRegex = /^COPY\s+public\."([^"]+)"\s+\((.+)\)\s+FROM\s+stdin;$/;

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(headerRegex);
    if (!match) continue;
    const tableName = match[1];
    const columns = match[2].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const rows = [];
    i++;
    while (i < lines.length && lines[i] !== '\\.') {
      if (lines[i].length > 0) {
        const fields = lines[i].split('\t').map(unescapeCopyField);
        rows.push(fields);
      }
      i++;
    }
    blocks.set(tableName, { tableName, columns, rows });
  }
  return blocks;
}

const INSERT_ORDER = [
  'ConfiguracionUsuario',
  'Usuario',
  'Categoria',
  'TarjetaCredito',
  'IngresoMes',
  'CostoFijo',
  'RegistroCostoFijoMes',
  'Prestamo',
  'CuotaPrestamo',
  'Gasto',
  'PresupuestoOperativoConfig',
  'Sesion',
];

async function main() {
  const rawBuffer = fs.readFileSync(backupFile);
  const sqlText = backupFile.endsWith('.gz')
    ? zlib.gunzipSync(rawBuffer).toString('utf-8')
    : rawBuffer.toString('utf-8');

  const blocks = parseCopyBlocks(sqlText);
  if (blocks.size === 0) {
    throw new Error('No se encontraron bloques COPY en el respaldo SQL.');
  }

  const prisma = new PrismaClient();
  try {
    // Consultar tipos reales de columna en PostgreSQL para casteo seguro
    const colTypesRows = await prisma.$queryRaw`
      SELECT table_name, column_name, data_type, udt_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
    `;
    const typeMap = new Map();
    for (const r of colTypesRows) {
      let pgCast = r.udt_name;
      if (r.data_type === 'USER-DEFINED') pgCast = `"${r.udt_name}"`;
      else if (r.udt_name === 'int4') pgCast = 'integer';
      else if (r.udt_name === 'int8') pgCast = 'bigint';
      else if (r.udt_name === 'bool') pgCast = 'boolean';
      else if (r.udt_name === 'numeric') pgCast = 'numeric';
      else if (r.udt_name === 'timestamp') pgCast = 'timestamp';
      else if (r.udt_name === 'timestamptz') pgCast = 'timestamptz';
      else if (r.udt_name === 'jsonb') pgCast = 'jsonb';
      else if (r.udt_name === 'json') pgCast = 'json';
      else pgCast = 'text';
      typeMap.set(`${r.table_name}.${r.column_name}`, pgCast);
    }

    await prisma.$transaction(
      async (tx) => {
        // Preservar sesiones locales activas para no desconectar al usuario en localhost
        const sesionesLocales = await tx.sesion.findMany();

        // Limpiar tablas de negocio en orden inverso de FK (manteniendo integridad)
        const tablesToClear = INSERT_ORDER.filter((t) => blocks.has(t) && t !== 'Sesion')
          .map((t) => `"${t}"`)
          .join(', ');
        await tx.$executeRawUnsafe(`TRUNCATE TABLE ${tablesToClear} RESTART IDENTITY CASCADE`);

        for (const tableName of INSERT_ORDER) {
          const block = blocks.get(tableName);
          if (!block || block.rows.length === 0) continue;

          const quotedCols = block.columns.map((c) => `"${c}"`).join(', ');
          const placeholders = block.columns
            .map((c, idx) => {
              const cast = typeMap.get(`${tableName}.${c}`) || 'text';
              return `$${idx + 1}::${cast}`;
            })
            .join(', ');

          const conflictClause = tableName === 'Sesion' ? ' ON CONFLICT DO NOTHING' : '';
          const sql = `INSERT INTO public."${tableName}" (${quotedCols}) VALUES (${placeholders})${conflictClause}`;

          for (const row of block.rows) {
            await tx.$executeRawUnsafe(sql, ...row);
          }
          console.log(`  ✅ ${tableName}: ${block.rows.length} filas restauradas`);
        }

        // Re-asegurar sesiones locales cuyo usuario siga existiendo
        for (const s of sesionesLocales) {
          await tx.sesion.upsert({
            where: { token: s.token },
            update: {},
            create: {
              id: s.id,
              token: s.token,
              usuarioId: s.usuarioId,
              userAgent: s.userAgent,
              ipAddress: s.ipAddress,
              expiresAt: s.expiresAt,
            },
          }).catch(() => {});
        }
      },
      { timeout: 120000, maxWait: 15000 }
    );

    console.log('\n🎉 Restauración completada con éxito en una transacción atómica.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('❌ Error durante la restauración (rollback aplicado):', err);
  process.exit(1);
});
