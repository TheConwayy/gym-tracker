export type DayType = 'A' | 'B' | 'C';

export type Exercise = {
	id: number;
	name: string;
	day_type: DayType | null;
	order_index: number;
	sets: number;
	rep_min: number;
	rep_max: number;
	rep_unit: 'reps' | 'sec';
	form_cue: string | null;
	notes: string | null;
};

export type Session = {
	id: number;
	performed_at: string;
	day_type: DayType;
	notes: string | null;
};

export type LoggedSet = {
	id: number;
	session_id: number;
	exercise_id: number;
	set_number: number;
	weight_lbs: number;
	reps: number;
};

export type BodyWeightEntry = {
	id: number;
	logged_at: string;
	weight_lbs: number;
	note: string | null;
};
