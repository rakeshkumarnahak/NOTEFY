import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const createNotebook = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description } = req.body;
    
    // Check if user is authenticated
    if (!req.user || !req.user.id) {
       return res.status(401).json({ message: 'Not authorized' });
    }

    const notebook = await prisma.notebook.create({
      data: {
        title,
        description,
        userId: req.user.id,
      },
    });
    res.status(201).json(notebook);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotebooks = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
     }

    const notebooks = await prisma.notebook.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notebooks);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotebookById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }
    const notebook = await prisma.notebook.findFirst({
      where: { 
        id: req.params.id,
        userId: req.user.id 
      },
      include: { resources: true } // Include resources if needed
    });
    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }
    res.json(notebook);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateNotebook = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Ensure ownership before update
    const existing = await prisma.notebook.findFirst({
        where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
        return res.status(404).json({ message: 'Notebook not found or unauthorized' });
    }

    const notebook = await prisma.notebook.update({
      where: { id: req.params.id },
      data: req.body,
    });
    
    res.json(notebook);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteNotebook = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Ensure ownership
    const existing = await prisma.notebook.findFirst({
        where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
        return res.status(404).json({ message: 'Notebook not found or unauthorized' });
    }

    await prisma.notebook.delete({
      where: { id: req.params.id },
    });
    res.json({ message: 'Notebook removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
