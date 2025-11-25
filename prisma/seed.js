import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {
  // Roles
  const admin = await prisma.roles.upsert({
    where: { nombre: 'Administrador' },
    update: {},
    create: { nombre: 'Administrador', descripcion: 'Acceso total' }
  });
  const prof = await prisma.roles.upsert({
    where: { nombre: 'Profesional' },
    update: {},
    create: { nombre: 'Profesional', descripcion: 'Operaciones' }
  });
  await prisma.roles.upsert({
    where: { nombre: 'Invitado' },
    update: {},
    create: { nombre: 'Invitado', descripcion: 'Lectura' }
  });

  // Usuarios
  const hashAdmin = await bcrypt.hash('NMA_admin_123', 10);
  await prisma.usuarios.upsert({
    where: { email: 'admin@nma.cl' },
    update: {},
    create: {
      email: 'admin@nma.cl',
      nombre: 'Admin',
      password_hash: hashAdmin,
      role_id: admin.id,
      estado: true
    }
  });

  const hashProf = await bcrypt.hash('NMA_prof_123', 10);
  await prisma.usuarios.upsert({
    where: { email: 'ana@nma.cl' },
    update: {},
    create: {
      email: 'ana@nma.cl',
      nombre: 'Ana Díaz',
      password_hash: hashProf,
      role_id: prof.id,
      estado: true
    }
  });

  // Clientes
  await prisma.clientes.upsert({
    where: { rut: '76.543.210-1' },
    update: {},
    create: { rut: '76.543.210-1', razon_social: 'Empresa A', estado: true }
  });
  await prisma.clientes.upsert({
    where: { rut: '12.345.678-9' },
    update: {},
    create: { rut: '12.345.678-9', razon_social: 'Servicios B', estado: false }
  });

  // Profesionales
  await prisma.profesionales.upsert({
    where: { rut: '11.111.111-1' },
    update: {},
    create: { rut: '11.111.111-1', nombre: 'Juan Pérez', estado: true }
  });
  await prisma.profesionales.upsert({
    where: { rut: '22.222.222-2' },
    update: {},
    create: { rut: '22.222.222-2', nombre: 'Ana Díaz', estado: true }
  });

    //CONFIGURACION
    await prisma.config.upsert({
    where: { key: "app_name" },
    update: {},
    create: { key: "app_name", value: "NoMasAccidentes" }
    });
    await prisma.config.upsert({
    where: { key: "cors_origins" },
    update: {},
    create: { key: "cors_origins", value: ["http://localhost:5173"] }
    });
    await prisma.config.upsert({
    where: { key: "password_policy" },
    update: {},
    create: { key: "password_policy", value: { minLength: 8, requireUpper: true, requireNumber: true, requireSymbol: false } }
    });
    await prisma.config.upsert({
    where: { key: "features" },
    update: {},
    create: { key: "features", value: { maintenanceMode: false, allowUserSelfRegister: false } }
    });


  console.log('✅ Seed OK');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
