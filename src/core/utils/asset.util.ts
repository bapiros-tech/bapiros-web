// Public files must be prefixed with Vite's base (BASE_URL, "/" today), so never use "/assets/..." directly in TSX.
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
