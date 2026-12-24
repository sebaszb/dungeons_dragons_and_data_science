export type PortraitId = "human" | "dwarf" | "elf";

export type RoomAction = {
  id: string;
  label: string;
  difficulty: number;
  successHint: string;
  failureHint: string;
};

export type Room = {
  id: string;
  title: string;
  description: string;
  image?: string;
  actions: RoomAction[];
};

export type PartyMember = {
  user_id: string;
  display_name: string;
  portrait: string | null;
  turn_order: number;
};

export type ActionLogEntry = {
  id: string;
  user_id: string;
  display_name: string;
  action_id: string;
  action_label: string;
  flavor_text: string | null;
  dice_roll: number;
  difficulty: number;
  success: boolean;
  narration: string;
  created_at: string;
};

export type AdventureState = {
  id: string;
  invite_code: string;
  host_id: string;
  status: string;
  current_turn_user_id: string | null;
  party: PartyMember[];
  log: ActionLogEntry[];
  room: Room;
};
