
import React, { useState, useMemo } from 'react';
import { Bet, BetStatus, Participant, Scenario } from '../types';
import { SatoshiIcon, UsersIcon, CheckCircleIcon, XCircleIcon, TwitterIcon, ScaleIcon } from './icons';

interface BetDetailsViewProps {
  bet: Bet;
  setBet: React.Dispatch<React.SetStateAction<Bet | null>>;
  currentUser: { id: string; name: string };
}

const InfoCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; }> = ({ icon, label, value }) => (
    <div className="bg-base-300/50 p-4 rounded-lg flex items-center space-x-4">
        <div className="text-brand-accent">{icon}</div>
        <div>
            <p className="text-sm text-text-secondary">{label}</p>
            <p className="text-lg font-semibold">{value}</p>
        </div>
    </div>
);


export const BetDetailsView: React.FC<BetDetailsViewProps> = ({ bet, setBet, currentUser }) => {
    const [selectedScenario, setSelectedScenario] = useState<number | null>(null);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [joinerName, setJoinerName] = useState('');
    const [joinerLnurl, setJoinerLnurl] = useState('');

    const isInitiator = bet.initiator.id === currentUser.id;
    const hasJoined = bet.participants.some(p => p.id === currentUser.id);
    const totalPool = bet.amount * bet.participants.length;

    const winners = useMemo(() => {
        if (bet.status !== BetStatus.CLOSED || bet.winningScenarioId === null) return [];
        return bet.participants.filter(p => p.scenarioId === bet.winningScenarioId);
    }, [bet.status, bet.winningScenarioId, bet.participants]);

    const handleJoinBet = () => {
        if (!selectedScenario || !joinerName.trim() || !joinerLnurl.trim()) {
            alert("Please select a scenario and enter your details.");
            return;
        }
        const newParticipant: Participant = {
            id: `user_${Date.now()}`,
            name: joinerName,
            lnurl: joinerLnurl,
            scenarioId: selectedScenario,
            agreedToOutcome: null,
        };
        setBet(prev => prev ? { ...prev, participants: [...prev.participants, newParticipant] } : null);
        setShowJoinModal(false);
        setJoinerName('');
        setJoinerLnurl('');
        setSelectedScenario(null);
    };

    const handleResolve = (scenarioId: number) => {
        setBet(prev => prev ? { ...prev, status: BetStatus.RESOLVING, winningScenarioId: scenarioId, participants: prev.participants.map(p => ({...p, agreedToOutcome: p.id === currentUser.id ? true : null})) } : null);
    };

    const handleAgreement = (agrees: boolean) => {
        setBet(prev => {
            if (!prev) return null;
            const updatedParticipants = prev.participants.map(p => p.id === currentUser.id ? { ...p, agreedToOutcome: agrees } : p);
            
            const allAgreed = updatedParticipants.every(p => p.agreedToOutcome === true);
            const anyDisagreed = updatedParticipants.some(p => p.agreedToOutcome === false);

            let newStatus = prev.status;
            if (anyDisagreed) {
                newStatus = BetStatus.DISPUTED;
            } else if (allAgreed) {
                newStatus = BetStatus.CLOSED;
            }
            
            return { ...prev, participants: updatedParticipants, status: newStatus };
        });
    };

    const handleReferee = () => {
        // Simulate referee decision
        alert("A referee has been requested. The fee is paid. The referee has decided Scenario 2 is the winner. This is final.");
        setBet(prev => prev ? { ...prev, status: BetStatus.CLOSED, winningScenarioId: 2 } : null);
    };


    const renderStatusBanner = () => {
        switch (bet.status) {
            case BetStatus.OPEN:
                return <div className="p-4 bg-blue-500/20 text-blue-300 rounded-lg">This bet is open for participants to join.</div>;
            case BetStatus.RESOLVING:
                const winningScenario = bet.scenarios.find(s => s.id === bet.winningScenarioId)?.description;
                return <div className="p-4 bg-yellow-500/20 text-yellow-300 rounded-lg"><strong>Resolving:</strong> Initiator has selected "{winningScenario}" as the winner. All participants must agree.</div>;
            case BetStatus.DISPUTED:
                return <div className="p-4 bg-red-500/20 text-red-300 rounded-lg"><strong>Disputed!</strong> Some participants disagree with the outcome. Share on social media or request a referee.</div>;
            case BetStatus.CLOSED:
                const winnerText = bet.scenarios.find(s => s.id === bet.winningScenarioId)?.description;
                return <div className="p-4 bg-green-500/20 text-green-300 rounded-lg"><strong>Bet Closed!</strong> The winning scenario was: "{winnerText}". Payouts are being processed.</div>;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-base-200 p-6 md:p-8 rounded-xl shadow-2xl">
                <h2 className="text-3xl font-bold mb-2">{bet.title}</h2>
                <p className="text-text-secondary mb-6">{bet.description}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                   <InfoCard icon={<SatoshiIcon />} label="Wager per person" value={`${bet.amount.toLocaleString()} sats`} />
                   <InfoCard icon={<UsersIcon />} label="Participants" value={bet.participants.length} />
                   <InfoCard icon={<SatoshiIcon className="w-6 h-6 text-green-400" />} label="Total Pool" value={`${totalPool.toLocaleString()} sats`} />
                </div>

                {renderStatusBanner()}
            </div>

            {bet.status === BetStatus.CLOSED ? (
                 <div className="bg-base-200 p-8 rounded-xl">
                    <h3 className="text-2xl font-bold mb-4">Winners</h3>
                    {winners.length > 0 ? (
                        <div className="space-y-3">
                        <p className="text-text-secondary">The pool of {totalPool.toLocaleString()} sats is distributed among {winners.length} winner(s).</p>
                        {winners.map(w => (
                           <div key={w.id} className="bg-base-300 p-3 rounded-md flex justify-between items-center">
                               <span>{w.name}</span>
                               <span className="text-sm font-mono text-green-400">LNURL: {w.lnurl}</span>
                           </div>
                        ))}
                        </div>
                    ) : <p>No winners for this outcome.</p>}
                 </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Scenarios Section */}
                    <div className="bg-base-200 p-8 rounded-xl">
                        <h3 className="text-2xl font-bold mb-4">Scenarios</h3>
                        <div className="space-y-4">
                            {bet.scenarios.map(scenario => {
                                const participantsInScenario = bet.participants.filter(p => p.scenarioId === scenario.id);
                                const isWinning = bet.winningScenarioId === scenario.id;
                                return (
                                    <div key={scenario.id} 
                                        onClick={() => bet.status === BetStatus.OPEN && !hasJoined && setSelectedScenario(scenario.id)}
                                        className={`p-4 rounded-lg border-2 transition-all 
                                            ${selectedScenario === scenario.id ? 'border-brand-primary bg-brand-primary/20' : 'border-base-300'}
                                            ${bet.status === BetStatus.OPEN && !hasJoined ? 'cursor-pointer hover:border-brand-primary/50' : ''}
                                            ${bet.status === BetStatus.RESOLVING && isWinning ? 'border-yellow-400 bg-yellow-400/10' : ''}
                                            ${bet.status === BetStatus.CLOSED && isWinning ? 'border-green-400 bg-green-400/10' : ''}
                                        `}
                                    >
                                        <p className="font-semibold">{scenario.description}</p>
                                        <div className="text-sm text-text-secondary mt-2">
                                            {participantsInScenario.length > 0 ? (
                                                <div className="flex items-center space-x-2">
                                                    <UsersIcon className="w-4 h-4" />
                                                    <span>{participantsInScenario.map(p => p.name).join(', ')}</span>
                                                </div>
                                            ) : <span>No one has bet on this yet.</span>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {isInitiator && bet.status === BetStatus.OPEN && bet.participants.length > 1 && (
                            <div className="mt-6">
                                <h4 className="font-bold mb-2">Initiator Action: Resolve Bet</h4>
                                <div className="flex flex-wrap gap-2">
                                {bet.scenarios.map(s => (
                                    <button key={s.id} onClick={() => handleResolve(s.id)} className="px-4 py-2 bg-brand-secondary text-white rounded-md text-sm">Select "{s.description}" as Winner</button>
                                ))}
                                </div>
                            </div>
                        )}
                    </div>
                     {/* Actions Section */}
                     <div className="bg-base-200 p-8 rounded-xl">
                        <h3 className="text-2xl font-bold mb-4">Actions</h3>
                        
                        {bet.status === BetStatus.OPEN && !isInitiator && !hasJoined && (
                            <>
                            <p className="text-text-secondary mb-4">You have selected scenario "{bet.scenarios.find(s=>s.id === selectedScenario)?.description}". Enter your details to join.</p>
                            <div className="space-y-4">
                               <input type="text" placeholder="Your Name" value={joinerName} onChange={e => setJoinerName(e.target.value)} className="w-full bg-base-300 p-3 rounded-md" />
                               <input type="text" placeholder="Your LNURL" value={joinerLnurl} onChange={e => setJoinerLnurl(e.target.value)} className="w-full bg-base-300 p-3 rounded-md" />
                               <button onClick={handleJoinBet} disabled={!selectedScenario} className="w-full py-3 text-lg font-bold text-white bg-brand-primary rounded-lg disabled:bg-base-300 disabled:cursor-not-allowed">
                                   Join Bet ({bet.amount.toLocaleString()} sats)
                               </button>
                            </div>
                            </>
                        )}
                         {bet.status === BetStatus.RESOLVING && hasJoined && !isInitiator && (
                            <div>
                                <p className="text-text-secondary mb-4">Do you agree with the outcome?</p>
                                <div className="flex gap-4">
                                <button onClick={() => handleAgreement(true)} className="flex-1 py-3 text-lg font-bold text-white bg-green-600 rounded-lg flex items-center justify-center gap-2">
                                    <CheckCircleIcon /> Agree
                                </button>
                                <button onClick={() => handleAgreement(false)} className="flex-1 py-3 text-lg font-bold text-white bg-red-600 rounded-lg flex items-center justify-center gap-2">
                                    <XCircleIcon /> Disagree
                                </button>
                                </div>
                            </div>
                        )}
                        {bet.status === BetStatus.DISPUTED && (
                            <div className="space-y-4">
                                <p className="text-text-secondary">The result is disputed. Let the crowd decide or call a final referee.</p>
                                 <a 
                                    href={`https://x.com/intent/tweet?text=Bet%20Dispute%3A%20${encodeURIComponent(bet.title)}%0AThe%20proposed%20outcome%20was%20"${encodeURIComponent(bet.scenarios.find(s => s.id === bet.winningScenarioId)?.description || '')}".%0AWhat%20do%20you%20think%3F%20%23GuanaBet`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="w-full py-3 text-lg font-bold text-white bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center gap-2">
                                    <TwitterIcon /> Share on X
                                </a>
                                <button onClick={handleReferee} className="w-full py-3 text-lg font-bold text-white bg-brand-accent hover:bg-amber-600 rounded-lg flex items-center justify-center gap-2">
                                    <ScaleIcon /> Request Referee (extra fee)
                                </button>
                            </div>
                        )}

                        {bet.status !== BetStatus.OPEN && bet.status !== BetStatus.RESOLVING && bet.status !== BetStatus.DISPUTED &&
                         <p className="text-text-secondary">No actions available at this stage.</p>
                        }

                         {hasJoined && bet.status === BetStatus.OPEN && <p className="text-text-secondary">You have joined this bet. Waiting for the event to conclude.</p>}
                     </div>

                </div>
            )}


        </div>
    );
};
