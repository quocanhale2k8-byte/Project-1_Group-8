import programs from '../data/programs.json' with { type: 'json' }
import majors from '../data/majors.json' with { type: 'json' }
import groups from '../data/groups.json' with { type: 'json' }
import profiles from '../data/profiles.json' with { type: 'json' }
import questions from '../data/quiz_questions.json' with { type: 'json' }
import costs from '../data/living_costs.json' with { type: 'json' }
import handbook from '../data/handbook.json' with { type: 'json' }
import employment from '../data/employment.json' with { type: 'json' }
import schools from '../data/universities.json' with { type: 'json' }
const byId = Object.fromEntries(majors.map((m) => [m.id, m]))
const rows = programs.map((p) => ({
  ...p,
  group: byId[p.majorId].group,
  groupName: groups.find((g) => g.id === byId[p.majorId].group)?.name,
  profile: profiles[p.majorId],
}))
const cities = [...new Set(rows.map((p) => p.city))]
const years = [...new Set(rows.map((p) => p.year))].sort().reverse()
export {
  rows,
  groups,
  majors,
  profiles,
  questions,
  costs,
  handbook,
  employment,
  schools,
  cities,
  years,
}
