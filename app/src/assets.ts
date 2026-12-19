const base = import.meta.env.BASE_URL;

export const icon = (name: string) => `${base}icons/${name}.svg`;
export const pose = (name: string) => `${base}poses/${name}.svg`;
export const brand = (name: string) => `${base}brand/${name}.svg`;
