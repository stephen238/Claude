import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { Workshop, Delegate, DelegateResponse, PillarScore, WorkshopResults, PillarResults } from '../types';
import { PILLARS, getPillarById, getDimensionById } from '../data/framework';

interface WorkshopContextType {
  workshops: Workshop[];
  currentWorkshop: Workshop | null;
  currentDelegate: Delegate | null;
  currentResponse: DelegateResponse | null;
  isHost: boolean;

  // Host actions
  createWorkshop: (name: string, clientName: string) => Promise<Workshop>;
  deleteWorkshop: (workshopId: string) => Promise<void>;
  startWorkshop: (workshopId: string) => Promise<void>;
  advancePillar: () => Promise<void>;
  completeWorkshop: () => Promise<void>;
  setCurrentWorkshop: (workshop: Workshop | null) => void;

  // Delegate actions
  joinWorkshop: (inviteCode: string, delegateName?: string) => Promise<boolean>;
  submitPillarScore: (pillarScore: PillarScore) => Promise<void>;

  // Results
  getWorkshopResults: (workshopId: string) => WorkshopResults | null;

  // Loading state
  loading: boolean;
  refreshWorkshops: () => Promise<void>;
}

const WorkshopContext = createContext<WorkshopContextType | undefined>(undefined);

const STORAGE_KEY = 'bonfire_workshops';

const generateInviteCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const WorkshopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [currentWorkshop, setCurrentWorkshop] = useState<Workshop | null>(null);
  const [currentDelegate, setCurrentDelegate] = useState<Delegate | null>(null);
  const [currentResponse, setCurrentResponse] = useState<DelegateResponse | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load workshops from storage
  const loadWorkshops = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        const workshopsWithDates = parsed.map((w: any) => ({
          ...w,
          createdAt: new Date(w.createdAt),
          delegates: w.delegates.map((d: any) => ({
            ...d,
            joinedAt: new Date(d.joinedAt),
          })),
          responses: w.responses.map((r: any) => ({
            ...r,
            submittedAt: r.submittedAt ? new Date(r.submittedAt) : null,
          })),
        }));
        setWorkshops(workshopsWithDates);
      }
    } catch (error) {
      console.error('Failed to load workshops:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save workshops to storage
  const saveWorkshops = async (workshopsToSave: Workshop[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(workshopsToSave));
    } catch (error) {
      console.error('Failed to save workshops:', error);
    }
  };

  useEffect(() => {
    loadWorkshops();
  }, []);

  const refreshWorkshops = async () => {
    await loadWorkshops();
  };

  const createWorkshop = async (name: string, clientName: string): Promise<Workshop> => {
    const newWorkshop: Workshop = {
      id: uuidv4(),
      name,
      clientName,
      createdAt: new Date(),
      inviteCode: generateInviteCode(),
      currentPillarIndex: 0,
      status: 'setup',
      delegates: [],
      responses: [],
    };

    const updatedWorkshops = [...workshops, newWorkshop];
    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);

    setCurrentWorkshop(newWorkshop);
    setIsHost(true);

    return newWorkshop;
  };

  const deleteWorkshop = async (workshopId: string) => {
    const updatedWorkshops = workshops.filter(w => w.id !== workshopId);
    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);

    if (currentWorkshop?.id === workshopId) {
      setCurrentWorkshop(null);
    }
  };

  const startWorkshop = async (workshopId: string) => {
    const updatedWorkshops = workshops.map(w => {
      if (w.id === workshopId) {
        return { ...w, status: 'in_progress' as const, currentPillarIndex: 0 };
      }
      return w;
    });

    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);

    const updated = updatedWorkshops.find(w => w.id === workshopId);
    if (updated) {
      setCurrentWorkshop(updated);
    }
  };

  const advancePillar = async () => {
    if (!currentWorkshop) return;

    const nextIndex = currentWorkshop.currentPillarIndex + 1;
    const updatedWorkshops = workshops.map(w => {
      if (w.id === currentWorkshop.id) {
        return { ...w, currentPillarIndex: nextIndex };
      }
      return w;
    });

    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);

    const updated = updatedWorkshops.find(w => w.id === currentWorkshop.id);
    if (updated) {
      setCurrentWorkshop(updated);
    }
  };

  const completeWorkshop = async () => {
    if (!currentWorkshop) return;

    const updatedWorkshops = workshops.map(w => {
      if (w.id === currentWorkshop.id) {
        return { ...w, status: 'completed' as const };
      }
      return w;
    });

    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);

    const updated = updatedWorkshops.find(w => w.id === currentWorkshop.id);
    if (updated) {
      setCurrentWorkshop(updated);
    }
  };

  const joinWorkshop = async (inviteCode: string, delegateName?: string): Promise<boolean> => {
    const workshop = workshops.find(w => w.inviteCode.toUpperCase() === inviteCode.toUpperCase());

    if (!workshop) {
      return false;
    }

    const delegateNumber = workshop.delegates.length + 1;
    const newDelegate: Delegate = {
      id: uuidv4(),
      name: delegateName || `Delegate ${delegateNumber}`,
      workshopId: workshop.id,
      joinedAt: new Date(),
    };

    const newResponse: DelegateResponse = {
      id: uuidv4(),
      delegateId: newDelegate.id,
      workshopId: workshop.id,
      pillarScores: [],
      submittedAt: null,
      completedPillars: [],
    };

    const updatedWorkshops = workshops.map(w => {
      if (w.id === workshop.id) {
        return {
          ...w,
          delegates: [...w.delegates, newDelegate],
          responses: [...w.responses, newResponse],
        };
      }
      return w;
    });

    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);

    const updated = updatedWorkshops.find(w => w.id === workshop.id);
    if (updated) {
      setCurrentWorkshop(updated);
      setCurrentDelegate(newDelegate);
      setCurrentResponse(newResponse);
      setIsHost(false);
    }

    return true;
  };

  const submitPillarScore = async (pillarScore: PillarScore) => {
    if (!currentWorkshop || !currentDelegate || !currentResponse) return;

    const updatedResponse: DelegateResponse = {
      ...currentResponse,
      pillarScores: [
        ...currentResponse.pillarScores.filter(ps => ps.pillarId !== pillarScore.pillarId),
        pillarScore,
      ],
      completedPillars: [
        ...new Set([...currentResponse.completedPillars, pillarScore.pillarId]),
      ],
    };

    const updatedWorkshops = workshops.map(w => {
      if (w.id === currentWorkshop.id) {
        return {
          ...w,
          responses: w.responses.map(r =>
            r.id === currentResponse.id ? updatedResponse : r
          ),
        };
      }
      return w;
    });

    setWorkshops(updatedWorkshops);
    await saveWorkshops(updatedWorkshops);
    setCurrentResponse(updatedResponse);

    const updated = updatedWorkshops.find(w => w.id === currentWorkshop.id);
    if (updated) {
      setCurrentWorkshop(updated);
    }
  };

  const getWorkshopResults = (workshopId: string): WorkshopResults | null => {
    const workshop = workshops.find(w => w.id === workshopId);
    if (!workshop) return null;

    const pillarResults: PillarResults[] = PILLARS.map(pillar => {
      const scores: number[] = [];
      const descriptions: string[] = [];
      const associatedWords: string[] = [];

      workshop.responses.forEach(response => {
        const pillarScore = response.pillarScores.find(ps => ps.pillarId === pillar.id);
        if (pillarScore) {
          scores.push(pillarScore.score);
          if (pillarScore.description.trim()) {
            descriptions.push(pillarScore.description.trim());
          }
          if (pillarScore.associatedWords.trim()) {
            associatedWords.push(pillarScore.associatedWords.trim());
          }
        }
      });

      const dimension = getDimensionById(pillar.dimensionId);

      return {
        pillarId: pillar.id,
        pillarName: pillar.name,
        dimensionName: dimension?.name || '',
        minScore: scores.length > 0 ? Math.min(...scores) : 0,
        maxScore: scores.length > 0 ? Math.max(...scores) : 0,
        avgScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
        allScores: scores,
        descriptions,
        associatedWords,
      };
    });

    return {
      workshopId: workshop.id,
      workshopName: workshop.name,
      clientName: workshop.clientName,
      totalDelegates: workshop.delegates.length,
      pillarResults,
      completedAt: new Date(),
    };
  };

  return (
    <WorkshopContext.Provider
      value={{
        workshops,
        currentWorkshop,
        currentDelegate,
        currentResponse,
        isHost,
        createWorkshop,
        deleteWorkshop,
        startWorkshop,
        advancePillar,
        completeWorkshop,
        setCurrentWorkshop,
        joinWorkshop,
        submitPillarScore,
        getWorkshopResults,
        loading,
        refreshWorkshops,
      }}
    >
      {children}
    </WorkshopContext.Provider>
  );
};

export const useWorkshop = (): WorkshopContextType => {
  const context = useContext(WorkshopContext);
  if (context === undefined) {
    throw new Error('useWorkshop must be used within a WorkshopProvider');
  }
  return context;
};
