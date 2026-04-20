import prisma from '@src/config/prisma';

async function seedNotifications() {
    const user = await prisma.user.findFirst();

    if (!user) {
        console.warn('No user found in database. Skipping notification seed.');
        return;
    }

    const now = new Date();
    const notifications = [
        {
            userId: user.id,
            notificationType: 'quiz_result',
            title: 'Kết quả bài kiểm tra đã có',
            message: 'Bạn đã hoàn thành bài kiểm tra Toán - đạt 85%.',
            actionUrl: '/app/quizz/result',
            isRead: true,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 1),
        },
        {
            userId: user.id,
            notificationType: 'quiz_result',
            title: 'Bài kiểm tra Tiếng Anh đã xong',
            message: 'Bài kiểm tra Tiếng Anh của bạn đã được chấm.',
            actionUrl: '/app/quizz/result',
            isRead: true,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2),
        },
        {
            userId: user.id,
            notificationType: 'quiz_result',
            title: 'Bài kiểm tra Lịch sử hoàn thành',
            message: 'Bạn đạt 78% trong bài kiểm tra Lịch sử.',
            actionUrl: '/app/quizz/result',
            isRead: true,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 3),
        },
        {
            userId: user.id,
            notificationType: 'system_alert',
            title: 'Bảo trì hệ thống',
            message: 'Hệ thống sẽ bảo trì từ 2:00 đến 3:00 sáng mai.',
            actionUrl: '/app/maintenance',
            isRead: true,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 4),
        },
        {
            userId: user.id,
            notificationType: 'system_alert',
            title: 'Cập nhật mới',
            message:
                'Phiên bản mới của ứng dụng đã có, hãy cập nhật để trải nghiệm.',
            actionUrl: '/app/update',
            isRead: true,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 5),
        },
        {
            userId: user.id,
            notificationType: 'quiz_result',
            title: 'Kết quả bài kiểm tra sắp có',
            message: 'Bài kiểm tra Hóa học hiện đang chờ chấm điểm.',
            actionUrl: '/app/quizz',
            isRead: false,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 4),
        },
        {
            userId: user.id,
            notificationType: 'quiz_result',
            title: 'Kết quả Toán sẽ có trong 1 giờ nữa',
            message: 'Bài kiểm tra Toán đang trong quá trình chấm.',
            actionUrl: '/app/quizz',
            isRead: false,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 3),
        },
        {
            userId: user.id,
            notificationType: 'system_alert',
            title: 'Khuyến mãi tháng này',
            message: 'Mua gói học 6 tháng nhận thêm 20% credits.',
            actionUrl: '/app/price',
            isRead: false,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2),
        },
        {
            userId: user.id,
            notificationType: 'system_alert',
            title: 'Sự kiện mới đã bắt đầu',
            message: 'Tham gia thử thách học tập tuần này để nhận quà.',
            actionUrl: '/app/events',
            isRead: false,
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 1),
        },
        {
            userId: user.id,
            notificationType: 'quiz_result',
            title: 'Bài kiểm tra Lý đã có điểm',
            message: 'Bạn đạt 92% trong bài kiểm tra Vật lý.',
            actionUrl: '/app/quizz/result',
            isRead: false,
            createdAt: now,
        },
    ];

    await prisma.notification.createMany({
        data: notifications,
        skipDuplicates: true,
    });

    console.log('Seed notifications completed!');
}

seedNotifications()
    .catch((err) => {
        console.error('Error seeding notifications:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
