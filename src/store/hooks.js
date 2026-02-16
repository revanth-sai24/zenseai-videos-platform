import { useDispatch, useSelector } from 'react-redux';

export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;

export const useAuth = () => useAppSelector(state => state.auth);
export const useConnections = () => useAppSelector(state => state.connections);
export const useUI = () => useAppSelector(state => state.ui);
export const useDashboard = () => useAppSelector(state => state.dashboard);

// Data profiling hooks
export const useDataProfiling = () => useAppSelector(state => state.dataProfiling);
