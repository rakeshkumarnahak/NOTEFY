import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const addLog = async (req: AuthRequest, res: Response) => {
  try {
    const { content } = req.body;
    const resourceId = req.params.id;

    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Verify resource ownership
    const resource = await prisma.resource.findFirst({
        where: { id: resourceId, userId: req.user.id }
    });

    if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
    }

    const log = await prisma.resourceLog.create({
      data: {
        content,
        resourceId,
      },
    });
    res.status(201).json(log);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getLogs = async (req: AuthRequest, res: Response) => {
  try {
    const resourceId = req.params.id;
    
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Verify resource ownership
    const resource = await prisma.resource.findFirst({
        where: { id: resourceId, userId: req.user.id }
    });

    if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
    }

    const logs = await prisma.resourceLog.findMany({
      where: { resourceId },
      orderBy: { createdAt: 'asc' }
    });
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
