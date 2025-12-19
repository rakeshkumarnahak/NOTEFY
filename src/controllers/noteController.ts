import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';
import { ResourceType } from '@prisma/client';

export const createNote = async (req: AuthRequest, res: Response) => {
  try {
    // legacy support: map question/answer to title/summary if type is missing or implied
    let { type, url, title, summary, question, answer, notebookId } = req.body;

    if (question && answer && !type) {
      type = 'QNA';
      title = question;
      summary = answer;
    }

    if (!req.user || !req.user.id) {
       return res.status(401).json({ message: 'Not authorized' });
    }

    const note = await prisma.resource.create({
      data: {
        type: type || 'TEXT',
        url,
        title,
        summary,
        notebookId,
        userId: req.user.id,
      },
    });
    res.status(201).json(note);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotesByNotebook = async (req: AuthRequest, res: Response) => {
  try {
     if (!req.user || !req.user.id) {
       return res.status(401).json({ message: 'Not authorized' });
    }
    const notes = await prisma.resource.findMany({
      where: { 
        notebookId: req.params.notebookId,
        userId: req.user.id
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notes);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateNote = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
       return res.status(401).json({ message: 'Not authorized' });
    }

    const existing = await prisma.resource.findFirst({
        where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
        return res.status(404).json({ message: 'Note not found' });
    }

    const note = await prisma.resource.update({
      where: { id: req.params.id },
      data: req.body,
    });
    
    res.json(note);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteNote = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
       return res.status(401).json({ message: 'Not authorized' });
    }

    const existing = await prisma.resource.findFirst({
        where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
        return res.status(404).json({ message: 'Note not found' });
    }

    await prisma.resource.delete({
      where: { id: req.params.id },
    });
    res.json({ message: 'Note removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getDueResources = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
         }

        const now = new Date();
        const resources = await prisma.resource.findMany({
            where: {
                userId: req.user.id,
                nextRevisionDate: {
                    lte: now
                },
                isRevised: false 
            }
        });
        res.json(resources);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
