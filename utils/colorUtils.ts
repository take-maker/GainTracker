
export const getFocusColorClass = (focus: string): string => {
    const focusLower = focus.toLowerCase();
    if (focusLower.includes('chest')) return 'bg-blue-500';
    if (focusLower.includes('back')) return 'bg-red-500';
    if (focusLower.includes('leg') || focusLower.includes('glutes')) return 'bg-green-500';
    if (focusLower.includes('shoulder')) return 'bg-yellow-500';
    if (focusLower.includes('arm') || focusLower.includes('bicep') || focusLower.includes('tricep')) return 'bg-purple-500';
    if (focusLower.includes('core') || focusLower.includes('abs')) return 'bg-orange-500';
    if (focusLower.includes('full body')) return 'bg-teal-500';
    return 'bg-gray-400'; // Default color
};
