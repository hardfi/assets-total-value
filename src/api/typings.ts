export type Item = {
  name: string;
  status: Status;
  uuid: string;
  list?: number;
};

export type ItemForm = Optional<Item, 'uuid'>;

export type LiabilityItem = {
  uuid?: string;
  name: string;
  amount: number;
};

export enum Status {
  IN_LIST = '0',
  IN_CART = '1',
  IN_HISTORY = '2',
}

export type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>;

export enum BabyEventType {
  SLEEP = 'sleep',
  FEEDING = 'feeding',
  POOP = 'poop',
  PEE = 'pee',
  BATH = 'bath',
  // Kept so rows logged before the supplements picker existed still render.
  VITAMIN = 'vitamin',
  VITAMIN_D = 'vitamin_d',
  IRON = 'iron',
  VITAMIN_B = 'vitamin_b',
  PROBIOTIC = 'probiotic',
  DICOGEL = 'dicogel',
  ESPUMISAN = 'espumisan',
  EYE_DROPS = 'eye_drops',
  // Anything typed by hand in the picker; the name itself lives in `note`.
  OTHER_MEDICINE = 'other_medicine',
}

export type BabyEvent = {
  uuid?: string;
  type: BabyEventType;
  started_at: string;
  ended_at?: string | null;
  amount_ml?: number | null;
  note?: string | null;
};

export type BabyEventForm = Pick<BabyEvent, 'type' | 'started_at'> & { note?: string };
