
export interface Scenario {
  id: number;
  description: string;
}

export interface Participant {
  id: string;
  name: string;
  lnurl: string;
  scenarioId: number;
  agreedToOutcome: boolean | null;
}

export enum BetStatus {
  CREATING = 'CREATING',
  OPEN = 'OPEN',
  RESOLVING = 'RESOLVING',
  DISPUTED = 'DISPUTED',
  REFEREE = 'REFEREE',
  CLOSED = 'CLOSED',
}

export interface Bet {
  id: string;
  title: string;
  description: string;
  scenarios: Scenario[];
  amount: number;
  initiator: {
    id: string;
    name: string;
  };
  participants: Participant[];
  status: BetStatus;
  winningScenarioId: number | null;
}

export type AppView = 'create' | 'view_bet';
