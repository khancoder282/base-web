import { useQuery } from '@tanstack/react-query';
import { fetch } from '../utils/eden';

export const useConfig = () => {
    return useQuery({
        queryKey: ['config'],
        queryFn: async () => {
            const { data, error } = await fetch('/api/config', {
                method: 'GET'
            });
            if (error) throw error;
            return data;
        },
        staleTime: Infinity,
    });
};
