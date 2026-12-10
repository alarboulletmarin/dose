// Ancienne adresse de dose, avant le renommage en tadose : on y annonce la nouvelle.
export const HOME = 'https://tadose.app';
const OLD_HOSTS = ['dose-ashy-five.vercel.app'];

export const isOldAddress = (host: string): boolean => OLD_HOSTS.includes(host);
