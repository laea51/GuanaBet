
import React, { useState, useCallback } from 'react';
import { Bet, BetStatus, AppView, Participant, Scenario } from './types';
import { CreateBetView } from './components/CreateBetView';
import { BetDetailsView } from './components/BetDetailsView';

const Header: React.FC<{ onCreateNew: () => void }> = ({ onCreateNew }) => (
  <header className="bg-base-200/50 backdrop-blur-lg sticky top-0 z-10">
    <div className="container mx-auto px-4 py-3 flex justify-between items-center">
      <div className="flex items-center space-x-2">
        <div className="w-10 h-10 bg-gradient-to-tr from-brand-primary to-brand-secondary rounded-lg flex items-center justify-center font-bold text-xl">
          G
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary">
          GuanaBet
        </h1>
      </div>
       <button
        onClick={onCreateNew}
        className="px-4 py-2 bg-brand-primary hover:bg-opacity-80 text-white rounded-md transition-colors"
      >
        New Bet
      </button>
    </div>
  </header>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('create');
  const [bet, setBet] = useState<Bet | null>(null);
  const [currentUser, setCurrentUser] = useState({ id: 'user_initiator', name: 'You' });

  const createNewBet = useCallback((newBetData: Omit<Bet, 'id' | 'initiator' | 'participants' | 'status' | 'winningScenarioId'>) => {
    const initiatorParticipant: Participant = {
      id: currentUser.id,
      name: currentUser.name,
      lnurl: 'lnurl_initiator_placeholder', // Placeholder
      scenarioId: newBetData.scenarios[0].id, // Initiator defaults to first scenario
      agreedToOutcome: null,
    };
    const newBet: Bet = {
      id: `bet_${Date.now()}`,
      ...newBetData,
      initiator: currentUser,
      participants: [initiatorParticipant],
      status: BetStatus.OPEN,
      winningScenarioId: null,
    };
    setBet(newBet);
    setCurrentView('view_bet');
  }, [currentUser]);
  
  const handleCreateNew = () => {
      setBet(null);
      setCurrentView('create');
  };

  return (
    <div className="min-h-screen bg-base-100 font-sans">
      <Header onCreateNew={handleCreateNew} />
      <main className="container mx-auto p-4 md:p-8">
        {currentView === 'create' && <CreateBetView onCreateBet={createNewBet} />}
        {currentView === 'view_bet' && bet && (
          <BetDetailsView
            bet={bet}
            setBet={setBet}
            currentUser={currentUser}
          />
        )}
      </main>
      <footer className="text-center p-4 text-text-secondary/50 text-sm">
        <p>GuanaBet - Trustless Peer-to-Peer Betting. Backend in Python.</p>
      </footer>
    </div>
  );
};

export default App;
