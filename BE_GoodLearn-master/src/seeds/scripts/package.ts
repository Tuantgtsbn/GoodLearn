import prisma from '@src/config/prisma';

const listPackages = [
    {
        name: 'Gói cơ bản',
        type: 'FREE',
        isPopular: false,
        price: 0,
        discountPrice: 0,
        unitPrice: 'VND',
        maxCredits: 50,
        maxCreateVideos: 1,
        maxChatMessages: 5,
        maxFlashcards: 1,
        maxVoiceCalls: 1,
        bonusCredits: 0,
        canShareContent: false,
        description: 'Dành cho người mới',
        isActive: true,
    },
    {
        name: 'Gói Học Bá',
        type: 'BASIC',
        isPopular: true,
        price: 300000,
        discountPrice: 0,
        unitPrice: 'VND',
        maxCredits: 300,
        maxCreateVideos: 10,
        maxFlashcards: 10,
        maxVoiceCalls: 10,
        bonusCredits: 0,
        canShareContent: true,
        description: 'Tăng tốc học tập',
        isActive: true,
    },
    {
        name: 'Gói Siêu Cấp',
        type: 'PREMIUM',
        isPopular: false,
        price: 600000,
        discountPrice: 0,
        unitPrice: 'VND',
        maxCredits: 700,
        maxCreateVideos: 30,
        maxFlashcards: 30,
        maxVoiceCalls: 30,
        bonusCredits: 0,
        canShareContent: true,
        description: 'Đỉnh cao trí tuệ',
        isActive: true,
    },
];

async function seedPackages() {
    for (const pkg of listPackages) {
        await prisma.package.upsert({
            where: { type: pkg.type },
            update: pkg,
            create: pkg,
        });
    }
    console.log('Seed packages completed!');
}

seedPackages()
    .catch((e) => {
        console.error('Error seeding packages:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
