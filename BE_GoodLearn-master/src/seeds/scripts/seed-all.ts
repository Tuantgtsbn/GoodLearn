import prisma from '@src/config/prisma';

// Subject data
const subjectsData = [
    {
        subjectName: 'Toán học',
        subjectCode: 'MATH',
        description: 'Các bài học về toán học từ cơ bản đến nâng cao',
        iconName: 'calculator',
        colorHex: '#3498DB',
        displayOrder: 1,
    },
    {
        subjectName: 'Ngữ văn',
        subjectCode: 'LIT',
        description: 'Văn học, ngôn ngữ và kỹ năng viết',
        iconName: 'book-open',
        colorHex: '#E74C3C',
        displayOrder: 2,
    },
    {
        subjectName: 'Tiếng Anh',
        subjectCode: 'ENG',
        description: 'Học tiếng Anh giao tiếp và ngữ pháp',
        iconName: 'globe',
        colorHex: '#F39C12',
        displayOrder: 3,
    },
    {
        subjectName: 'Vật lý',
        subjectCode: 'PHYS',
        description: 'Khám phá các quy luật tự nhiên và vật lý học',
        iconName: 'atom',
        colorHex: '#9B59B6',
        displayOrder: 4,
    },
    {
        subjectName: 'Hóa học',
        subjectCode: 'CHEM',
        description: 'Nghiên cứu về chất và phản ứng hóa học',
        iconName: 'flask',
        colorHex: '#2ECC71',
        displayOrder: 5,
    },
    {
        subjectName: 'Sinh học',
        subjectCode: 'BIO',
        description: 'Khám phá thế giới sinh vật và sự sống',
        iconName: 'dna',
        colorHex: '#1ABC9C',
        displayOrder: 6,
    },
    {
        subjectName: 'Lịch sử',
        subjectCode: 'HIST',
        description: 'Tìm hiểu lịch sử Việt Nam và thế giới',
        iconName: 'landmark',
        colorHex: '#E67E22',
        displayOrder: 7,
    },
    {
        subjectName: 'Địa lý',
        subjectCode: 'GEO',
        description: 'Khám phá địa lý tự nhiên và xã hội',
        iconName: 'earth',
        colorHex: '#27AE60',
        displayOrder: 8,
    },
    {
        subjectName: 'Tin học',
        subjectCode: 'CS',
        description: 'Lập trình và công nghệ thông tin',
        iconName: 'laptop-code',
        colorHex: '#34495E',
        displayOrder: 9,
    },
    {
        subjectName: 'Giáo dục công dân',
        subjectCode: 'CIVIC',
        description: 'Đạo đức, pháp luật và kỹ năng sống',
        iconName: 'heart',
        colorHex: '#E91E63',
        displayOrder: 10,
    },
];

// TestCategory data
const testCategoriesData = [
    {
        iconName: 'clock',
        categoryName: 'Bài kiểm tra 15 phút',
        categoryCode: '15MIN',
        description: 'Bài kiểm tra ngắn trong 15 phút để đánh giá nhanh',
        displayOrder: 1,
    },
    {
        iconName: 'timer',
        categoryName: 'Bài kiểm tra 30 phút',
        categoryCode: '30MIN',
        description: 'Bài kiểm tra trong 30 phút để đánh giá giữa bài',
        displayOrder: 2,
    },
    {
        iconName: 'clipboard-check',
        categoryName: 'Kiểm tra giữa kỳ',
        categoryCode: 'MIDTERM',
        description: 'Bài kiểm tra giữa kỳ để đánh giá nửa chương trình',
        displayOrder: 3,
    },
    {
        iconName: 'book-reader',
        categoryName: 'Kiểm tra học kỳ 1',
        categoryCode: 'FINAL1',
        description: 'Bài kiểm tra cuối học kỳ 1',
        displayOrder: 4,
    },
    {
        iconName: 'book-reader',
        categoryName: 'Kiểm tra học kỳ 2',
        categoryCode: 'FINAL2',
        description: 'Bài kiểm tra cuối học kỳ 2',
        displayOrder: 5,
    },
    {
        iconName: 'trophy',
        categoryName: 'Kiểm tra tổng hợp năm',
        categoryCode: 'YEARLY',
        description: 'Bài kiểm tra tổng hợp kiến thức cả năm học',
        displayOrder: 6,
    },
];

// FlashcardSet data with nested flashcards
const flashcardSetsData = [
    {
        title: 'Toán lớp 6 - Số tự nhiên',
        description: 'Bộ flashcard ôn tập kiến thức về số tự nhiên',
        subject: 'Toán học',
        gradeLevel: 6,
        isOfSystem: true,
        isPublic: true,
        isFeatured: true,
        flashcards: [
            {
                type: 'BASIC',
                frontContent: 'Số tự nhiên nhỏ nhất là số nào?',
                backContent:
                    'Số 0 là số tự nhiên nhỏ nhất trong tập hợp số tự nhiên N.',
                cardOrder: 1,
            },
            {
                type: 'BASIC',
                frontContent: 'Tập hợp số tự nhiên N được ký hiệu như thế nào?',
                backContent: 'N = {0; 1; 2; 3; ...}',
                cardOrder: 2,
            },
            {
                type: 'BASIC',
                frontContent: 'Số liền sau của số 999 là số nào?',
                backContent: 'Số liền sau của 999 là 1000.',
                cardOrder: 3,
            },
            {
                type: 'BASIC',
                frontContent: 'Số liền trước của số 100 là số nào?',
                backContent: 'Số liền trước của 100 là 99.',
                cardOrder: 4,
            },
            {
                type: 'BASIC',
                frontContent: 'Giá trị của chữ số 5 trong số 357 là bao nhiêu?',
                backContent: 'Chữ số 5 ở hàng chục nên có giá trị là 50.',
                cardOrder: 5,
            },
            {
                type: 'BASIC',
                frontContent: 'Số tự nhiên có bao nhiêu chữ số?',
                backContent: 'Có 10 chữ số: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9',
                cardOrder: 6,
            },
            {
                type: 'BASIC',
                frontContent: 'Số chẵn là số như thế nào?',
                backContent:
                    'Số chẵn là số có chữ số tận cùng là 0, 2, 4, 6, 8.',
                cardOrder: 7,
            },
            {
                type: 'BASIC',
                frontContent: 'Số lẻ là số như thế nào?',
                backContent: 'Số lẻ là số có chữ số tận cùng là 1, 3, 5, 7, 9.',
                cardOrder: 8,
            },
            {
                type: 'BASIC',
                frontContent: 'Số nguyên tố là gì?',
                backContent:
                    'Số nguyên tố là số tự nhiên lớn hơn 1, chỉ có hai ước là 1 và chính nó.',
                cardOrder: 9,
            },
            {
                type: 'BASIC',
                frontContent: 'Số nguyên tố nhỏ nhất là số nào?',
                backContent:
                    'Số 2 là số nguyên tố nhỏ nhất và là số nguyên tố chẵn duy nhất.',
                cardOrder: 10,
            },
        ],
    },
    {
        title: 'Tiếng Anh lớp 6 - Unit 1: My New School',
        description: 'Bộ flashcard từ vựng và ngữ pháp Unit 1',
        subject: 'Tiếng Anh',
        gradeLevel: 6,
        isOfSystem: true,
        isPublic: true,
        isFeatured: true,
        flashcards: [
            {
                type: 'BASIC',
                frontContent: 'go (v) - Nghĩa tiếng Việt?',
                backContent: 'go: đi\nEx: I go to school by bus.',
                cardOrder: 1,
            },
            {
                type: 'BASIC',
                frontContent: 'study (v) - Nghĩa tiếng Việt?',
                backContent: 'study: học\nEx: She studies English every day.',
                cardOrder: 2,
            },
            {
                type: 'BASIC',
                frontContent: 'subject (n) - Nghĩa tiếng Việt?',
                backContent:
                    'subject: môn học\nEx: Math is my favorite subject.',
                cardOrder: 3,
            },
            {
                type: 'BASIC',
                frontContent: 'classmate (n) - Nghĩa tiếng Việt?',
                backContent:
                    'classmate: bạn cùng lớp\nEx: Tom is my new classmate.',
                cardOrder: 4,
            },
            {
                type: 'BASIC',
                frontContent: 'library (n) - Nghĩa tiếng Việt?',
                backContent: 'library: thư viện\nEx: We study in the library.',
                cardOrder: 5,
            },
            {
                type: 'BASIC',
                frontContent:
                    "Present Simple với chủ ngữ 'I/You/We/They' dùng động từ như thế nào?",
                backContent:
                    'Dùng động từ nguyên mẫu (V-inf).\nEx: I go, You study, We play, They like',
                cardOrder: 6,
            },
            {
                type: 'BASIC',
                frontContent:
                    "Present Simple với chủ ngữ 'He/She/It' dùng động từ như thế nào?",
                backContent:
                    "Thêm 's' hoặc 'es' vào động từ.\nEx: He goes, She studies, It runs",
                cardOrder: 7,
            },
            {
                type: 'BASIC',
                frontContent:
                    'Câu hỏi Yes/No với Present Simple dùng trợ động từ nào?',
                backContent:
                    "Dùng 'Do' với I/You/We/They\nDùng 'Does' với He/She/It\nEx: Do you like Math? Does she speak English?",
                cardOrder: 8,
            },
            {
                type: 'BASIC',
                frontContent: "Từ hỏi 'What' dùng để hỏi gì?",
                backContent:
                    'Hỏi về sự vật, sự việc.\nEx: What is your favorite subject?',
                cardOrder: 9,
            },
            {
                type: 'BASIC',
                frontContent: "Giới từ 'on' dùng với thời gian như thế nào?",
                backContent:
                    "Dùng 'on' với các ngày trong tuần.\nEx: on Monday, on Sundays, on my birthday",
                cardOrder: 10,
            },
        ],
    },
    {
        title: 'Lịch sử lớp 6 - Mở đầu môn Lịch sử',
        description: 'Bộ flashcard ôn tập chương mở đầu môn Lịch sử',
        subject: 'Lịch sử',
        gradeLevel: 6,
        isOfSystem: true,
        isPublic: true,
        isFeatured: true,
        flashcards: [
            {
                type: 'BASIC',
                frontContent: 'Lịch sử là gì?',
                backContent:
                    'Lịch sử là những gì đã xảy ra trong quá khứ của con người và xã hội loài người.',
                cardOrder: 1,
            },
            {
                type: 'BASIC',
                frontContent: 'Có những loại tư liệu lịch sử nào?',
                backContent:
                    '1. Tư liệu truyền miệng\n2. Tư liệu chữ viết\n3. Tư liệu hiện vật',
                cardOrder: 2,
            },
            {
                type: 'BASIC',
                frontContent: 'Người xưa tính thời gian dựa vào đâu?',
                backContent:
                    'Dựa vào sự chuyển động của Mặt Trăng (âm lịch) và Mặt Trời (dương lịch).',
                cardOrder: 3,
            },
            {
                type: 'BASIC',
                frontContent: 'Một thế kỷ bằng bao nhiêu năm?',
                backContent: 'Một thế kỷ bằng 100 năm.',
                cardOrder: 4,
            },
            {
                type: 'BASIC',
                frontContent: 'Một thiên niên kỷ bằng bao nhiêu năm?',
                backContent: 'Một thiên niên kỷ bằng 1000 năm.',
                cardOrder: 5,
            },
            {
                type: 'BASIC',
                frontContent: 'Năm 2024 thuộc thế kỷ nào?',
                backContent: 'Năm 2024 thuộc thế kỷ XXI (thế kỷ 21).',
                cardOrder: 6,
            },
            {
                type: 'BASIC',
                frontContent:
                    'Loài người xuất hiện cách đây khoảng bao nhiêu năm?',
                backContent:
                    'Loài người xuất hiện cách đây khoảng 4-5 triệu năm.',
                cardOrder: 7,
            },
            {
                type: 'BASIC',
                frontContent: 'Người tối cổ sống như thế nào?',
                backContent:
                    'Sống thành bầy đàn, hái lượm, săn bắt, dùng công cụ bằng đá, gỗ, xương.',
                cardOrder: 8,
            },
            {
                type: 'BASIC',
                frontContent: 'Người tinh khôn xuất hiện khi nào?',
                backContent:
                    'Người tinh khôn xuất hiện cách đây khoảng 4 vạn năm.',
                cardOrder: 9,
            },
            {
                type: 'BASIC',
                frontContent: 'Di chỉ khảo cổ nổi tiếng ở Việt Nam là gì?',
                backContent:
                    'Hang động Ngườm (Cao Bằng) - nơi tìm thấy dấu tích của người tối cổ.',
                cardOrder: 10,
            },
        ],
    },
];

// Quiz data with nested questions and answer options
const quizzesData = [
    {
        title: 'Toán lớp 6 - Ôn tập Chương 1: Số tự nhiên',
        description: 'Bài kiểm tra trắc nghiệm ôn tập chương 1 - Số tự nhiên',
        subject: 'Toán học',
        gradeLevel: 6,
        isOfSystem: true,
        timeLimit: 900,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 100,
        giftCredits: 10,
        maxAttemptsPerUser: 3,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Câu 1',
                questionText: 'Số tự nhiên nhỏ nhất là số nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['A'],
                explanation:
                    'Số 0 là số tự nhiên nhỏ nhất trong tập hợp số tự nhiên.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '0', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '1', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '-1', optionOrder: 3 },
                    {
                        optionLabel: 'D',
                        optionText: 'Không có số nhỏ nhất',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 2',
                questionText: 'Kết quả của phép tính 15 + 27 là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['B'],
                explanation: '15 + 27 = 42',
                answerOptions: [
                    { optionLabel: 'A', optionText: '41', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '42', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '43', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '44', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 3',
                questionText: 'Số liền sau của số 999 là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['C'],
                explanation: 'Số liền sau của 999 là 1000.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '998', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '990', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '1000', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '1001', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 4',
                questionText: 'Giá trị của chữ số 5 trong số 357 là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['B'],
                explanation: 'Chữ số 5 ở hàng chục nên có giá trị là 50.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '5', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '50', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '500', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '57', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 5',
                questionText: 'Kết quả của phép tính 125 × 8 là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['A'],
                explanation: '125 × 8 = 1000',
                answerOptions: [
                    { optionLabel: 'A', optionText: '1000', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '800', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '1200', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '900', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 6',
                questionText: 'Số nào chia hết cho 2?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['C'],
                explanation:
                    'Số 246 có chữ số tận cùng là 6 nên chia hết cho 2.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '123', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '345', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '246', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '579', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 7',
                questionText: 'Kết quả của phép tính 100 - 37 là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['B'],
                explanation: '100 - 37 = 63',
                answerOptions: [
                    { optionLabel: 'A', optionText: '67', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '63', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '73', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '53', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 8',
                questionText: 'Số nguyên tố nhỏ nhất có hai chữ số là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['A'],
                explanation: '11 là số nguyên tố nhỏ nhất có hai chữ số.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '11', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '10', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '12', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '13', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 9',
                questionText: 'BCNN(6, 8) bằng:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['C'],
                explanation:
                    'BCNN(6, 8) = 24 vì 24 là số nhỏ nhất chia hết cho cả 6 và 8.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '12', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '16', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '24', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '48', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 10',
                questionText:
                    'Tổng của 3 số tự nhiên liên tiếp bằng 30. Số lớn nhất trong 3 số đó là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['B'],
                explanation:
                    'Gọi 3 số liên tiếp là n-1, n, n+1. Ta có: (n-1) + n + (n+1) = 30 → 3n = 30 → n = 10. Số lớn nhất là 11.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '10', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '11', optionOrder: 2 },
                    { optionLabel: 'C', optionText: '12', optionOrder: 3 },
                    { optionLabel: 'D', optionText: '9', optionOrder: 4 },
                ],
            },
        ],
    },
    {
        title: 'Tiếng Anh lớp 6 - Unit 1: My New School',
        description: 'Bài kiểm tra trắc nghiệm Unit 1 - Trường mới của tôi',
        subject: 'Tiếng Anh',
        gradeLevel: 6,
        isOfSystem: true,
        timeLimit: 900,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 100,
        giftCredits: 10,
        maxAttemptsPerUser: 3,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Question 1',
                questionText:
                    'Choose the correct answer: I ______ to school by bus every day.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['A'],
                explanation: "Present simple tense with 'I' uses 'go'.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'go', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'goes', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'going', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'went', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 2',
                questionText:
                    'Choose the correct answer: She ______ English very well.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['B'],
                explanation:
                    "Present simple with 'She' uses 'speaks' (third person singular).",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'speak', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'speaks', optionOrder: 2 },
                    {
                        optionLabel: 'C',
                        optionText: 'speaking',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: 'spoke', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 3',
                questionText:
                    'Choose the correct answer: ______ you like Math?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['A'],
                explanation: "Question form with 'you' uses 'Do'.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Do', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'Does', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'Are', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'Is', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 4',
                questionText:
                    'Choose the correct answer: My school ______ big and modern.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['C'],
                explanation: "'School' is singular, so we use 'is'.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'are', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'were', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'is', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'be', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 5',
                questionText:
                    'Choose the correct answer: They ______ in the library now.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['D'],
                explanation:
                    "Present continuous with 'now' uses 'are studying'.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'study', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'studies', optionOrder: 2 },
                    {
                        optionLabel: 'C',
                        optionText: 'is studying',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'are studying',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Question 6',
                questionText:
                    'Choose the correct answer: ______ is your favorite subject?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['A'],
                explanation: "'What' is used to ask about things.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'What', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'Who', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'Where', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'When', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 7',
                questionText:
                    'Choose the correct answer: We have English ______ Mondays.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['B'],
                explanation: "We use 'on' with days of the week.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'in', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'on', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'at', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'by', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 8',
                questionText:
                    'Choose the correct answer: How ______ students are there in your class?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['C'],
                explanation: "'Many' is used with countable nouns.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'much', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'any', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'many', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'some', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 9',
                questionText:
                    'Choose the correct answer: This is ______ classroom.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['A'],
                explanation: "'Our' is the possessive form of 'we'.",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'our', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'us', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'we', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'ours', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Question 10',
                questionText:
                    'Choose the correct answer: She ______ homework every evening.',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['D'],
                explanation:
                    "Present simple with 'She' uses 'does' (third person singular).",
                answerOptions: [
                    { optionLabel: 'A', optionText: 'do', optionOrder: 1 },
                    { optionLabel: 'B', optionText: 'doing', optionOrder: 2 },
                    { optionLabel: 'C', optionText: 'did', optionOrder: 3 },
                    { optionLabel: 'D', optionText: 'does', optionOrder: 4 },
                ],
            },
        ],
    },
    {
        title: 'Lịch sử lớp 6 - Ôn tập Chương 1: Mở đầu môn Lịch sử',
        description: 'Bài kiểm tra trắc nghiệm ôn tập chương mở đầu',
        subject: 'Lịch sử',
        gradeLevel: 6,
        isOfSystem: true,
        timeLimit: 900,
        passingScorePercentage: 50,
        pointsToComplete: 100,
        pointsToEarn: 100,
        giftCredits: 10,
        maxAttemptsPerUser: 3,
        isPublic: true,
        isFeatured: true,
        questions: [
            {
                questionTitle: 'Câu 1',
                questionText: 'Lịch sử là gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 1,
                correctAnswer: ['B'],
                explanation: 'Lịch sử là những gì đã xảy ra trong quá khứ.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Những gì đang xảy ra hiện tại',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Những gì đã xảy ra trong quá khứ',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Những gì sẽ xảy ra trong tương lai',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Những câu chuyện cổ tích',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 2',
                questionText: 'Tư liệu lịch sử bao gồm những loại nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 2,
                correctAnswer: ['A'],
                explanation:
                    'Tư liệu lịch sử gồm tư liệu truyền miệng, tư liệu chữ viết và tư liệu hiện vật.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Tư liệu truyền miệng, chữ viết, hiện vật',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Chỉ có sách giáo khoa',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Chỉ có phim ảnh',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Chỉ có tranh vẽ',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 3',
                questionText: 'Người xưa tính thời gian dựa vào đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 3,
                correctAnswer: ['C'],
                explanation:
                    'Người xưa dựa vào sự chuyển động của Mặt Trăng và Mặt Trời.',
                answerOptions: [
                    { optionLabel: 'A', optionText: 'Đồng hồ', optionOrder: 1 },
                    {
                        optionLabel: 'B',
                        optionText: 'Điện thoại',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Mặt Trăng và Mặt Trời',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Máy tính',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 4',
                questionText: 'Một thế kỷ bằng bao nhiêu năm?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 4,
                correctAnswer: ['B'],
                explanation: 'Một thế kỷ bằng 100 năm.',
                answerOptions: [
                    { optionLabel: 'A', optionText: '10 năm', optionOrder: 1 },
                    { optionLabel: 'B', optionText: '100 năm', optionOrder: 2 },
                    {
                        optionLabel: 'C',
                        optionText: '1000 năm',
                        optionOrder: 3,
                    },
                    { optionLabel: 'D', optionText: '50 năm', optionOrder: 4 },
                ],
            },
            {
                questionTitle: 'Câu 5',
                questionText: 'Năm 2024 thuộc thế kỷ nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 5,
                correctAnswer: ['C'],
                explanation: 'Năm 2024 thuộc thế kỷ XXI (thế kỷ 21).',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thế kỷ XX',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Thế kỷ XXII',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Thế kỷ XXI',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Thế kỷ XIX',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 6',
                questionText:
                    'Loài người xuất hiện cách đây khoảng bao nhiêu năm?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 6,
                correctAnswer: ['A'],
                explanation:
                    'Loài người xuất hiện cách đây khoảng 4-5 triệu năm.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: '4-5 triệu năm',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: '1-2 triệu năm',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: '100.000 năm',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: '10.000 năm',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 7',
                questionText: 'Dấu tích của người tối cổ được tìm thấy ở đâu?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 7,
                correctAnswer: ['D'],
                explanation:
                    'Dấu tích người tối cổ được tìm thấy ở nhiều nơi: Đông Phi, Indonesia, Việt Nam...',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Chỉ ở châu Phi',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Chỉ ở châu Âu',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Chỉ ở châu Á',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Đông Phi, Indonesia, Việt Nam...',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 8',
                questionText: 'Người tinh khôn xuất hiện vào thời gian nào?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 8,
                correctAnswer: ['B'],
                explanation:
                    'Người tinh khôn xuất hiện cách đây khoảng 4 vạn năm.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Cách đây 1 triệu năm',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Cách đây khoảng 4 vạn năm',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Cách đây 1000 năm',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Cách đây 10 vạn năm',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 9',
                questionText:
                    'Công cụ lao động của người tối cổ chủ yếu làm bằng gì?',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 9,
                correctAnswer: ['A'],
                explanation:
                    'Người tối cổ sử dụng đá, gỗ, xương để làm công cụ.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Đá, gỗ, xương',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Sắt, đồng',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Nhựa, cao su',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Thủy tinh, gốm',
                        optionOrder: 4,
                    },
                ],
            },
            {
                questionTitle: 'Câu 10',
                questionText: 'Di chỉ khảo cổ nổi tiếng ở Việt Nam là:',
                questionType: 'single_choice',
                points: 1,
                questrionOrder: 10,
                correctAnswer: ['C'],
                explanation:
                    'Hang động Ngườm (Cao Bằng) là di chỉ khảo cổ nổi tiếng ở Việt Nam.',
                answerOptions: [
                    {
                        optionLabel: 'A',
                        optionText: 'Thành Cổ Loa',
                        optionOrder: 1,
                    },
                    {
                        optionLabel: 'B',
                        optionText: 'Hoàng thành Thăng Long',
                        optionOrder: 2,
                    },
                    {
                        optionLabel: 'C',
                        optionText: 'Hang động Ngườm',
                        optionOrder: 3,
                    },
                    {
                        optionLabel: 'D',
                        optionText: 'Thánh địa Mỹ Sơn',
                        optionOrder: 4,
                    },
                ],
            },
        ],
    },
];

async function seedSubjects(tx: any) {
    console.log('Seeding subjects...');

    for (const subjectData of subjectsData) {
        await tx.subject.create({
            data: subjectData,
        });
    }

    console.log(`✓ Seeded ${subjectsData.length} subjects`);
}

async function seedTestCategories(tx: any) {
    console.log('Seeding test categories...');

    for (const categoryData of testCategoriesData) {
        await tx.testCategory.create({
            data: categoryData,
        });
    }

    console.log(`✓ Seeded ${testCategoriesData.length} test categories`);
}

async function seedFlashcardSets(tx: any) {
    console.log('Seeding flashcard sets...');

    for (const setData of flashcardSetsData) {
        const { flashcards, ...setWithoutFlashcards } = setData;

        const flashcardSet = await tx.flashcardSet.create({
            data: setWithoutFlashcards,
        });

        // Delete existing flashcards for this set (to avoid duplicates)
        await tx.flashcard.deleteMany({
            where: { flashcardSetId: flashcardSet.id },
        });

        // Create flashcards
        for (const flashcardData of flashcards) {
            await tx.flashcard.create({
                data: {
                    ...flashcardData,
                    flashcardSetId: flashcardSet.id,
                },
            });
        }

        console.log(
            `  ✓ Created flashcard set: ${setData.title} (${flashcards.length} cards)`
        );
    }

    console.log(`✓ Seeded ${flashcardSetsData.length} flashcard sets`);
}

async function seedQuizzes(tx: any) {
    console.log('Seeding quizzes...');

    for (const quizData of quizzesData) {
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

    console.log(`✓ Seeded ${quizzesData.length} quizzes`);
}

async function main() {
    console.log('🌱 Starting seed process...\n');

    try {
        // Run all seeds in a transaction
        await prisma.$transaction(async (tx) => {
            await seedSubjects(tx);
            await seedTestCategories(tx);
            await seedFlashcardSets(tx);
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
