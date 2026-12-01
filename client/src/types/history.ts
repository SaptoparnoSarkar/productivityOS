export type DayLevel = "none" | "empty" | "low" | "mid" | "full" | "gold";

// Calendar
export type CalendarDay = {
    date:string;
    promised: number;
    done: number;
    level: DayLevel;
}

export type CalendarSummary = {
    xp: number;
    seconds: number;
    sessions: number;
    perfectDays: number;
    bestStreak: number;
}

export type CalendarHistory = {
    month: string;
    days: CalendarDay[];
    summary: CalendarSummary;
}

//Day
export type DayTotals = {
    xp:number;
    seconds: number;
    sessions: number;
}

export type DayDaily = {
    milestoneId: number;
    title: string;
    subjectTitle: string;
    progress: number;
    minimum: number | null;
    unit: string | null; 
    promised: boolean;
    done: boolean;
}

export type DaySubject = {
    subjectId: number;
    title: string;
    seconds: number;
    completed: boolean;    
}

export type DayHistory = {
    date: string;
    totals: DayTotals;
    dailies: DayDaily[];
    subjects: DaySubject[];
}