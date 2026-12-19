import { EventEmitter } from 'events';

class AgentEventBus extends EventEmitter {
  private static instance: AgentEventBus;

  private constructor() {
    super();
  }

  public static getInstance(): AgentEventBus {
    if (!AgentEventBus.instance) {
      AgentEventBus.instance = new AgentEventBus();
    }
    return AgentEventBus.instance;
  }
}

export const EventBus = AgentEventBus.getInstance();

export enum AgentEvents {
  TRANSACTION_RECEIVED = 'TRANSACTION_RECEIVED',
  TRANSACTION_PROCESSED = 'TRANSACTION_PROCESSED',
  DDSB_UPDATED = 'DDSB_UPDATED',
  RISK_ALERT = 'RISK_ALERT',
  NUDGE_REQUIRED = 'NUDGE_REQUIRED',
  GROWTH_OPPORTUNITY = 'GROWTH_OPPORTUNITY',
  MEMORY_UPDATED = 'MEMORY_UPDATED',
}
