import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seedRoutes = [
  { route_id: 'R001', vessel_type: 'Container', fuel_type: 'HFO', year: 2024, ghg_intensity: 91.0, fuel_consumption: 5000, distance: 12000, total_emissions: 4500, is_baseline: true },
  { route_id: 'R002', vessel_type: 'BulkCarrier', fuel_type: 'LNG', year: 2024, ghg_intensity: 88.0, fuel_consumption: 4800, distance: 11500, total_emissions: 4200, is_baseline: false },
  { route_id: 'R003', vessel_type: 'Tanker', fuel_type: 'MGO', year: 2024, ghg_intensity: 93.5, fuel_consumption: 5100, distance: 12500, total_emissions: 4700, is_baseline: false },
  { route_id: 'R004', vessel_type: 'RoRo', fuel_type: 'HFO', year: 2025, ghg_intensity: 89.2, fuel_consumption: 4900, distance: 11800, total_emissions: 4300, is_baseline: false },
  { route_id: 'R005', vessel_type: 'Container', fuel_type: 'LNG', year: 2025, ghg_intensity: 90.5, fuel_consumption: 4950, distance: 11900, total_emissions: 4400, is_baseline: false },
];

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.pool_members.deleteMany();
  await prisma.pools.deleteMany();
  await prisma.bank_entries.deleteMany();
  await prisma.ship_compliance.deleteMany();
  await prisma.routes.deleteMany();

  for (const route of seedRoutes) {
    await prisma.routes.create({ data: route });
  }

  console.log(`Seeded ${seedRoutes.length} routes`);
  console.log('Done!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
