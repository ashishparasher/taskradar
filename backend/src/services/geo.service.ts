import { prisma } from '../config/prisma';
import { NearbyQuery } from '../types';

export const geoService = {
  async findNearbyPins(opts: NearbyQuery) {
    const lat = parseFloat(opts.lat);
    const lng = parseFloat(opts.lng);
    const radius = parseFloat(opts.radius || '5') * 1000; // default 5km in meters
    const limit = parseInt(opts.limit || '20');
    const page = parseInt(opts.page || '1');
    const offset = (page - 1) * limit;

    // Build filters
    let filterSql = `WHERE status = 'ACTIVE'`;
    if (opts.mode) filterSql += ` AND "mode"::text = '${opts.mode}'`;
    if (opts.type) filterSql += ` AND "type"::text = '${opts.type}'`;
    if (opts.category) filterSql += ` AND "category"::text = '${opts.category}'`;
    if (opts.urgent === 'true') filterSql += ` AND "isUrgent" = true`;

    const query = `
      SELECT p.*, 
        u.name as "userName", u."avatarUrl" as "userAvatar", u."reputationScore" as "userReputation", u."aadhaarVerified",
        ST_Distance(
          ST_SetSRID(ST_MakePoint(p.longitude, p.latitude), 4326)::geography,
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
        ) / 1000 as distance_km
      FROM "Pin" p
      JOIN "User" u ON p."userId" = u.id
      ${filterSql}
      AND ST_DWithin(
        ST_SetSRID(ST_MakePoint(p.longitude, p.latitude), 4326)::geography,
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
        ${radius}
      )
      ORDER BY p."isUrgent" DESC, p."bumpedAt" DESC NULLS LAST, distance_km ASC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const countQuery = `
      SELECT COUNT(*) as total
      FROM "Pin"
      ${filterSql}
      AND ST_DWithin(
        ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography,
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
        ${radius}
      )
    `;

    const [pins, countResult]: [any[], any[]] = await Promise.all([
      prisma.$queryRawUnsafe(query) as Promise<any[]>,
      prisma.$queryRawUnsafe(countQuery) as Promise<any[]>,
    ]);

    const total = Number(countResult[0]?.total || 0);

    return {
      pins,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },
};
