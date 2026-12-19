import { useContext } from 'react';
import { AgentContext } from '../context/AgentContextDefinition';

export const useAgent = () => useContext(AgentContext);
