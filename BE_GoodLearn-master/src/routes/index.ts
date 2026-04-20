import { Application } from 'express';
import authRouter from './auth.routes';
import contactRouter from './contact.routes';
import examRouter from './exam.routes';
import reviewAppRouter from './review-app.routes';
import userRouter from './user.routes';
import flashcardRouter from './flashcard.routes';
import testCategoryRouter from './test-category.routes';
import subjectRouter from './subject.routes';
import notificationRouter from './notification.routes';
import paymentRouter from './payment.routes';
import packageRouter from './package.routes';
import categoryRouter from './category.route';
import tagRouter from './tag.route';
import articleRouter from './article.routes';
import songRouter from './song.routes';
import chatRouter from './chat.routes';
import videoRouter from './video.routes';

export default function router(app: Application) {
    app.use('/api/v1/auth', authRouter);
    app.use('/api/v1/contacts', contactRouter);
    app.use('/api/v1/exams', examRouter);
    app.use('/api/v1/reviews', reviewAppRouter);
    app.use('/api/v1/users', userRouter);
    app.use('/api/v1/flashcard-sets', flashcardRouter);
    app.use('/api/v1/test-categories', testCategoryRouter);
    app.use('/api/v1/subjects', subjectRouter);
    app.use('/api/v1/notifications', notificationRouter);
    app.use('/api/v1/payments', paymentRouter);
    app.use('/api/v1/packages', packageRouter);
    app.use('/api/v1/categories', categoryRouter);
    app.use('/api/v1/tags', tagRouter);
    app.use('/api/v1/articles', articleRouter);
    app.use('/api/v1/songs', songRouter);
    app.use('/api/v1/chat', chatRouter);
    app.use('/api/v1/videos', videoRouter);
}
