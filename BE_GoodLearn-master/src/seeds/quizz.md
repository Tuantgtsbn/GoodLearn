# Seed data for Quizz, QuizQuestion, and QuizAnswerOption tables

```json
[
  {
    "title": "Toán lớp 6 - Ôn tập Chương 1: Số tự nhiên",
    "description": "Bài kiểm tra trắc nghiệm ôn tập chương 1 - Số tự nhiên",
    "subject": "Toán học",
    "gradeLevel": 6,
    "isOfSystem": true,
    "timeLimit": 900,
    "passingScorePercentage": 50,
    "pointsToComplete": 100,
    "pointsToEarn": 100,
    "giftCredits": 10,
    "maxAttemptsPerUser": 3,
    "isPublic": true,
    "isFeatured": true,
    "questions": [
      {
        "questionTitle": "Câu 1",
        "questionText": "Số tự nhiên nhỏ nhất là số nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 1,
        "correctAnswer": ["A"],
        "explanation": "Số 0 là số tự nhiên nhỏ nhất trong tập hợp số tự nhiên.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "0", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "1", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "-1", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Không có số nhỏ nhất", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 2",
        "questionText": "Kết quả của phép tính 15 + 27 là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 2,
        "correctAnswer": ["B"],
        "explanation": "15 + 27 = 42",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "41", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "42", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "43", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "44", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 3",
        "questionText": "Số liền sau của số 999 là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 3,
        "correctAnswer": ["C"],
        "explanation": "Số liền sau của 999 là 1000.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "998", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "990", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "1000", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "1001", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 4",
        "questionText": "Giá trị của chữ số 5 trong số 357 là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 4,
        "correctAnswer": ["B"],
        "explanation": "Chữ số 5 ở hàng chục nên có giá trị là 50.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "5", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "50", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "500", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "57", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 5",
        "questionText": "Kết quả của phép tính 125 × 8 là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 5,
        "correctAnswer": ["A"],
        "explanation": "125 × 8 = 1000",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "1000", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "800", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "1200", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "900", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 6",
        "questionText": "Số nào chia hết cho 2?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 6,
        "correctAnswer": ["C"],
        "explanation": "Số 246 có chữ số tận cùng là 6 nên chia hết cho 2.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "123", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "345", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "246", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "579", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 7",
        "questionText": "Kết quả của phép tính 100 - 37 là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 7,
        "correctAnswer": ["B"],
        "explanation": "100 - 37 = 63",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "67", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "63", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "73", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "53", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 8",
        "questionText": "Số nguyên tố nhỏ nhất có hai chữ số là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 8,
        "correctAnswer": ["A"],
        "explanation": "11 là số nguyên tố nhỏ nhất có hai chữ số.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "11", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "10", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "12", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "13", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 9",
        "questionText": "BCNN(6, 8) bằng:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 9,
        "correctAnswer": ["C"],
        "explanation": "BCNN(6, 8) = 24 vì 24 là số nhỏ nhất chia hết cho cả 6 và 8.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "12", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "16", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "24", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "48", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 10",
        "questionText": "Tổng của 3 số tự nhiên liên tiếp bằng 30. Số lớn nhất trong 3 số đó là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 10,
        "correctAnswer": ["B"],
        "explanation": "Gọi 3 số liên tiếp là n-1, n, n+1. Ta có: (n-1) + n + (n+1) = 30 → 3n = 30 → n = 10. Số lớn nhất là 11.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "10", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "11", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "12", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "9", "optionOrder": 4 }
        ]
      }
    ]
  },
  {
    "title": "Tiếng Anh lớp 6 - Unit 1: My New School",
    "description": "Bài kiểm tra trắc nghiệm Unit 1 - Trường mới của tôi",
    "subject": "Tiếng Anh",
    "gradeLevel": 6,
    "isOfSystem": true,
    "timeLimit": 900,
    "passingScorePercentage": 50,
    "pointsToComplete": 100,
    "pointsToEarn": 100,
    "giftCredits": 10,
    "maxAttemptsPerUser": 3,
    "isPublic": true,
    "isFeatured": true,
    "questions": [
      {
        "questionTitle": "Question 1",
        "questionText": "Choose the correct answer: I ______ to school by bus every day.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 1,
        "correctAnswer": ["A"],
        "explanation": "Present simple tense with 'I' uses 'go'.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "go", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "goes", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "going", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "went", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 2",
        "questionText": "Choose the correct answer: She ______ English very well.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 2,
        "correctAnswer": ["B"],
        "explanation": "Present simple with 'She' uses 'speaks' (third person singular).",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "speak", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "speaks", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "speaking", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "spoke", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 3",
        "questionText": "Choose the correct answer: ______ you like Math?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 3,
        "correctAnswer": ["A"],
        "explanation": "Question form with 'you' uses 'Do'.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Do", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Does", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Are", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Is", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 4",
        "questionText": "Choose the correct answer: My school ______ big and modern.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 4,
        "correctAnswer": ["C"],
        "explanation": "'School' is singular, so we use 'is'.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "are", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "were", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "is", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "be", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 5",
        "questionText": "Choose the correct answer: They ______ in the library now.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 5,
        "correctAnswer": ["D"],
        "explanation": "Present continuous with 'now' uses 'are studying'.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "study", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "studies", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "is studying", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "are studying", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 6",
        "questionText": "Choose the correct answer: ______ is your favorite subject?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 6,
        "correctAnswer": ["A"],
        "explanation": "'What' is used to ask about things.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "What", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Who", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Where", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "When", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 7",
        "questionText": "Choose the correct answer: We have English ______ Mondays.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 7,
        "correctAnswer": ["B"],
        "explanation": "We use 'on' with days of the week.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "in", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "on", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "at", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "by", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 8",
        "questionText": "Choose the correct answer: How ______ students are there in your class?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 8,
        "correctAnswer": ["C"],
        "explanation": "'Many' is used with countable nouns.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "much", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "any", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "many", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "some", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 9",
        "questionText": "Choose the correct answer: This is ______ classroom.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 9,
        "correctAnswer": ["A"],
        "explanation": "'Our' is the possessive form of 'we'.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "our", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "us", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "we", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "ours", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Question 10",
        "questionText": "Choose the correct answer: She ______ homework every evening.",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 10,
        "correctAnswer": ["D"],
        "explanation": "Present simple with 'She' uses 'does' (third person singular).",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "do", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "doing", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "did", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "does", "optionOrder": 4 }
        ]
      }
    ]
  },
  {
    "title": "Lịch sử lớp 6 - Ôn tập Chương 1: Mở đầu môn Lịch sử",
    "description": "Bài kiểm tra trắc nghiệm ôn tập chương mở đầu",
    "subject": "Lịch sử",
    "gradeLevel": 6,
    "isOfSystem": true,
    "timeLimit": 900,
    "passingScorePercentage": 50,
    "pointsToComplete": 100,
    "pointsToEarn": 100,
    "giftCredits": 10,
    "maxAttemptsPerUser": 3,
    "isPublic": true,
    "isFeatured": true,
    "questions": [
      {
        "questionTitle": "Câu 1",
        "questionText": "Lịch sử là gì?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 1,
        "correctAnswer": ["B"],
        "explanation": "Lịch sử là những gì đã xảy ra trong quá khứ.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Những gì đang xảy ra hiện tại", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Những gì đã xảy ra trong quá khứ", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Những gì sẽ xảy ra trong tương lai", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Những câu chuyện cổ tích", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 2",
        "questionText": "Tư liệu lịch sử bao gồm những loại nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 2,
        "correctAnswer": ["A"],
        "explanation": "Tư liệu lịch sử gồm tư liệu truyền miệng, tư liệu chữ viết và tư liệu hiện vật.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Tư liệu truyền miệng, chữ viết, hiện vật", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Chỉ có sách giáo khoa", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Chỉ có phim ảnh", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Chỉ có tranh vẽ", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 3",
        "questionText": "Người xưa tính thời gian dựa vào đâu?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 3,
        "correctAnswer": ["C"],
        "explanation": "Người xưa dựa vào sự chuyển động của Mặt Trăng và Mặt Trời.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Đồng hồ", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Điện thoại", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Mặt Trăng và Mặt Trời", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Máy tính", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 4",
        "questionText": "Một thế kỷ bằng bao nhiêu năm?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 4,
        "correctAnswer": ["B"],
        "explanation": "Một thế kỷ bằng 100 năm.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "10 năm", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "100 năm", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "1000 năm", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "50 năm", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 5",
        "questionText": "Năm 2024 thuộc thế kỷ nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 5,
        "correctAnswer": ["C"],
        "explanation": "Năm 2024 thuộc thế kỷ XXI (thế kỷ 21).",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Thế kỷ XX", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Thế kỷ XXII", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Thế kỷ XXI", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Thế kỷ XIX", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 6",
        "questionText": "Loài người xuất hiện cách đây khoảng bao nhiêu năm?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 6,
        "correctAnswer": ["A"],
        "explanation": "Loài người xuất hiện cách đây khoảng 4-5 triệu năm.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "4-5 triệu năm", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "1-2 triệu năm", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "100.000 năm", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "10.000 năm", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 7",
        "questionText": "Dấu tích của người tối cổ được tìm thấy ở đâu?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 7,
        "correctAnswer": ["D"],
        "explanation": "Dấu tích người tối cổ được tìm thấy ở nhiều nơi: Đông Phi, Indonesia, Việt Nam...",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Chỉ ở châu Phi", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Chỉ ở châu Âu", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Chỉ ở châu Á", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Đông Phi, Indonesia, Việt Nam...", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 8",
        "questionText": "Người tinh khôn xuất hiện vào thời gian nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 8,
        "correctAnswer": ["B"],
        "explanation": "Người tinh khôn xuất hiện cách đây khoảng 4 vạn năm.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Cách đây 1 triệu năm", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Cách đây khoảng 4 vạn năm", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Cách đây 1000 năm", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Cách đây 10 vạn năm", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 9",
        "questionText": "Công cụ lao động của người tối cổ chủ yếu làm bằng gì?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 9,
        "correctAnswer": ["A"],
        "explanation": "Người tối cổ sử dụng đá, gỗ, xương để làm công cụ.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Đá, gỗ, xương", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Sắt, đồng", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Nhựa, cao su", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Thủy tinh, gốm", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 10",
        "questionText": "Di chỉ khảo cổ nổi tiếng ở Việt Nam là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 10,
        "correctAnswer": ["C"],
        "explanation": "Hang động Ngườm (Cao Bằng) là di chỉ khảo cổ nổi tiếng ở Việt Nam.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Thành Cổ Loa", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Hoàng thành Thăng Long", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Hang động Ngườm", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Thánh địa Mỹ Sơn", "optionOrder": 4 }
        ]
      }
    ]
  },
  {
    "title": "Vật lý lớp 6 - Ôn tập Chương 1: Đo lường",
    "description": "Bài kiểm tra trắc nghiệm ôn tập chương đo lường",
    "subject": "Vật lý",
    "gradeLevel": 6,
    "isOfSystem": true,
    "timeLimit": 900,
    "passingScorePercentage": 50,
    "pointsToComplete": 100,
    "pointsToEarn": 100,
    "giftCredits": 10,
    "maxAttemptsPerUser": 3,
    "isPublic": true,
    "isFeatured": true,
    "questions": [
      {
        "questionTitle": "Câu 1",
        "questionText": "Đơn vị đo độ dài hợp pháp của nước Việt Nam là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 1,
        "correctAnswer": ["B"],
        "explanation": "Đơn vị đo độ dài hợp pháp là mét (m).",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "cm", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "m", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "km", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "mm", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 2",
        "questionText": "Để đo chiều dài của một cây bút chì, ta dùng dụng cụ nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 2,
        "correctAnswer": ["A"],
        "explanation": "Thước thẳng phù hợp để đo chiều dài vật nhỏ như bút chì.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Thước thẳng", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Cân đồng hồ", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Bình chia độ", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Nhiệt kế", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 3",
        "questionText": "1 mét bằng bao nhiêu cm?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 3,
        "correctAnswer": ["C"],
        "explanation": "1 m = 100 cm",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "10 cm", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "1000 cm", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "100 cm", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "0.1 cm", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 4",
        "questionText": "Đơn vị đo thể tích chất lỏng là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 4,
        "correctAnswer": ["B"],
        "explanation": "Đơn vị đo thể tích là lít (L) hoặc mét khối (m³).",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "kg", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "lít", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "m", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "giây", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 5",
        "questionText": "Để đo thể tích của một hòn đá nhỏ, ta dùng dụng cụ nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 5,
        "correctAnswer": ["C"],
        "explanation": "Bình chia độ dùng để đo thể tích chất lỏng và vật rắn không thấm nước.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Thước thẳng", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Cân", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Bình chia độ", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Đồng hồ", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 6",
        "questionText": "Đơn vị đo khối lượng là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 6,
        "correctAnswer": ["A"],
        "explanation": "Đơn vị đo khối lượng là kilôgam (kg).",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "kg", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "m", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "lít", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "giây", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 7",
        "questionText": "1 kg bằng bao nhiêu gam?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 7,
        "correctAnswer": ["B"],
        "explanation": "1 kg = 1000 g",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "100 g", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "1000 g", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "10 g", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "10000 g", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 8",
        "questionText": "Dụng cụ dùng để đo khối lượng là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 8,
        "correctAnswer": ["C"],
        "explanation": "Cân dùng để đo khối lượng.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Thước", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Bình chia độ", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Cân", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Nhiệt kế", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 9",
        "questionText": "Giới hạn đo của thước là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 9,
        "correctAnswer": ["A"],
        "explanation": "GHĐ là độ dài lớn nhất ghi trên thước.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Độ dài lớn nhất ghi trên thước", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Độ dài nhỏ nhất ghi trên thước", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Khoảng cách giữa hai vạch chia", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Chiều rộng của thước", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 10",
        "questionText": "Độ chia nhỏ nhất của thước là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 10,
        "correctAnswer": ["C"],
        "explanation": "ĐCNN là khoảng cách giữa hai vạch chia liên tiếp.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Độ dài lớn nhất của thước", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Chiều rộng của thước", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Khoảng cách giữa hai vạch chia liên tiếp", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Độ dày của thước", "optionOrder": 4 }
        ]
      }
    ]
  },
  {
    "title": "Hóa học lớp 6 - Ôn tập: Chất và Sự biến đổi chất",
    "description": "Bài kiểm tra trắc nghiệm ôn tập về chất và sự biến đổi",
    "subject": "Hóa học",
    "gradeLevel": 6,
    "isOfSystem": true,
    "timeLimit": 900,
    "passingScorePercentage": 50,
    "pointsToComplete": 100,
    "pointsToEarn": 100,
    "giftCredits": 10,
    "maxAttemptsPerUser": 3,
    "isPublic": true,
    "isFeatured": true,
    "questions": [
      {
        "questionTitle": "Câu 1",
        "questionText": "Chất nào sau đây là chất rắn?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 1,
        "correctAnswer": ["A"],
        "explanation": "Đá là chất rắn ở điều kiện thường.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Đá", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Nước", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Khí oxy", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Dầu ăn", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 2",
        "questionText": "Nước ở thể khí được gọi là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 2,
        "correctAnswer": ["B"],
        "explanation": "Hơi nước là thể khí của nước.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Nước đá", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Hơi nước", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Nước lỏng", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Băng", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 3",
        "questionText": "Quá trình nước đá tan thành nước là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 3,
        "correctAnswer": ["A"],
        "explanation": "Nóng chảy là quá trình chuyển từ thể rắn sang thể lỏng.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Nóng chảy", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Đông đặc", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Bay hơi", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Ngưng tụ", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 4",
        "questionText": "Chất nào sau đây tan được trong nước?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 4,
        "correctAnswer": ["C"],
        "explanation": "Đường tan được trong nước.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Cát", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Dầu ăn", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Đường", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Nhựa", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 5",
        "questionText": "Không khí là:",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 5,
        "correctAnswer": ["B"],
        "explanation": "Không khí là hỗn hợp của nhiều chất khí.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Chất tinh khiết", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Hỗn hợp", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Chất rắn", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Chất lỏng", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 6",
        "questionText": "Khí nào chiếm tỉ lệ lớn nhất trong không khí?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 6,
        "correctAnswer": ["A"],
        "explanation": "Nitơ chiếm khoảng 78% thể tích không khí.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Nitơ", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Oxy", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Cacbonic", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Hơi nước", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 7",
        "questionText": "Quá trình nào sau đây là sự biến đổi hóa học?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 7,
        "correctAnswer": ["C"],
        "explanation": "Sắt bị gỉ tạo thành chất mới là biến đổi hóa học.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Nước đá tan", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Cồn bay hơi", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Sắt bị gỉ", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Muối tan trong nước", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 8",
        "questionText": "Tính chất nào sau đây là tính chất hóa học?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 8,
        "correctAnswer": ["D"],
        "explanation": "Khả năng cháy là tính chất hóa học.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Màu sắc", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Mùi vị", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Trạng thái", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Khả năng cháy", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 9",
        "questionText": "Để tách muối ra khỏi nước muối, ta dùng phương pháp nào?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 9,
        "correctAnswer": ["B"],
        "explanation": "Cô cạn (làm bay hơi nước) để thu được muối.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Lọc", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Cô cạn", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Chiết", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Chưng cất", "optionOrder": 4 }
        ]
      },
      {
        "questionTitle": "Câu 10",
        "questionText": "Nhiên liệu nào sau đây là nhiên liệu sạch?",
        "questionType": "single_choice",
        "points": 1,
        "questrionOrder": 10,
        "correctAnswer": ["C"],
        "explanation": "Khí hydro khi cháy chỉ tạo thành nước, là nhiên liệu sạch.",
        "answerOptions": [
          { "optionLabel": "A", "optionText": "Than đá", "optionOrder": 1 },
          { "optionLabel": "B", "optionText": "Xăng", "optionOrder": 2 },
          { "optionLabel": "C", "optionText": "Khí hydro", "optionOrder": 3 },
          { "optionLabel": "D", "optionText": "Dầu diesel", "optionOrder": 4 }
        ]
      }
    ]
  }
]
```
