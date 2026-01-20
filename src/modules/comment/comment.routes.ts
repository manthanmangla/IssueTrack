import { Router } from 'express';
import { CommentRepository } from './comment.repository';
import { CommentService } from './comment.service';
import { CommentController } from './comment.controller';
import { TicketRepository } from '../ticket/ticket.repository';
import { AuthService } from '../auth/auth.service';
import { AuthRepository } from '../auth/auth.repository';
import { authenticate } from '../auth/auth.middleware';

const router = Router();

const commentRepository = new CommentRepository();
const ticketRepository = new TicketRepository();
const commentService = new CommentService(commentRepository, ticketRepository);
const commentController = new CommentController(commentService);

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authenticateMiddleware = authenticate(authService);

// All comment routes require authentication
router.use(authenticateMiddleware);

router.post('/', commentController.createComment);
router.get('/ticket/:ticketId', commentController.getCommentsByTicketId);
router.get('/:id', commentController.getCommentById);
router.patch('/:id', commentController.updateComment);
router.delete('/:id', commentController.deleteComment);

export default router;

