export type DayType = 'A' | 'B' | 'C';

export type Exercise = {
	id: number;
	name: string;
	sets: number;
	rep_min: number;
	rep_max: number;
	rep_unit: 'reps' | 'sec';
	form_cue: string | null;
	notes: string | null;
	/** Custom demo link; when empty the app falls back to a video search. */
	demo_url: string | null;
	/** Days this exercise is currently planned on (empty = library only). */
	days: DayType[];
};

export type LastSet = Pick<LoggedSet, 'set_number' | 'weight_lbs' | 'reps'>;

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
