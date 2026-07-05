import axios from 'axios';

const RAPIDAPI_KEY = '65d52fdba4msh1ebf77b769b11efp15acbajsn62fa512fbdee';

// Cricket API
const cricketHeaders = {
  'x-rapidapi-key': RAPIDAPI_KEY,
  'x-rapidapi-host': 'unofficial-cricbuzz.p.rapidapi.com',
};

const CRICKET_BASE = 'https://unofficial-cricbuzz.p.rapidapi.com';

export const cricketAPI = {
  getLive: () => axios.get(`${CRICKET_BASE}/matches/list?matchState=live`, { headers: cricketHeaders }),
  getRecent: () => axios.get(`${CRICKET_BASE}/matches/list?matchState=recent`, { headers: cricketHeaders }),
  getSchedule: () => axios.get(`${CRICKET_BASE}/matches/get-schedules?matchState=upcoming`, { headers: cricketHeaders }),
};

// Football API
const footballHeaders = {
  'x-rapidapi-key': RAPIDAPI_KEY,
  'x-rapidapi-host': 'free-api-live-football-data.p.rapidapi.com',
};

const FOOTBALL_BASE = 'https://free-api-live-football-data.p.rapidapi.com';

export const footballAPI = {
  getLive: () => axios.get(`${FOOTBALL_BASE}/football-current-live`, { headers: footballHeaders }),
  getByDate: (date) => axios.get(`${FOOTBALL_BASE}/football-get-matches-by-date?date=${date}`, { headers: footballHeaders }),
};
