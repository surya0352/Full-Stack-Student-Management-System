import { Award, Building2, UserCheck, Users } from 'lucide-react';

export default function StatsCards({ stats, loading }) {
  const cards = [
    {
      label: 'Total Students',
      value: stats?.totalStudents ?? 0,
      hint: `${stats?.graduatedStudents ?? 0} graduated`,
      icon: Users,
      tone: 'indigo'
    },
    {
      label: 'Active Enrollment',
      value: stats?.activeStudents ?? 0,
      hint: `${stats?.inactiveStudents ?? 0} inactive · ${stats?.suspendedStudents ?? 0} suspended`,
      icon: UserCheck,
      tone: 'emerald'
    },
    {
      label: 'Average GPA',
      value: stats?.averageGpa ? Number(stats.averageGpa).toFixed(2) : '0.00',
      hint: 'On a 4.00 grading scale',
      icon: Award,
      tone: 'amber'
    },
    {
      label: 'Departments',
      value: stats?.totalDepartments ?? 0,
      hint: stats?.departments?.[0]
        ? `Top: ${stats.departments[0].department} (${stats.departments[0].count})`
        : 'No departments yet',
      icon: Building2,
      tone: 'violet'
    }
  ];

  return (
    <section className="stats-grid" aria-label="Student statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.label} className={`stat-card stat-card--${card.tone}`}>
            <div className="stat-card__top">
              <span className="stat-card__label">{card.label}</span>
              <span className={`stat-card__icon stat-card__icon--${card.tone}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-card__value">
              {loading ? <span className="skeleton skeleton--num" /> : card.value}
            </div>
            <p className="stat-card__hint">{card.hint}</p>
          </article>
        );
      })}
    </section>
  );
}
