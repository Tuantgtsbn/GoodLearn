import prisma from '@src/config/prisma';

const quizzes = [
    {
        title: 'Lịch sử tỉnh Bắc Ninh - Những kiến thức cơ bản',
        description:
            'Bài kiểm tra trắc nghiệm về lịch sử, văn hóa và địa lý tỉnh Bắc Ninh',
        testCategoryId: '0f48fcfa-aeaf-4d65-9bd1-acb2edb14ed5',
        isOfSystem: true,
        timeLimit: 1200,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 90,
        giftCredits: 15,
        maxAttemptsPerUser: 0,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Câu 1',
                questionText:
                    'Tỉnh Hà Bắc được tách ra thành hai tỉnh Bắc Giang và Bắc Ninh vào năm nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['C'],
                explanation:
                    'Ngày 6/11/1996, Quốc hội khóa IX đã quyết định chia tỉnh Hà Bắc thành hai tỉnh Bắc Giang và Bắc Ninh.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '1994', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '1995', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '1996', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '1997', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 2',
                questionText: 'Biển số xe của tỉnh Bắc Ninh là gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['B'],
                explanation: 'Biển số xe của tỉnh Bắc Ninh là 99.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '98', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '99', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '89', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '88', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 3',
                questionText: 'Bắc Ninh nổi tiếng với làn điệu dân ca nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['A'],
                explanation:
                    'Dân ca Quan họ Bắc Ninh là di sản văn hóa phi vật thể đại diện của nhân loại được UNESCO công nhận.',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Quan họ', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'Chèo', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'Ca trù', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'Hò Huế', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 4',
                questionText:
                    'Đền Đô (Cổ Pháp Điện) thờ vị vua nào của triều Lý?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['B'],
                explanation:
                    'Đền Đô thờ 8 vị vua nhà Lý: Lý Thái Tổ, Lý Thái Tông, Lý Thánh Tông, Lý Nhân Tông, Lý Thần Tông, Lý Anh Tông, Lý Cao Tông và Lý Huệ Tông.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Chỉ thờ Lý Thái Tổ',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: '8 vị vua nhà Lý',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Lý Thường Kiệt',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Lý Nam Đế',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 5',
                questionText: 'Lý Thái Tổ (Lý Công Uẩn) sinh tại đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['C'],
                explanation:
                    'Lý Công Uẩn sinh tại làng Cổ Pháp, huyện Tiên Sơn, phủ Từ Sơn (nay thuộc thị xã Từ Sơn, tỉnh Bắc Ninh).',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Hà Nội', optionOrder: 1 },
                    {
                        optionLabel: 'B',
                        optionText: 'Ninh Bình',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Từ Sơn, Bắc Ninh',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Nam Định',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 6',
                questionText: 'Lễ hội Lim được tổ chức vào dịp nào trong năm?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['A'],
                explanation:
                    'Lễ hội Lim được tổ chức vào ngày 13 tháng Giêng âm lịch hàng năm tại huyện Tiên Du, Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Ngày 13 tháng Giêng âm lịch',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Ngày 10 tháng 3 âm lịch',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Ngày 5 tháng 5 âm lịch',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Ngày 15 tháng 8 âm lịch',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 7',
                questionText:
                    'Tranh dân gian Đông Hồ nổi tiếng xuất xứ từ đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['B'],
                explanation:
                    'Tranh Đông Hồ xuất xứ từ làng Đông Hồ (làng Mái), xã Song Hồ, huyện Thuận Thành, tỉnh Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Làng Bát Tràng, Hà Nội',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Làng Đông Hồ, Thuận Thành, Bắc Ninh',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Làng Sình, Huế',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Làng Kim Hoàng, Hà Tây',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 8',
                questionText: 'Đền Bà Chúa Kho tọa lạc tại đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['A'],
                explanation:
                    'Đền Bà Chúa Kho tọa lạc trên núi Kho, phường Võ Cường, thành phố Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thành phố Bắc Ninh',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Thị xã Từ Sơn',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Thuận Thành',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Quế Võ',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 9',
                questionText:
                    'Bắc Ninh là tỉnh thuộc vùng kinh tế trọng điểm nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['C'],
                explanation:
                    'Bắc Ninh thuộc vùng kinh tế trọng điểm Bắc Bộ, nằm trong tam giác kinh tế Hà Nội - Hải Phòng - Quảng Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Vùng kinh tế Trung Bộ',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Vùng kinh tế Nam Bộ',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Vùng kinh tế trọng điểm Bắc Bộ',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Vùng kinh tế Tây Nguyên',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 10',
                questionText:
                    'Làng nghề nào ở Bắc Ninh nổi tiếng với sản phẩm đúc đồng?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['B'],
                explanation:
                    'Làng Đại Bái (làng Bát) thuộc huyện Gia Bình nổi tiếng với nghề đúc đồng truyền thống.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Làng Đông Hồ',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Làng Đại Bái',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Làng Phù Lãng',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Làng Đình Bảng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 11',
                questionText: 'Làng gốm Phù Lãng thuộc huyện nào của Bắc Ninh?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 11,
                correctAnswer: ['A'],
                explanation:
                    'Làng gốm Phù Lãng thuộc xã Phù Lãng, huyện Quế Võ, tỉnh Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Huyện Quế Võ',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Huyện Thuận Thành',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Tiên Du',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Gia Bình',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 12',
                questionText: 'Thành cổ Bắc Ninh được xây dựng vào năm nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 12,
                correctAnswer: ['C'],
                explanation:
                    'Thành Bắc Ninh được xây dựng năm 1805 dưới thời vua Gia Long nhà Nguyễn.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '1789', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '1802', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '1805', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '1820', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 13',
                questionText:
                    'Bắc Ninh có bao nhiêu đơn vị hành chính cấp huyện?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 13,
                correctAnswer: ['B'],
                explanation:
                    'Bắc Ninh có 8 đơn vị hành chính cấp huyện: 1 thành phố, 2 thị xã và 5 huyện.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '6', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '8', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '10', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '7', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 14',
                questionText:
                    'Ai là trạng nguyên trẻ tuổi nhất trong lịch sử khoa cử Việt Nam, quê ở Bắc Ninh?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 14,
                correctAnswer: ['A'],
                explanation:
                    'Nguyễn Hiền đỗ trạng nguyên năm 13 tuổi, quê ở làng Dương A, huyện Nam Chân (nay thuộc tỉnh Nam Định), nhưng Nguyễn Đăng Đạo - trạng nguyên quê ở Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Nguyễn Đăng Đạo',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Lương Thế Vinh',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Lê Quý Đôn',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Nguyễn Bỉnh Khiêm',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 15',
                questionText:
                    'Chùa Phật Tích (Vạn Phúc Tự) thuộc huyện nào của Bắc Ninh?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 15,
                correctAnswer: ['C'],
                explanation:
                    'Chùa Phật Tích thuộc xã Phật Tích, huyện Tiên Du, tỉnh Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Huyện Thuận Thành',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Huyện Gia Bình',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Tiên Du',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Yên Phong',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 16',
                questionText:
                    'Tượng Phật A Di Đà bằng đá ở chùa Phật Tích được tạc vào thời kỳ nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 16,
                correctAnswer: ['B'],
                explanation:
                    'Tượng Phật A Di Đà bằng đá ở chùa Phật Tích được tạc vào thời Lý (thế kỷ 11).',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thời Trần',
                        optionOrder: 1,
                    },
                    { optionLabel: 'B', optionText: 'Thời Lý', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'Thời Lê', optionOrder: 3 },
                    {
                        optionLabel: 'D',
                        optionText: 'Thời Nguyễn',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 17',
                questionText: 'Bắc Ninh giáp với tỉnh/thành phố nào sau đây?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 17,
                correctAnswer: ['A'],
                explanation:
                    'Bắc Ninh giáp với Hà Nội, Bắc Giang, Hưng Yên và Hải Dương.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Hà Nội, Bắc Giang, Hưng Yên, Hải Dương',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Hà Nội, Nam Định, Thái Bình',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Vĩnh Phúc, Phú Thọ, Hòa Bình',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Quảng Ninh, Lạng Sơn, Cao Bằng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 18',
                questionText:
                    'Khu di tích nào ở Bắc Ninh được UNESCO công nhận là Di sản văn hóa phi vật thể?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 18,
                correctAnswer: ['C'],
                explanation:
                    'Dân ca Quan họ Bắc Ninh được UNESCO công nhận là Di sản văn hóa phi vật thể đại diện của nhân loại năm 2009.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Chùa Phật Tích',
                        optionOrder: 1,
                    },
                    { optionLabel: 'B', optionText: 'Đền Đô', optionOrder: 2 },
                    {
                        optionLabel: 'C',
                        optionText: 'Dân ca Quan họ',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Thành cổ Bắc Ninh',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 19',
                questionText:
                    'Đình làng Đình Bảng (Đình Bảng) được xây dựng vào thời kỳ nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 19,
                correctAnswer: ['B'],
                explanation:
                    'Đình Bảng được xây dựng vào thế kỷ 18, thời Hậu Lê, là một trong những ngôi đình đẹp nhất Việt Nam.',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Thời Lý', optionOrder: 1 },
                    {
                        optionLabel: 'B',
                        optionText: 'Thời Hậu Lê',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Thời Tây Sơn',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Thời Nguyễn',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 20',
                questionText: 'Bắc Ninh là quê hương của nhà thơ nào sau đây?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 20,
                correctAnswer: ['A'],
                explanation:
                    "Nguyễn Đăng Tuyển (1924-2009) là nhà thơ quê ở Bắc Ninh, tác giả bài thơ 'Quê hương' nổi tiếng.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Nguyễn Đăng Tuyển',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Xuân Diệu',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Hàn Mặc Tử',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'Tố Hữu', optionOrder: 4 },
                ],
            },
        ],
    },
    {
        title: 'Danh lam thắng cảnh Bắc Ninh & Bắc Giang',
        description:
            'Bài kiểm tra trắc nghiệm về các danh lam thắng cảnh nổi tiếng của hai tỉnh Bắc Ninh và Bắc Giang',
        testCategoryId: '0f48fcfa-aeaf-4d65-9bd1-acb2edb14ed5',
        isOfSystem: true,
        timeLimit: 1200,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 90,
        giftCredits: 15,
        maxAttemptsPerUser: 0,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Câu 1',
                questionText:
                    'Hồ Tây Bắc Ninh nằm ở khu vực nào của thành phố Bắc Ninh?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['B'],
                explanation:
                    'Hồ Tây Bắc Ninh nằm ở khu vực trung tâm thành phố Bắc Ninh, là điểm đến vui chơi giải trí популярный của người dân.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Phía đông thành phố',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Trung tâm thành phố',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Phía nam thành phố',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Phía bắc thành phố',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 2',
                questionText: 'Núi Yên Tử thuộc tỉnh nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['B'],
                explanation:
                    'Núi Yên Tử thuộc xã Thượng Yên Công, thành phố Uông Bí, tỉnh Quảng Ninh, nhưng gần biên giới với Bắc Giang.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Bắc Ninh',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Quảng Ninh',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Bắc Giang',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Hải Dương',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 3',
                questionText:
                    'Khu du lịch nào ở Bắc Giang nổi tiếng với hồ nước lớn?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['A'],
                explanation:
                    'Hồ Cấm Sơn là khu du lịch sinh thái nổi tiếng với hồ nước lớn thuộc huyện Sơn Động, Bắc Giang.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Hồ Cấm Sơn',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Hồ Ba Bể',
                        optionOrder: 2,
                    },
                    { optionLabel: 'C', optionText: 'Hồ Tây', optionOrder: 3 },
                    {
                        optionLabel: 'D',
                        optionText: 'Hồ Đại Lải',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 4',
                questionText:
                    'Chùa Vĩnh Nghiêm (Bắc Giang) là trung tâm của phái Phật giáo nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['C'],
                explanation:
                    'Chùa Vĩnh Nghiêm là trung tâm của phái Trúc Lâm Yên Tử, dòng thiền do Vua Phật Trần Nhân Tông sáng lập.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thiền Tông',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Tịnh Độ Tông',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Trúc Lâm Yên Tử',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Mật Tông',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 5',
                questionText: 'Tây Yên Tử nằm ở huyện nào của Bắc Giang?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['B'],
                explanation:
                    'Tây Yên Tử nằm ở huyện Sơn Động, Bắc Giang, là một trong những điểm đến tâm linh nổi tiếng.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Huyện Lạng Giang',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Huyện Sơn Động',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Lục Ngạn',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Yên Dũng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 6',
                questionText: 'Vườn quốc gia nào nằm ở Bắc Giang?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['A'],
                explanation:
                    'Vườn quốc gia Tam Đảo nằm một phần ở Bắc Giang, là khu bảo tồn thiên nhiên đa dạng sinh học.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Vườn quốc gia Tam Đảo',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Vườn quốc gia Cúc Phương',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Vườn quốc gia Ba Vì',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Vườn quốc gia Bến En',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 7',
                questionText: 'Chùa Bổ Đà (Bắc Giang) nổi tiếng với điều gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['C'],
                explanation:
                    'Chùa Bổ Đà nổi tiếng với vườn tháp cổ độc đáo và kho tàng kinh sách Phật giáo quý giá.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Tượng Phật lớn nhất Việt Nam',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Chuông đồng cổ kính',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Vườn tháp cổ và kinh sách',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Kiến trúc bằng gỗ độc đáo',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 8',
                questionText: 'Sông nào chảy qua tỉnh Bắc Ninh?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['B'],
                explanation:
                    'Sông Cầu (còn gọi là sông Như Nguyệt) chảy qua tỉnh Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Sông Hồng',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Sông Cầu',
                        optionOrder: 2,
                    },
                    { optionLabel: 'C', optionText: 'Sông Đà', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'Sông Mã', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 9',
                questionText:
                    'Khu di tích nào ở Bắc Giang gắn liền với cuộc khởi nghĩa Yên Thế?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['A'],
                explanation:
                    'Khu di tích Phồn Xương gắn liền với cuộc khởi nghĩa Yên Thế do Hoàng Hoa Thám lãnh đạo.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Phồn Xương',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Chi Lăng',
                        optionOrder: 2,
                    },
                    { optionLabel: 'C', optionText: 'Đống Đa', optionOrder: 3 },
                    {
                        optionLabel: 'D',
                        optionText: 'Bạch Đằng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 10',
                questionText: 'Hồ Núi Cốc thuộc tỉnh nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['B'],
                explanation:
                    'Hồ Núi Cốc thuộc thành phố Thái Nguyên, tỉnh Thái Nguyên, nhưng rất gần biên giới Bắc Giang.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Bắc Giang',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Thái Nguyên',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Bắc Ninh',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'Phú Thọ', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 11',
                questionText: 'Đền Suối Mỡ ở Bắc Giang thờ ai?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 11,
                correctAnswer: ['C'],
                explanation:
                    'Đền Suối Mỡ thờ công chúa Quế Nương, tướng của Hai Bà Trưng.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Trần Hưng Đạo',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Lý Thường Kiệt',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Công chúa Quế Nương',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'Lê Lợi', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 12',
                questionText:
                    'Chùa Dâu (Bắc Ninh) được xây dựng vào thời kỳ nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 12,
                correctAnswer: ['A'],
                explanation:
                    'Chùa Dâu được xây dựng vào khoảng thế kỷ 3, là ngôi chùa cổ nhất Việt Nam.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thế kỷ 3',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Thế kỷ 6',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Thế kỷ 10',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Thế kỷ 13',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 13',
                questionText:
                    'Lục Ngạn (Bắc Giang) nổi tiếng với loại trái cây nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 13,
                correctAnswer: ['B'],
                explanation:
                    'Lục Ngạn nổi tiếng với vải thiều, loại trái cây đặc sản có thương hiệu trên cả nước.',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Xoài', optionOrder: 1 },
                    {
                        optionLabel: 'B',
                        optionText: 'Vải thiều',
                        optionOrder: 2,
                    },
                    { optionLabel: 'C', optionText: 'Nhãn', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'Bưởi', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 14',
                questionText: 'Núi Na Dương nằm ở đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 14,
                correctAnswer: ['A'],
                explanation:
                    'Núi Na Dương (còn gọi là Núi Dạm) nằm ở huyện Quế Võ, Bắc Ninh, có cảnh quan hùng vĩ.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Huyện Quế Võ, Bắc Ninh',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Huyện Lạng Giang, Bắc Giang',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Yên Phong, Bắc Ninh',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Sơn Động, Bắc Giang',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 15',
                questionText:
                    'Khu du lịch sinh thái nào ở Bắc Ninh nằm bên sông Đuống?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 15,
                correctAnswer: ['C'],
                explanation:
                    'Khu du lịch sinh thái Thái Hồ nằm bên bờ sông Đuống, huyện Thuận Thành, Bắc Ninh.',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Hồ Tây', optionOrder: 1 },
                    {
                        optionLabel: 'B',
                        optionText: 'Hồ Đại Lải',
                        optionOrder: 2,
                    },
                    { optionLabel: 'C', optionText: 'Thái Hồ', optionOrder: 3 },
                    {
                        optionLabel: 'D',
                        optionText: 'Hồ Cấm Sơn',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 16',
                questionText: 'Chùa Vĩnh Nghiêm (Bắc Giang) nằm ở huyện nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 16,
                correctAnswer: ['B'],
                explanation:
                    'Chùa Vĩnh Nghiêm nằm ở xã Trí Yên, huyện Yên Dũng, tỉnh Bắc Giang.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Huyện Lạng Giang',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Huyện Yên Dũng',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Lục Nam',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Tân Yên',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 17',
                questionText:
                    "Cảnh quan nào ở Bắc Giang được gọi là 'Hạ Long trên cạn'?",
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 17,
                correctAnswer: ['A'],
                explanation:
                    "Khu du lịch Tây Yên Tử được ví như 'Hạ Long trên cạn' với cảnh quan núi non hùng vĩ.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Tây Yên Tử',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Hồ Cấm Sơn',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Vườn quốc gia Tam Đảo',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Chùa Bổ Đà',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 18',
                questionText: 'Đền Hả (Bắc Giang) thờ vị tướng nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 18,
                correctAnswer: ['C'],
                explanation:
                    'Đền Hả thờ tướng quân Hoàng Hoa Thám, người lãnh đạo cuộc khởi nghĩa Yên Thế.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Lý Thường Kiệt',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Trần Hưng Đạo',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Hoàng Hoa Thám',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Quang Trung',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 19',
                questionText:
                    'Khu du lịch nào ở Bắc Ninh nổi tiếng với làng tranh Đông Hồ?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 19,
                correctAnswer: ['B'],
                explanation:
                    'Làng tranh Đông Hồ nằm ở huyện Thuận Thành, Bắc Ninh, là điểm du lịch văn hóa nổi tiếng.',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Từ Sơn', optionOrder: 1 },
                    {
                        optionLabel: 'B',
                        optionText: 'Thuận Thành',
                        optionOrder: 2,
                    },
                    { optionLabel: 'C', optionText: 'Tiên Du', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'Quế Võ', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 20',
                questionText: 'Suối Mỡ (Bắc Giang) nằm ở khu vực nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 20,
                correctAnswer: ['A'],
                explanation:
                    'Suối Mỡ nằm ở huyện Lục Nam, Bắc Giang, là khu du lịch sinh thái với thác nước và rừng nguyên sinh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Huyện Lục Nam',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Huyện Lạng Giang',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Tân Yên',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Hiệp Hòa',
                        optionOrder: 4,
                    },
                ],
            },
        ],
    },
    {
        title: 'Tranh Dân Gian Đông Hồ - Nghệ Thuật Dân Gian Việt Nam',
        description:
            'Bài kiểm tra trắc nghiệm về tranh Đông Hồ - di sản văn hóa phi vật thể quốc gia, từ kiến thức cơ bản đến nâng cao',
        testCategoryId: '0f48fcfa-aeaf-4d65-9bd1-acb2edb14ed5',
        isOfSystem: true,
        timeLimit: 900,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 90,
        giftCredits: 12,
        maxAttemptsPerUser: 0,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Câu 1',
                questionText: 'Tranh Đông Hồ xuất xứ từ làng nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['B'],
                explanation:
                    'Tranh Đông Hồ xuất xứ từ làng Đông Hồ (làng Mái), xã Song Hồ, huyện Thuận Thành, tỉnh Bắc Ninh.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Làng Bát Tràng',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Làng Đông Hồ',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Làng Sình',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Làng Kim Hoàng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 2',
                questionText: 'Tranh Đông Hồ được in trên loại giấy nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['C'],
                explanation:
                    'Tranh Đông Hồ được in trên giấy điệp - loại giấy làm từ vỏ sò, vỏ ốc nghiền nhỏ trộn với hồ.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Giấy thường',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Giấy bản',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Giấy điệp',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'Giấy dó', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 3',
                questionText:
                    "Bức tranh 'Đám cưới chuột' còn được gọi tên khác là gì?",
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['A'],
                explanation:
                    "Tranh 'Đám cưới chuột' còn gọi là 'Trạng vinh quy' hay 'Lão thử thủ thân' (chuột già đón dâu).",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Trạng vinh quy',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Vinh hoa phú quý',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Nghênh xuân',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Phú quý nghênh môn',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 4',
                questionText: 'Màu sắc trong tranh Đông Hồ được làm từ gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['B'],
                explanation:
                    'Màu trong tranh Đông Hồ là màu tự nhiên: đen từ than lá tre, đỏ từ sỏi son, xanh từ gỉ đồng, vàng từ hoa hòe.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Màu công nghiệp tổng hợp',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Nguyên liệu tự nhiên',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Màu từ khoáng chất nhập khẩu',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Màu từ thực vật và động vật',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 5',
                questionText:
                    'Kỹ thuật in tranh Đông Hồ sử dụng phương pháp nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['C'],
                explanation:
                    'Tranh Đông Hồ được in bằng ván gỗ khắc nổi, mỗi màu dùng một ván riêng, in lần lượt từ màu nhạt đến đậm.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'In lithography',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'In lụa (丝网印刷)',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'In ván khắc gỗ',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'In typo', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 6',
                questionText:
                    'Bức tranh nào sau đây KHÔNG thuộc dòng tranh Đông Hồ?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['D'],
                explanation:
                    "'Tố Nữ' là dòng tranh của làng tranh Hàng Trống (Hà Nội), không phải Đông Hồ.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Gà đàn', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'Lợn đàn', optionOrder: 2 },
                    {
                        optionLabel: 'C',
                        optionText: 'Hứng dừa',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'Tố Nữ', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 7',
                questionText: 'Tranh Đông Hồ thường được treo vào dịp nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['A'],
                explanation:
                    'Tranh Đông Hồ truyền thống được mua và treo vào dịp Tết Nguyên Đán để cầu may mắn, thịnh vượng.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Tết Nguyên Đán',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Tết Trung Thu',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Lễ hội Đền Hùng',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Lễ hội Gióng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 8',
                questionText:
                    "Hình ảnh 'Lợn ăn lá ráy' trong tranh Đông Hồ mang ý nghĩa gì?",
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['B'],
                explanation:
                    "Tranh 'Lợn ăn lá ráy' thể hiện ước vọng no đủ, sung túc - lợn to béo ăn no là biểu tượng của sự thịnh vượng.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Sự hy sinh',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'No đủ, sung túc',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Tình yêu quê hương',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Sự dũng cảm',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 9',
                questionText:
                    'Năm 2013, nghề làm tranh Đông Hồ được công nhận là Di sản văn hóa phi vật thể cấp quốc gia. Đến năm nào tranh Đông Hồ được đưa vào Danh mục Di sản văn hóa phi vật thể quốc gia cần bảo vệ khẩn cấp?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['C'],
                explanation:
                    'Nghề làm tranh Đông Hồ đã được đưa vào Danh mục Di sản văn hóa phi vật thể quốc gia cần bảo vệ khẩn cấp, thể hiện sự quan tâm đặc biệt của Nhà nước về việc bảo tồn.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '2015', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '2016', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '2017', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '2018', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 10',
                questionText:
                    'Trong quy trình làm tranh Đông Hồ, công đoạn nào sau đây được thực hiện CUỐI CÙNG?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['D'],
                explanation:
                    'Quy trình làm tranh Đông Hồ: (1) Tạo ván khắc → (2) Pha chế màu → (3) In các màu lần lượt → (4) Tô màu thủ công chi tiết cuối cùng (nếu cần).',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Tạo ván khắc gỗ',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Pha chế màu từ nguyên liệu tự nhiên',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'In các lớp màu lên giấy',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Tô màu thủ công chi tiết',
                        optionOrder: 4,
                    },
                ],
            },
        ],
    },
    {
        title: 'Dân Ca Quan Họ Bắc Ninh - Di Sản Văn Hóa Thế Giới',
        description:
            'Bài kiểm tra trắc nghiệm về dân ca Quan họ Bắc Ninh - di sản văn hóa phi vật thể đại diện của nhân loại được UNESCO công nhận',
        testCategoryId: '0f48fcfa-aeaf-4d65-9bd1-acb2edb14ed5',
        isOfSystem: true,
        timeLimit: 900,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 90,
        giftCredits: 12,
        maxAttemptsPerUser: 0,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Câu 1',
                questionText:
                    'Dân ca Quan họ được UNESCO công nhận là di sản văn hóa phi vật thể vào năm nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['B'],
                explanation:
                    'Ngày 30/9/2009, UNESCO đã chính thức công nhận Dân ca Quan họ Bắc Ninh là Di sản văn hóa phi vật thể đại diện của nhân loại.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '2007', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '2009', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '2011', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '2013', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 2',
                questionText: 'Quan họ thường được hát vào dịp nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['C'],
                explanation:
                    'Quan họ truyền thống thường được hát trong các lễ hội mùa xuân, đặc biệt là lễ hội Lim (13 tháng Giêng).',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Tết Trung Thu',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Lễ hội Đền Hùng',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Lễ hội mùa xuân',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Lễ hội Gióng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 3',
                questionText:
                    'Hình thức hát Quan họ truyền thống có bao nhiêu người tham gia?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['B'],
                explanation:
                    'Hát Quan họ truyền thống thường có 2 cặp đôi: 2 liền anh và 2 liền chị, tổng cộng 4 người.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '2 người', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '4 người', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '6 người', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '8 người', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 4',
                questionText: 'Liền anh gọi bạn hát nữ là gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['A'],
                explanation:
                    "Trong Quan họ, liền anh gọi bạn hát nữ là 'liền chị' hoặc 'bạn bốn phương'.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Liền chị',
                        optionOrder: 1,
                    },
                    { optionLabel: 'B', optionText: 'Bạn hát', optionOrder: 2 },
                    {
                        optionLabel: 'C',
                        optionText: 'Người thương',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'Đào', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 5',
                questionText: 'Lễ hội Lim được tổ chức tại đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['C'],
                explanation:
                    'Lễ hội Lim được tổ chức tại đồi Lim, huyện Tiên Du, tỉnh Bắc Ninh - nơi có chùa Hồng Ân và núi Lim.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thành phố Bắc Ninh',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Thị xã Từ Sơn',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Huyện Tiên Du',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Huyện Thuận Thành',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 6',
                questionText:
                    'Trang phục truyền thống của liền chị Quan họ gồm những gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['B'],
                explanation:
                    'Trang phục liền chị gồm: áo tứ thân, yếm, váy, thắt lưng, khăn mỏ quạ - đặc trưng của phụ nữ Kinh Bắc.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Áo dài, nón lá',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Áo tứ thân, khăn mỏ quạ',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Áo bà ba, khăn rằn',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Áo ngũ thân, khăn xếp',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 7',
                questionText: 'Kỹ thuật hát Quan họ đặc trưng nhất là gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['A'],
                explanation:
                    "Kỹ thuật 'vang rền nền nảy' là đặc trưng nhất của hát Quan họ - giọng hát trong, vang, mềm mại và nảy hạt.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Kỹ thuật vang rền nền nảy',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Kỹ thuật hát bè',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Kỹ thuật hát đối đáp',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Kỹ thuật hát xướng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 8',
                questionText:
                    'Bài hát Quan họ nổi tiếng nào sau đây được nhiều người biết đến?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['C'],
                explanation:
                    "'Người ở đừng về' là một trong những bài hát Quan họ nổi tiếng và được yêu thích nhất.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Lý ngựa ô',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Trống cơm',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Người ở đừng về',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Lý cây đa',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 9',
                questionText: "Trong Quan họ, 'giã bạn' có nghĩa là gì?",
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['B'],
                explanation:
                    "'Giã bạn' là lời hát chia tay, tạm biệt của liền anh và liền chị sau một cuộc hát - thể hiện tình cảm lưu luyến.",
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Bắt đầu cuộc hát',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Chia tay sau cuộc hát',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Lời mời bạn hát',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Lời chúc mừng',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 10',
                questionText:
                    'Vùng Kinh Bắc xưa bao gồm những tỉnh nào ngày nay?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['A'],
                explanation:
                    'Vùng Kinh Bắc xưa bao gồm Bắc Ninh, Bắc Giang ngày nay - cái nôi của dân ca Quan họ.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Bắc Ninh và Bắc Giang',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Hà Nội và Hà Tây',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Hải Dương và Hưng Yên',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Vĩnh Phúc và Phú Thọ',
                        optionOrder: 4,
                    },
                ],
            },
        ],
    },
];

async function seedQuizzes(tx: any) {
    console.log('Seeding quizzes...');

    for (const quizData of quizzes) {
        const { questions, ...quizWithoutQuestions } = quizData;

        const quiz = await tx.quizz.create({
            data: quizWithoutQuestions,
        });

        // Delete existing questions and answers for this quiz (to avoid duplicates)
        await tx.quizAnswerOption.deleteMany({
            where: {
                question: {
                    quizId: quiz.id,
                },
            },
        });

        await tx.quizQuestion.deleteMany({
            where: { quizId: quiz.id },
        });

        // Create questions and answer options
        for (const questionData of questions) {
            const { answerOptions, ...questionWithoutOptions } = questionData;

            const question = await tx.quizQuestion.create({
                data: {
                    ...questionWithoutOptions,
                    quizId: quiz.id,
                },
            });

            // Create answer options
            for (const optionData of answerOptions) {
                await tx.quizAnswerOption.create({
                    data: {
                        ...optionData,
                        questionId: question.id,
                    },
                });
            }
        }

        console.log(
            `  ✓ Created quiz: ${quizData.title} (${questions.length} questions)`
        );
    }

    console.log(`✓ Seeded ${quizzes.length} quizzes`);
}

async function main() {
    console.log('🌱 Starting seed process...\n');

    try {
        // Run all seeds in a transaction
        await prisma.$transaction(async (tx) => {
            await seedQuizzes(tx);
        });

        console.log('\n✅ Seed process completed successfully!');
    } catch (error) {
        console.error('\n❌ Seed process failed:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

main();
