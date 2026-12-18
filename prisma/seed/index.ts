import type { Account, User } from '@/generated/prisma/client'
import { PrismaClient } from '@/generated/prisma/client'
import {
  EmissionFactorBase,
  EmissionFactorStatus,
  Import,
  Level,
  Role,
  StudyRole,
  SubPost,
  Unit,
  UserStatus,
} from '@/generated/prisma/enums'
import { signPassword } from '@/lib/utils/auth'
import { getAllowedLevels } from '@/utils/study'
import { faker } from '@faker-js/faker'
import { createPrismaMariaDbAdapter } from '../../src/db/prismaMariaDbAdapter'

import { Command } from 'commander'
import { createCountGoldenStudy } from './countGoldenStudy'
import { createRealStudy } from './study'

const program = new Command()

/** Roles used by Count accounts. */
const CUT_SEED_ROLES = [Role.ADMIN, Role.DEFAULT] as const

type userAndAccountsAndOrganizationVersion = {
  user: User
  accounts: {
    account: Account
    organizationVersion: { organizationId: string | null }
  }[]
}

const adapter = createPrismaMariaDbAdapter()

const prisma = new PrismaClient({
  adapter,
}) as PrismaClient

const users = async () => {
  await prisma.emissionFactorPartMetaData.deleteMany()
  await prisma.emissionFactorPart.deleteMany()
  await prisma.emissionFactorMetaData.deleteMany()
  await prisma.emissionFactorVersion.deleteMany()
  await prisma.emissionFactorSubPost.deleteMany()
  await prisma.emissionFactor.deleteMany()

  await prisma.userOnStudy.deleteMany()
  await prisma.studyEmissionFactorVersion.deleteMany()

  await prisma.openingHours.deleteMany()
  await prisma.situation.deleteMany()
  await prisma.studySite.deleteMany()
  await prisma.study.deleteMany()

  await prisma.emissionFactorImportVersion.deleteMany()

  await prisma.site.deleteMany()
  await prisma.userApplicationSettings.deleteMany()
  await prisma.account.deleteMany()

  await prisma.user.deleteMany()

  await prisma.organizationVersion.deleteMany()
  await prisma.organization.deleteMany()

  await prisma.cnc.deleteMany()

  await prisma.cnc.create({
    data: {
      cncCode: '1321',
      nom: 'PATHE',
      codeInsee: '75102',
      commune: 'Paris 2e Arrondissement',
      ecrans: 21,
    },
  })

  await prisma.cnc.create({
    data: {
      cncCode: '5678',
      nom: 'Cinéma e2e nouveau',
      codeInsee: '75001',
      commune: 'Paris',
      ecrans: 5,
    },
  })

  await prisma.cnc.create({
    data: {
      cncCode: '5699',
      nom: 'Cinéma e2e inscription dupliquée',
      codeInsee: '75003',
      commune: 'Paris',
      ecrans: 3,
    },
  })

  const unOnboardedOrganization = await prisma.organization.create({
    data: {
      name: faker.company.name(),
      wordpressId: faker.finance.accountNumber(14),
    },
  })

  const unOnboardedOrganizationVersion = await prisma.organizationVersion.create({
    data: {
      isCR: false,
      onboarded: false,
      organizationId: unOnboardedOrganization.id,
    },
  })

  const onboardingPassword = await signPassword('onboarding1234')
  const onboarding = await prisma.user.create({
    data: {
      email: 'onboarding@yopmail.com',
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      password: onboardingPassword,
      level: Level.Initial,
    },
  })

  await prisma.account.create({
    data: {
      organizationVersionId: unOnboardedOrganizationVersion.id,
      role: Role.DEFAULT,
      userId: onboarding.id,
      status: UserStatus.IMPORTED,
    },
  })
  const onboardingNotTrained = await prisma.user.create({
    data: {
      email: 'onboardingnottrained@yopmail.com',
      password: onboardingPassword,
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
    },
  })

  await prisma.account.create({
    data: {
      organizationVersionId: unOnboardedOrganizationVersion.id,
      role: Role.DEFAULT,
      userId: onboardingNotTrained.id,
      status: UserStatus.IMPORTED,
    },
  })

  const clientLessOrganization = await prisma.organization.create({
    data: {
      name: faker.company.name(),
      wordpressId: faker.finance.accountNumber(14),
    },
  })

  const clientLessOrganizationVersion = await prisma.organizationVersion.create({
    data: {
      isCR: true,
      onboarded: true,
      organizationId: clientLessOrganization.id,
    },
  })

  const clientLessUser = await prisma.user.create({
    data: {
      email: 'clientless@yopmail.com',
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      password: await signPassword(`client1234`),
      level: Level.Initial,
    },
  })

  await prisma.account.create({
    data: {
      organizationVersionId: clientLessOrganizationVersion.id,
      role: Role.DEFAULT,
      userId: clientLessUser.id,
      status: UserStatus.ACTIVE,
    },
  })

  const noOrganizationUser = await prisma.user.create({
    data: {
      email: 'no-organization@yopmail.com',
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      password: await signPassword('no-organization'),
      level: Level.Initial,
    },
  })

  await prisma.account.create({
    data: {
      role: Role.DEFAULT,
      userId: noOrganizationUser.id,
      status: UserStatus.ACTIVE,
    },
  })

  const organizationVersionCutSignup = await prisma.organizationVersion.create({
    data: {
      organizationId: (
        await prisma.organization.create({
          data: {
            name: faker.company.name(),
            wordpressId: '1234567891234',
          },
        })
      ).id,
    },
  })

  await prisma.account.create({
    data: {
      organizationVersionId: organizationVersionCutSignup.id,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      userId: (
        await prisma.user.create({
          data: {
            email: 'admin-test@yopmail.com',
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            password: await signPassword('admin-test'),
          },
        })
      ).id,
    },
  })

  const organizations = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.organization.create({
        data: {
          name: faker.company.name(),
          wordpressId: faker.finance.accountNumber(14),
        },
      }),
    ),
  )

  const organizationVersions = await Promise.all(
    organizations.map((organization, index) =>
      prisma.organizationVersion.create({
        data: {
          organizationId: organization.id,
          isCR: index % 2 === 1,
          onboarded: true,
        },
      }),
    ),
  )

  const crOrganizationVersions = organizationVersions.filter((organization) => organization.isCR)
  const regularOrganizationVersions = organizationVersions.filter((organization) => !organization.isCR)

  const cutOrganizationVersions = regularOrganizationVersions

  const childOrganizations = await Promise.all(
    Array.from({ length: 50 }).map(() =>
      prisma.organization.create({
        data: {
          name: faker.company.name(),
        },
      }),
    ),
  )

  await Promise.all([
    prisma.emissionFactor.create({
      data: {
        importedFrom: Import.Manual,
        status: EmissionFactorStatus.Valid,
        totalCo2: 111,
        completeness: 4,
        reliability: 5,
        technicalRepresentativeness: 5,
        temporalRepresentativeness: 5,
        importedId: '1',
        unit: Unit.KG,
        isMonetary: false,
        subPosts: { create: [{ subPost: SubPost.Achats }] },
        metaData: {
          create: {
            language: 'fr',
            title: 'FE Test 1',
          },
        },
      },
    }),
    prisma.emissionFactor.create({
      data: {
        importedFrom: Import.Manual,
        status: EmissionFactorStatus.Valid,
        totalCo2: 123,
        geographicRepresentativeness: 3,
        completeness: 1,
        reliability: 5,
        technicalRepresentativeness: 5,
        temporalRepresentativeness: 5,
        importedId: '2',
        unit: Unit.KG_DRY_MATTER,
        isMonetary: false,
        subPosts: { create: [{ subPost: SubPost.Achats }] },
        metaData: {
          create: {
            language: 'fr',
            title: 'FE Test 2',
          },
        },
      },
    }),
    prisma.emissionFactor.create({
      data: {
        importedFrom: Import.Manual,
        status: EmissionFactorStatus.Archived,
        totalCo2: 42,
        geographicRepresentativeness: 4,
        technicalRepresentativeness: 5,
        temporalRepresentativeness: 5,
        completeness: 2,
        reliability: 3,
        importedId: '3',
        unit: Unit.CAR_KM,
        isMonetary: false,
        subPosts: { create: [{ subPost: SubPost.Achats }] },
        organizationId: regularOrganizationVersions[0]?.organizationId,
        metaData: {
          create: {
            language: 'fr',
            title: 'FE Test Archived',
          },
        },
      },
    }),
  ])

  await prisma.organizationVersion.createMany({
    data: childOrganizations.map((childOrganization) => ({
      parentId: faker.helpers.arrayElement(crOrganizationVersions).id,
      organizationId: childOrganization.id,
      isCR: false,
      onboarded: true,
    })),
  })

  const cncRecord = await prisma.cnc.findUnique({ where: { cncCode: '1321' } })

  const sites = await Promise.all(
    [...organizations, ...childOrganizations].flatMap((organization) => {
      const sitesNumber = faker.number.int({ min: 1, max: 5 })
      return Array.from({ length: sitesNumber }).map(() =>
        prisma.site.create({
          data: {
            name: faker.commerce.department(),
            etp: faker.number.int({ min: 1, max: 100 }),
            ca: Math.round(faker.number.float({ min: 100_000, max: 1_000_000_000 })) / 100,
            organizationId: organization.id,
          },
        }),
      )
    }),
  )

  if (cncRecord && regularOrganizationVersions[0]) {
    // Every site on the default CUT org must have CNC data so e2e can pick any site when creating a study.
    await prisma.site.updateMany({
      where: { organizationId: regularOrganizationVersions[0].organizationId },
      data: { cncId: cncRecord.id },
    })
  }

  const levels = Object.keys(Level)

  const toUserWithAccounts = async (
    email: string,
    role: Role,
    organizationVersionId: string,
    level: Level,
    password: string,
  ): Promise<userAndAccountsAndOrganizationVersion> => {
    const user = await prisma.user.create({
      data: {
        email,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        password: await signPassword(password),
        level,
      },
    })
    const account = await prisma.account.create({
      data: {
        organizationVersionId,
        role,
        userId: user.id,
        status: UserStatus.ACTIVE,
      },
    })
    if (!account.organizationVersionId) {
      return { user, accounts: [{ account, organizationVersion: { organizationId: null } }] }
    }
    const organizationVersion = await prisma.organizationVersion.findFirst({
      where: { id: account.organizationVersionId },
    })
    if (!organizationVersion) {
      return { user, accounts: [{ account, organizationVersion: { organizationId: null } }] }
    }
    return { user, accounts: [{ account, organizationVersion }] }
  }

  const usersWithAccounts = await Promise.all(
    CUT_SEED_ROLES.flatMap((role) =>
      Array.from({ length: 2 }).map((_, index) =>
        toUserWithAccounts(
          `${role.toLocaleLowerCase()}-${index}@yopmail.com`,
          role,
          cutOrganizationVersions[index % cutOrganizationVersions.length].id,
          levels[index % levels.length] as Level,
          `${role.toLocaleLowerCase()}-${index}`,
        ),
      ),
    ),
  )

  await toUserWithAccounts(
    'super-admin-0@yopmail.com',
    Role.SUPER_ADMIN,
    cutOrganizationVersions[0].id,
    Level.Advanced,
    'super-admin-0',
  )

  await prisma.account.create({
    data: {
      organizationVersionId: regularOrganizationVersions[1].id,
      role: Role.DEFAULT,
      status: UserStatus.ACTIVE,
      userId: (
        await prisma.user.create({
          data: {
            email: 'untrained@yopmail.com',
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            password: await signPassword('untrained'),
          },
        })
      ).id,
    },
  })

  await prisma.user
    .create({
      data: {
        email: 'imported@yopmail.com',
        firstName: 'User',
        lastName: 'Imported',
        level: Level.Initial,
      },
    })
    .then(async (user) => {
      await prisma.account.create({
        data: {
          organizationVersionId: regularOrganizationVersions[0].id,
          role: Role.DEFAULT,
          userId: user.id,
          status: UserStatus.IMPORTED,
        },
      })
    })

  const creator = faker.helpers.arrayElement(
    usersWithAccounts.filter((userWithAccount) => userWithAccount.accounts[0].account.status === UserStatus.ACTIVE),
  )
  const studies = await Promise.all(
    Array.from({ length: 20 }).map(() => {
      const organizationVersionSites = sites.filter(
        (site) => site.organizationId === creator.accounts[0].organizationVersion.organizationId,
      )
      return prisma.study.create({
        include: { sites: true },
        data: {
          createdById: creator.accounts[0].account.id,
          ownerAccountId: creator.accounts[0].account.id,
          startDate: new Date(),
          endDate: faker.date.future(),
          isPublic: faker.datatype.boolean(),
          level: faker.helpers.arrayElement(getAllowedLevels(creator.user.level)),
          name: faker.lorem.words({ min: 2, max: 5 }),
          organizationVersionId: creator.accounts[0].account.organizationVersionId as string,
          sites: {
            createMany: {
              data: faker.helpers
                .arrayElements(organizationVersionSites, { min: 1, max: organizationVersionSites.length })
                .map((site) => ({
                  siteId: site.id,
                  etp: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 100 })) || site.etp,
                  ca:
                    faker.helpers.maybe(
                      () => Math.round(faker.number.float({ min: 100_000, max: 1_000_000_000 })) / 100,
                    ) || site.ca,
                })),
            },
          },
          allowedUsers: {
            create: { role: StudyRole.Validator, accountId: creator.accounts[0].account.id },
          },
        },
      })
    }),
  )

  const defaultUserWithAccount = usersWithAccounts.find(
    (userWithAccount) => userWithAccount.user.email === 'default-0@yopmail.com',
  ) as userAndAccountsAndOrganizationVersion
  const readerWithAccount = usersWithAccounts.find(
    (userWithAccount) => userWithAccount.user.email === 'default-1@yopmail.com',
  ) as userAndAccountsAndOrganizationVersion
  const editorWithAccount = usersWithAccounts.find(
    (userWithAccount) => userWithAccount.user.email === 'admin-1@yopmail.com',
  ) as userAndAccountsAndOrganizationVersion

  if (!defaultUserWithAccount.accounts[0].account.organizationVersionId) {
    return null
  }
  const defaultUserWithAccountOrganizationVersion = await prisma.organizationVersion.findFirst({
    where: { id: defaultUserWithAccount.accounts[0].account.organizationVersionId },
  })
  if (!defaultUserWithAccountOrganizationVersion) {
    return null
  }
  const organizationVersionSites = sites.filter(
    (site) => site.organizationId === defaultUserWithAccountOrganizationVersion.organizationId,
  )

  const cutAdminWithAccount = usersWithAccounts.find(
    (userWithAccount) => userWithAccount.user.email === 'admin-0@yopmail.com',
  ) as userAndAccountsAndOrganizationVersion
  const cutAdminAccount = cutAdminWithAccount.accounts[0]
  const cutAdminSites = sites.filter(
    (site) => site.organizationId === cutAdminAccount.organizationVersion.organizationId,
  )

  // e2e emission factor
  await prisma.emissionFactor.create({
    data: {
      importedFrom: Import.Manual,
      status: EmissionFactorStatus.Valid,
      totalCo2: 81,
      geographicRepresentativeness: 5,
      completeness: 5,
      reliability: 5,
      technicalRepresentativeness: 5,
      temporalRepresentativeness: 5,
      importedId: '4',
      unit: Unit.GWH,
      isMonetary: false,
      source: 'Magic',
      base: EmissionFactorBase.LocationBased,
      subPosts: { create: [{ subPost: SubPost.Energie }] },
      organizationId: defaultUserWithAccount.accounts[0].organizationVersion.organizationId,
      emissionFactorParts: {
        create: [
          {
            co2f: 1,
            ch4f: 2,
            ch4b: 3,
            n2o: 4,
            co2b: 5,
            sf6: 6,
            hfc: 7,
            pfc: 8,
            otherGES: 9,
            type: 'Amont',
            totalCo2: 45,
            createdAt: new Date('2025-01-01 07:00:00.00'),
            metaData: {
              create: {
                language: 'fr',
                title: 'My first part',
              },
            },
          },
          {
            co2f: 2,
            ch4f: 3,
            ch4b: 4,
            n2o: 5,
            co2b: 6,
            sf6: 7,
            hfc: 8,
            pfc: 9,
            otherGES: 10,
            type: 'Combustion',
            totalCo2: 54,
            createdAt: new Date('2025-01-01 08:00:00.00'),
            metaData: {
              create: {
                language: 'fr',
                title: 'My second part',
              },
            },
          },
        ],
      },
      metaData: {
        create: {
          language: 'fr',
          title: 'My FE to edit',
        },
      },
    },
  })

  studies.push(
    await prisma.study.create({
      include: { sites: true },
      data: {
        name: 'Étude collègue e2e',
        createdById: defaultUserWithAccount.accounts[0].account.id,
        ownerAccountId: defaultUserWithAccount.accounts[0].account.id,
        startDate: new Date(),
        endDate: faker.date.future(),
        isPublic: true,
        level: Level.Initial,
        organizationVersionId: defaultUserWithAccount.accounts[0].account.organizationVersionId as string,
        sites: {
          createMany: {
            data: faker.helpers
              .arrayElements(organizationVersionSites, { min: 1, max: organizationVersionSites.length })
              .map((site) => ({
                siteId: site.id,
                etp: site.etp,
                ca: site.ca,
              })),
          },
        },
        allowedUsers: {
          create: { role: StudyRole.Validator, accountId: defaultUserWithAccount.accounts[0].account.id },
        },
      },
    }),
  )

  studies.push(
    await prisma.study.create({
      include: { sites: true },
      data: {
        id: '88c93e88-7c80-4be4-905b-f0bbd2ccc779',
        createdById: defaultUserWithAccount.accounts[0].account.id,
        ownerAccountId: defaultUserWithAccount.accounts[0].account.id,
        startDate: new Date(),
        endDate: faker.date.future(),
        isPublic: false,
        level: faker.helpers.enumValue(Level),
        name: faker.lorem.words({ min: 2, max: 5 }),
        organizationVersionId: defaultUserWithAccount.accounts[0].account.organizationVersionId as string,
        sites: {
          createMany: {
            data: faker.helpers
              .arrayElements(organizationVersionSites, { min: 1, max: organizationVersionSites.length })
              .map((site) => ({
                siteId: site.id,
                etp: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 100 })) || site.etp,
                ca:
                  faker.helpers.maybe(
                    () => Math.round(faker.number.float({ min: 100_000, max: 1_000_000_000 })) / 100,
                  ) || site.ca,
              })),
          },
        },
        allowedUsers: {
          createMany: {
            data: [
              { role: StudyRole.Validator, accountId: defaultUserWithAccount.accounts[0].account.id },
              { role: StudyRole.Reader, accountId: readerWithAccount.accounts[0].account.id },
              { role: StudyRole.Editor, accountId: editorWithAccount.accounts[0].account.id },
            ],
          },
        },
      },
    }),
  )

  studies.push(
    await prisma.study.create({
      include: { sites: true },
      data: {
        id: '88c93e88-7c80-4be4-905b-f0bbd2ccc840',
        createdById: cutAdminAccount.account.id,
        ownerAccountId: cutAdminAccount.account.id,
        startDate: new Date(),
        endDate: faker.date.future(),
        isPublic: false,
        level: Level.Initial,
        name: 'Study to delete',
        simplified: true,
        organizationVersionId: cutAdminAccount.account.organizationVersionId as string,
        sites: {
          createMany: {
            data: faker.helpers
              .arrayElements(cutAdminSites, { min: 1, max: Math.max(1, cutAdminSites.length) })
              .map((site) => ({
                siteId: site.id,
                etp: faker.helpers.maybe(() => faker.number.int({ min: 1, max: 100 })) || site.etp,
                ca:
                  faker.helpers.maybe(
                    () => Math.round(faker.number.float({ min: 100_000, max: 1_000_000_000 })) / 100,
                  ) || site.ca,
              })),
          },
        },
        allowedUsers: {
          createMany: {
            data: [{ role: StudyRole.Validator, accountId: cutAdminAccount.account.id }],
          },
        },
      },
    }),
  )

  await createRealStudy(prisma, defaultUserWithAccount.accounts[0].account)
  await createCountGoldenStudy(prisma)
}

const SEED_LOCK_NAME = 'count_seed'

const main = async () => {
  // Cypress (and parallel local runs) can seed concurrently against count_test.
  // Serialize the wipe+seed so we never hit unique constraint races on users.email.
  await prisma.$executeRaw`SELECT GET_LOCK(${SEED_LOCK_NAME}, 300)`
  try {
    await users()
  } finally {
    await prisma.$executeRaw`SELECT RELEASE_LOCK(${SEED_LOCK_NAME})`
  }
}

program.name('seed database').description('Clear and seed the database').version('1.0.0').parse(process.argv)

const nodeEnv = process.env.NODE_ENV ?? 'development'

if (nodeEnv === 'development' || nodeEnv === 'test') {
  main()
    .then(async () => {
      await prisma.$disconnect()
    })
    .catch(async (e) => {
      console.error(e)
      await prisma.$disconnect()
      process.exit(1)
    })
}
