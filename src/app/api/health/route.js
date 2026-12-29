import { NextResponse } from 'next/server.js';
import { connectDB, isDatabaseConnected, getDatabaseError } from '../../../lib/db.js';
import { isEmailConfigured } from '../../../lib/mailer.js';
import { checkRateLimit } from '../../../lib/security.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const rateLimitResponse = checkRateLimit(request, {
    keyPrefix: 'health',
    max: 120,
  });
  if (rateLimitResponse) return rateLimitResponse;

  await connectDB();
  const dbConnected = isDatabaseConnected();

  return NextResponse.json(
    {
      status: 'ok',
      service: 'Paradox Packers and Movers API',
      database: dbConnected ? 'connected' : 'disconnected',
      databaseError: dbConnected ? null : getDatabaseError(),
      emailConfigured: isEmailConfigured(),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
