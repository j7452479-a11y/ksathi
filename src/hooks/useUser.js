import { useContext } from 'react';
import { UserContext } from '../context/UserContextDefinition';

export function useUser() {
  return useContext(UserContext);
}
