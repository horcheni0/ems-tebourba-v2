import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all clients with their cards
export const getAllClients = async (req: Request, res: Response) => {
  try {
    const clients = await prisma.client.findMany({
      include: {
        cartes: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      },
      orderBy: {
        nom: 'asc'
      }
    });

    res.json({
      success: true,
      data: clients
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch clients'
    });
  }
};

// Get a specific client by ID with their cards
export const getClientById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        cartes: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    console.error('Error fetching client:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch client'
    });
  }
};

// Create a new client
export const createClient = async (req: Request, res: Response) => {
  try {
    const { nom, code, email, telephone, adresse, contactPrincipal, notes } = req.body;

    // Validate required fields
    if (!nom || !code) {
      return res.status(400).json({
        success: false,
        error: 'Client name and code are required'
      });
    }

    // Check if client code already exists
    const existingClient = await prisma.client.findUnique({
      where: { code }
    });

    if (existingClient) {
      return res.status(400).json({
        success: false,
        error: 'Client code already exists'
      });
    }

    const client = await prisma.client.create({
      data: {
        nom,
        code,
        email,
        telephone,
        adresse,
        contactPrincipal,
        notes
      },
      include: {
        cartes: true
      }
    });

    res.status(201).json({
      success: true,
      data: client,
      message: 'Client created successfully'
    });
  } catch (error) {
    console.error('Error creating client:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create client'
    });
  }
};

// Update a client
export const updateClient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nom, code, email, telephone, adresse, contactPrincipal, notes } = req.body;

    // Check if client exists
    const existingClient = await prisma.client.findUnique({
      where: { id }
    });

    if (!existingClient) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }

    // Check if new code conflicts with another client
    if (code && code !== existingClient.code) {
      const codeExists = await prisma.client.findUnique({
        where: { code }
      });

      if (codeExists) {
        return res.status(400).json({
          success: false,
          error: 'Client code already exists'
        });
      }
    }

    const client = await prisma.client.update({
      where: { id },
      data: {
        nom,
        code,
        email,
        telephone,
        adresse,
        contactPrincipal,
        notes
      },
      include: {
        cartes: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    res.json({
      success: true,
      data: client,
      message: 'Client updated successfully'
    });
  } catch (error) {
    console.error('Error updating client:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update client'
    });
  }
};

// Delete a client
export const deleteClient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if client exists
    const existingClient = await prisma.client.findUnique({
      where: { id },
      include: {
        cartes: true
      }
    });

    if (!existingClient) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }

    // Delete client (cards will be deleted automatically due to cascade)
    await prisma.client.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Client deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting client:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete client'
    });
  }
};

// Get all client cards
export const getAllClientCards = async (req: Request, res: Response) => {
  try {
    const cards = await prisma.clientCard.findMany({
      include: {
        client: {
          select: {
            id: true,
            nom: true,
            code: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: cards
    });
  } catch (error) {
    console.error('Error fetching client cards:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch client cards'
    });
  }
};

// Get client cards by client ID
export const getClientCardsByClientId = async (req: Request, res: Response) => {
  try {
    const { clientId } = req.params;

    const cards = await prisma.clientCard.findMany({
      where: { clientId },
      include: {
        client: {
          select: {
            id: true,
            nom: true,
            code: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: cards
    });
  } catch (error) {
    console.error('Error fetching client cards:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch client cards'
    });
  }
};

// Create a new client card
export const createClientCard = async (req: Request, res: Response) => {
  try {
    const { nom, code, description, specifications, clientId } = req.body;

    // Validate required fields
    if (!nom || !code || !clientId) {
      return res.status(400).json({
        success: false,
        error: 'Card name, code, and client ID are required'
      });
    }

    // Check if client exists
    const client = await prisma.client.findUnique({
      where: { id: clientId }
    });

    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }

    const card = await prisma.clientCard.create({
      data: {
        nom,
        code,
        description,
        specifications,
        clientId
      },
      include: {
        client: {
          select: {
            id: true,
            nom: true,
            code: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: card,
      message: 'Client card created successfully'
    });
  } catch (error) {
    console.error('Error creating client card:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create client card'
    });
  }
};

// Update a client card
export const updateClientCard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nom, code, description, specifications } = req.body;

    // Check if card exists
    const existingCard = await prisma.clientCard.findUnique({
      where: { id }
    });

    if (!existingCard) {
      return res.status(404).json({
        success: false,
        error: 'Client card not found'
      });
    }

    const card = await prisma.clientCard.update({
      where: { id },
      data: {
        nom,
        code,
        description,
        specifications
      },
      include: {
        client: {
          select: {
            id: true,
            nom: true,
            code: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: card,
      message: 'Client card updated successfully'
    });
  } catch (error) {
    console.error('Error updating client card:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update client card'
    });
  }
};

// Delete a client card
export const deleteClientCard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if card exists
    const existingCard = await prisma.clientCard.findUnique({
      where: { id }
    });

    if (!existingCard) {
      return res.status(404).json({
        success: false,
        error: 'Client card not found'
      });
    }

    await prisma.clientCard.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Client card deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting client card:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete client card'
    });
  }
};

// Get client statistics
export const getClientStats = async (req: Request, res: Response) => {
  try {
    const totalClients = await prisma.client.count();
    const totalCards = await prisma.clientCard.count();
    
    const clientsWithMostCards = await prisma.client.findMany({
      include: {
        _count: {
          select: {
            cartes: true
          }
        }
      },
      orderBy: {
        cartes: {
          _count: 'desc'
        }
      },
      take: 5
    });

    res.json({
      success: true,
      data: {
        totalClients,
        totalCards,
        clientsWithMostCards: clientsWithMostCards.map(client => ({
          id: client.id,
          nom: client.nom,
          code: client.code,
          cardCount: client._count.cartes
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching client stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch client statistics'
    });
  }
};
