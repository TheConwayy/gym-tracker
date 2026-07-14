export type ExerciseSeed = {
	name: string;
	day_type: 'A' | 'B' | 'C';
	order_index: number;
	sets: number;
	rep_min: number;
	rep_max: number;
	rep_unit: 'reps' | 'sec';
	form_cue: string;
	notes: string | null;
};

export const exerciseSeed: ExerciseSeed[] = [
	// Day A — Lower Body + Core
	{
		name: 'Leg Press (or Back Squat)',
		day_type: 'A',
		order_index: 0,
		sets: 3,
		rep_min: 8,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: "Push through heels, don't let knees cave in.",
		notes: 'Leg press is easier on the knees at higher bodyweight while you build a base.'
	},
	{
		name: 'Romanian Deadlift',
		day_type: 'A',
		order_index: 1,
		sets: 3,
		rep_min: 8,
		rep_max: 10,
		rep_unit: 'reps',
		form_cue: 'Hinge hips back, soft knees, bar stays close to legs.',
		notes: 'Hinge at the hips, slight knee bend — feel it in hamstrings/glutes.'
	},
	{
		name: 'Walking Lunges',
		day_type: 'A',
		order_index: 2,
		sets: 2,
		rep_min: 10,
		rep_max: 10,
		rep_unit: 'reps',
		form_cue: 'Front knee tracks over ankle, torso upright.',
		notes: 'Per leg. Bodyweight to start, or holding light dumbbells.'
	},
	{
		name: 'Seated Leg Curl',
		day_type: 'A',
		order_index: 3,
		sets: 3,
		rep_min: 10,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: 'Squeeze heels toward glutes, control the release.',
		notes: null
	},
	{
		name: 'Standing Calf Raise',
		day_type: 'A',
		order_index: 4,
		sets: 3,
		rep_min: 12,
		rep_max: 15,
		rep_unit: 'reps',
		form_cue: 'Rise onto toes, pause, lower slow and full range.',
		notes: null
	},
	{
		name: 'Plank',
		day_type: 'A',
		order_index: 5,
		sets: 3,
		rep_min: 30,
		rep_max: 45,
		rep_unit: 'sec',
		form_cue: "Straight line head-to-heel, brace core, don't sag hips.",
		notes: 'Core stability — carries over to job-related bracing.'
	},
	// Day B — Upper Body Push
	{
		name: 'Flat Bench Press',
		day_type: 'B',
		order_index: 0,
		sets: 3,
		rep_min: 6,
		rep_max: 10,
		rep_unit: 'reps',
		form_cue: 'Bar to mid-chest, elbows ~45°, drive up.',
		notes: 'Main chest builder.'
	},
	{
		name: 'Seated Dumbbell Overhead Press',
		day_type: 'B',
		order_index: 1,
		sets: 3,
		rep_min: 8,
		rep_max: 10,
		rep_unit: 'reps',
		form_cue: "Press straight overhead, ribs down, don't overarch back.",
		notes: 'Shoulders.'
	},
	{
		name: 'Incline Dumbbell Press',
		day_type: 'B',
		order_index: 2,
		sets: 3,
		rep_min: 10,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: 'Press up and slightly in, control the descent.',
		notes: 'Upper chest.'
	},
	{
		name: 'Cable/Band Triceps Pushdown',
		day_type: 'B',
		order_index: 3,
		sets: 3,
		rep_min: 10,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: 'Elbows pinned to sides, extend fully, no swinging.',
		notes: null
	},
	{
		name: 'Dumbbell Lateral Raise',
		day_type: 'B',
		order_index: 4,
		sets: 3,
		rep_min: 12,
		rep_max: 15,
		rep_unit: 'reps',
		form_cue: 'Raise to shoulder height, lead with elbows, light weight.',
		notes: 'Light weight, controlled.'
	},
	{
		name: "Farmer's Carry",
		day_type: 'B',
		order_index: 5,
		sets: 3,
		rep_min: 30,
		rep_max: 40,
		rep_unit: 'sec',
		form_cue: 'Stand tall, shoulders back, walk with control.',
		notes: 'Heavy dumbbells/kettlebells — grip and core carryover to restraint work.'
	},
	// Day C — Upper Body Pull
	{
		name: 'Lat Pulldown',
		day_type: 'C',
		order_index: 0,
		sets: 3,
		rep_min: 8,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: 'Pull bar to upper chest, squeeze shoulder blades down.',
		notes: 'Builds toward pull-ups over time.'
	},
	{
		name: 'Seated Cable Row',
		day_type: 'C',
		order_index: 1,
		sets: 3,
		rep_min: 8,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: 'Pull to torso, elbows close, chest up, no leaning back hard.',
		notes: null
	},
	{
		name: 'One-Arm Dumbbell Row',
		day_type: 'C',
		order_index: 2,
		sets: 3,
		rep_min: 10,
		rep_max: 10,
		rep_unit: 'reps',
		form_cue: 'Flat back, pull elbow up and back, squeeze at top.',
		notes: 'Per side.'
	},
	{
		name: 'Face Pull',
		day_type: 'C',
		order_index: 3,
		sets: 3,
		rep_min: 12,
		rep_max: 15,
		rep_unit: 'reps',
		form_cue: 'Pull to face height, elbows high, rotate shoulders back.',
		notes: 'Shoulder health, posture.'
	},
	{
		name: 'Dumbbell Bicep Curl',
		day_type: 'C',
		order_index: 4,
		sets: 3,
		rep_min: 10,
		rep_max: 12,
		rep_unit: 'reps',
		form_cue: 'Elbows fixed at sides, curl up, control the lower.',
		notes: null
	},
	{
		name: 'Hanging Knee Raise',
		day_type: 'C',
		order_index: 5,
		sets: 3,
		rep_min: 10,
		rep_max: 15,
		rep_unit: 'reps',
		form_cue: 'Raise knees toward chest, avoid swinging body.',
		notes: 'Core.'
	}
];
