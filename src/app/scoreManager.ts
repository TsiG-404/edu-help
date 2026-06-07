export interface ScoreEntry {
    id: number;
    name: string;
    score: number;
    date: string;
  }
  
  const STORAGE_KEY = 'eduhelp_leaderboard';
  
  // Dummy data που θυμίζουν τα arcades
  const dummyData: ScoreEntry[] = [
    { id: 1, name: 'Dm', score: 9500, date: '29/5/2026' },
    { id: 2, name: 'Μαρία Ν.', score: 8800, date: '27/5/2026' },
    { id: 3, name: 'Γιάννης Δ.', score: 8200, date: '25/5/2026' },
    { id: 4, name: 'Ελένη Κ.', score: 7900, date: '28/5/2026' },
    { id: 5, name: 'EduMaster', score: 7500, date: '28/5/2026' },
    { id: 6, name: 'Ανδρέας', score: 6100, date: '20/5/2026' },
    { id: 7, name: 'Σοφία', score: 5800, date: '22/5/2026' },
    { id: 8, name: 'Κώστας', score: 5500, date: '15/5/2026' },
    { id: 9, name: 'Άννα', score: 4100, date: '10/5/2026' },
    { id: 10, name: 'Player1', score: 3000, date: '1/5/2026' }
  ];
  
  export const getLeaderboard = (): ScoreEntry[] => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dummyData));
      return dummyData;
    }
    return JSON.parse(stored);
  };
  
  export const saveNewScore = (name: string, score: number, date: string): void => {
    const currentBoard = getLeaderboard();
    
    const newEntry: ScoreEntry = {
      id: Date.now(),
      name: name || 'Άγνωστος Δάσκαλος',
      score: score,
      date: date
    };
  
    currentBoard.push(newEntry);
    currentBoard.sort((a, b) => b.score - a.score);
    
    // Κρατάμε αυστηρά τη δεκάδα
    const top10 = currentBoard.slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(top10));
  };