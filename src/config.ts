export class Config {
  readonly apiUrl: string;

  constructor() {
    this.apiUrl = import.meta.env.VITE_API_URL || 'https://ocs.batzz.uk/api';
  }
}

export const config = new Config();
