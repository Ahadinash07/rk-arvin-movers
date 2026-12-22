const P: Record<string, string> = {
  house: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  building: "M4 21V5l8-2v18M12 9h8v12M4 21h16M8 8h1M8 12h1M8 16h1M16 13h1M16 17h1",
  office: "M3 8h18v12H3zM8 8V5h8v3M3 13h18",
  sofa: "M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 12a2 2 0 0 1 2 2v2h14v-2a2 2 0 0 1 4 0v5H1v-5a2 2 0 0 1 2-2zM5 21v1M19 21v1",
  truck: "M1 6h13v10H1zM14 10h5l3 3v3h-8M7 19a1.6 1.6 0 1 0 .01 0M18 19a1.6 1.6 0 1 0 .01 0",
  box: "M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8",
  check: "M5 12l5 5 9-10",
  pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11zM12 11.500a1.500 1.500 0 1 0 .01 0",
  phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  chat: "M21 12a8 8 0 0 1-11.500 7.200L4 20l1-4.300A8 8 0 1 1 21 12z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  users: "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.500 10a3.500 3.500 0 1 0 0-.01M21 20v-2a4 4 0 0 0-3-3.800M16 3.200a3.500 3.500 0 0 1 0 6.600",
  tag: "M3 12V4h8l10 10-8 8L3 12zM7.500 8.500h.01",
};
export default function Icon({ name, size = 24, className = "" }: { name: keyof typeof P | string; size?: number; className?: string }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}><path d={P[name] ?? P.box} /></svg>;
}
