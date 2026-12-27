const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const PlayIcon = () => <svg aria-hidden viewBox="0 0 20 20"><path d="M6 4.200v11.600a.8.8 0 0 0 1.220.680l9.300-5.800a.8.8 0 0 0 0-1.360l-9.300-5.800A.8.8 0 0 0 6 4.200z" fill="currentColor" /></svg>;
export const DownIcon = () => <svg aria-hidden viewBox="0 0 20 20" {...line}><path d="M10 3.500v9M6 9l4 4 4-4M4 16.500h12" /></svg>;
export const SoundIcon = ({ off }: { off: boolean }) => (
  <svg aria-hidden viewBox="0 0 24 24" {...line}>
    <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" />
    {off ? <path d="M16 9.500l5 5M21 9.500l-5 5" /> : <path d="M15.500 9.200a4 4 0 0 1 0 5.600M18.300 6.500a8 8 0 0 1 0 11" />}
  </svg>
);
