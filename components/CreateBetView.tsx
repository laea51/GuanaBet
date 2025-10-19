
import React, { useState } from 'react';
import { Bet } from '../types';
import { SatoshiIcon } from './icons';

interface CreateBetViewProps {
  onCreateBet: (betData: Omit<Bet, 'id' | 'initiator' | 'participants' | 'status' | 'winningScenarioId'>) => void;
}

export const CreateBetView: React.FC<CreateBetViewProps> = ({ onCreateBet }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(1000);
  const [scenarios, setScenarios] = useState(['', '', '']);

  const handleScenarioChange = (index: number, value: string) => {
    const newScenarios = [...scenarios];
    newScenarios[index] = value;
    setScenarios(newScenarios);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && description && amount > 0 && scenarios.every(s => s.trim() !== '')) {
      onCreateBet({
        title,
        description,
        amount,
        scenarios: scenarios.map((desc, i) => ({ id: i + 1, description: desc })),
      });
    } else {
      alert('Please fill all fields');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-base-200 p-8 rounded-xl shadow-2xl">
      <h2 className="text-3xl font-bold mb-2 text-center text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
        Create a New Bet
      </h2>
      <p className="text-center text-text-secondary mb-8">Define the event, outcomes, and the wager amount.</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-text-secondary mb-1">Bet Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-base-300 border border-base-300 rounded-md p-3 focus:ring-2 focus:ring-brand-primary focus:outline-none"
            placeholder="e.g., Who wins the next match?"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-text-secondary mb-1">Event Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-base-300 border border-base-300 rounded-md p-3 focus:ring-2 focus:ring-brand-primary focus:outline-none"
            placeholder="Detailed context of the event."
          />
        </div>
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-text-secondary mb-1">Wager Amount (per person)</label>
          <div className="relative">
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full bg-base-300 border border-base-300 rounded-md p-3 pl-10 focus:ring-2 focus:ring-brand-primary focus:outline-none"
              min="1"
            />
            <SatoshiIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-accent" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Possible Scenarios (Outcomes)</label>
          <div className="space-y-3">
            {scenarios.map((scenario, index) => (
              <input
                key={index}
                type="text"
                value={scenario}
                onChange={(e) => handleScenarioChange(index, e.target.value)}
                className="w-full bg-base-300 border border-base-300 rounded-md p-3 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                placeholder={`Scenario ${index + 1}`}
              />
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="w-full py-3 text-lg font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:opacity-90 transition-opacity"
        >
          Fund Bet & Create
        </button>
      </form>
    </div>
  );
};
