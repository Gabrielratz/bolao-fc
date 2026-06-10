// Garante que a página nunca seja menor que 1
export const decrement = (value) => (value > 1 ? value - 1 : 1);

// Se você tiver um total de páginas, pode travar o incremento também
export const increment = (value) => value + 1;
export const gt = (a, b) => a > b;

export const lt = (a, b) => a < b;