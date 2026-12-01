import { CalendarHistory, DayHistory } from "@/types/history";
import { apiClient } from "../apiClient";
import { DateQueryInput, MonthQueryInput } from "@/schemas/history.schema";

type Envelope<T> = {message: string; data: T};

export async function fetchCalendar({month} : MonthQueryInput ): Promise<CalendarHistory> {
    const response = await apiClient<Envelope<CalendarHistory>>(`/api/history/calendar?month=${month}`);
    return response.data;
}

export async function fetchDay({date} : DateQueryInput): Promise<DayHistory> {
    const response = await apiClient<Envelope<DayHistory>>(`/api/history/day?date=${date}`);
    return response.data;
}
