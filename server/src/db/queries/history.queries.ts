import { pool } from "../../config/db.js";

export type RangeTotals = {
  total_xp: number;
  total_seconds: number;
  total_sessions: number;
};

export type DailyRow = {
  milestone_id: number;
  milestone_title: string;
  subject_title: string;
  progress: number;
  minimum: number | null;
  unit: string | null;
  promised: boolean;
};

export type SubjectRow = {
  subject_id: number;
  title: string;
  seconds: number;
  completed_today: boolean;
};

export type CalendarRow = {
  date: string;
  promised: number;
  done: number;
  has_data: boolean;
};

export async function dbGetRangeTotals(
  userId: number,
  from: string,
  to: string,
): Promise<RangeTotals> {
  const result = await pool.query<RangeTotals>(
    `WITH total_xp AS (
      SELECT COALESCE (SUM(xp.amount),0)::int AS total_xp
      FROM xp_events xp
      JOIN users u ON xp.user_id = u.id
      WHERE xp.user_id = $1
      AND (xp.created_at AT TIME ZONE u.timezone)::date BETWEEN $2::date AND $3::date
    ),
    total_session AS (
      SELECT COUNT(*)::int AS total_sessions,
      COALESCE (SUM(p.actual_seconds),0)::int AS total_seconds
      FROM pomodoro_sessions p
      JOIN users u ON p.user_id = u.id
      WHERE p.user_id = $1
      AND p.status = 'completed'
      AND (p.completed_at AT TIME ZONE u.timezone)::date BETWEEN $2::date AND $3::date
    )
    SELECT tx.total_xp, ts.total_sessions, ts.total_seconds
    FROM total_xp tx
    CROSS JOIN total_session ts;
    `,
    [userId, from, to],
  );
  return result.rows[0]!;
}

export async function dbGetDayDailies(
  userId: number,
  date: string,
): Promise<DailyRow[]> {
  const result = await pool.query<DailyRow>(
    `
    WITH promised AS (
      SELECT sci.milestone_id 
      FROM streak_contract_items sci
      JOIN streak_contracts sc ON sc.id = sci.contract_id
      WHERE sc.user_id = $1 AND sc.week_start_date = date_trunc('week', $2::date::timestamp)::date
      ),
    logged as (
      SELECT dp.milestone_id
      FROM daily_progress dp
      WHERE dp.user_id = $1
      AND dp.progress_date = $2::date
      AND dp.progress > 0),
    ids as (
        SELECT milestone_id FROM promised
        UNION
        SELECT milestone_id FROM logged
        )
    SELECT m.id AS milestone_id,
    m.title AS milestone_title, 
    s.title AS subject_title,
    COALESCE(dp.progress, 0)::int AS progress,
    COALESCE(goal.daily_minimum, m.daily_minimum) AS minimum,
    COALESCE(goal.daily_minimum_unit, m.daily_minimum_unit) AS unit,
    EXISTS (SELECT 1 FROM promised p WHERE p.milestone_id = m.id) AS promised
    FROM ids
    JOIN milestones m ON m.id = ids.milestone_id
    JOIN subjects s ON s.id = m.subject_id
    LEFT JOIN daily_progress dp ON dp.user_id = $1 AND dp.milestone_id = ids.milestone_id AND dp.progress_date = $2::date
    LEFT JOIN LATERAL (
      SELECT mgv.daily_minimum, mgv.daily_minimum_unit
      FROM milestone_goal_versions mgv 
      WHERE mgv.milestone_id = m.id AND mgv.effective_from <= $2::date
      ORDER BY mgv.effective_from DESC
      LIMIT 1
    ) goal ON TRUE
    ORDER BY promised DESC, milestone_title ASC
      `,
    [userId, date],
  );

  return result.rows;
}

export async function dbGetDaySubjects(
  userId: number,
  date: string,
): Promise<SubjectRow[]> {
  const result = await pool.query<SubjectRow>(
    `WITH subjects_touched as (
      SELECT p.subject_id
      FROM pomodoro_sessions p
      JOIN users u ON u.id = p.user_id
      WHERE p.user_id = $1
      AND p.status = 'completed'
      AND (p.completed_at AT TIME ZONE u.timezone)::date = $2::date

      UNION

      SELECT m.subject_id
      FROM daily_progress dp
      JOIN milestones m ON m.id = dp.milestone_id
      WHERE dp.user_id = $1
      AND dp.progress_date = $2::date
      AND dp.progress > 0

      UNION

      SELECT e.subject_id
      FROM xp_events e
      JOIN users u ON u.id = e.user_id
      WHERE e.user_id = $1
      AND e.type = 'subject_completion'
      AND (e.created_at AT TIME ZONE u.timezone)::date = $2::date
      )

      SELECT s.id AS subject_id, 
      s.title,
        COALESCE((
        SELECT SUM(p.actual_seconds)
        FROM pomodoro_sessions p
        JOIN users u ON u.id = p.user_id
        WHERE p.user_id = $1 AND p.subject_id = s.id
        AND p.status = 'completed'
        AND (p.completed_at AT TIME ZONE u.timezone)::date = $2::date
        ),0)::int AS seconds,

      EXISTS (
      SELECT 1 
      FROM xp_events e
      JOIN users u ON u.id = e.user_id
      WHERE e.user_id = $1
        AND e.subject_id = s.id
        AND e.type = 'subject_completion'
        AND (e.created_at AT TIME ZONE u.timezone)::date = $2::date
      ) AS completed_today
      FROM subjects_touched st
      JOIN subjects s ON s.id = st.subject_id
      ORDER BY s.title ASC;
    `,
    [userId, date],
  );
  return result.rows;
}

export async function dbGetCalendarDays(
  userId: number,
  monthStart: string,
): Promise<CalendarRow[]> {
  const result = await pool.query<CalendarRow>(
    `
    WITH days as (
      SELECT generate_series(
      ($2::date - 2)::timestamp,
      ($2::date + INTERVAL '1 month' - INTERVAL '1 day')::timestamp,
      INTERVAL '1 DAY'
      )::date AS day
    )
    SELECT d.day::text AS date,
    COUNT (sci.milestone_id)::int AS promised,
    COUNT (sci.milestone_id) FILTER (WHERE dp.progress >= COALESCE(goal.daily_minimum, m.daily_minimum))::int AS done,
    (
      COUNT(sci.milestone_id) > 0
      AND d.day BETWEEN (u.created_at AT TIME ZONE u.timezone)::date AND (NOW() AT TIME ZONE u.timezone)::date
    ) AS has_data

    FROM days d
    JOIN users u ON u.id = $1


    LEFT JOIN streak_contracts sc
      ON sc.user_id = $1
      AND sc.week_start_date = date_trunc('week', d.day::timestamp)::date
    
    LEFT JOIN streak_contract_items sci
      ON sci.contract_id = sc.id

    LEFT JOIN milestones m
      ON m.id = sci.milestone_id
    
    LEFT JOIN daily_progress dp 
      ON dp.user_id = $1
      AND dp.milestone_id = m.id
      AND dp.progress_date = d.day::date
    
    LEFT JOIN LATERAL (
      SELECT mgv.daily_minimum, mgv.daily_minimum_unit
      FROM milestone_goal_versions mgv 
      WHERE mgv.milestone_id = m.id AND mgv.effective_from <= d.day::date
      ORDER BY mgv.effective_from DESC
      LIMIT 1
    ) goal ON TRUE
    GROUP BY d.day, u.created_at, u.timezone
    ORDER BY d.day ASC;
    `,
    [userId, monthStart],
  );
  return result.rows;
}
