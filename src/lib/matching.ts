export interface UserMatchInput {
  skills: string[];
  years_experience: number;
  previous_companies: string[];
  projects: string[];
  interests: string[];
  preferred_roles: string[];
  preferred_industries: string[];
  preferred_stages: string[];
  preferred_locations: string[];
  open_to_remote: boolean;
}

export interface FounderMatchTarget {
  founder_id: string;
  founder_name: string;
  founder_designation: string;
  founder_bio: string;
  founder_past_companies: string[];
  founder_focus_areas: string[];
  startup_id: string;
  startup_name: string;
  startup_description: string;
  startup_industry: string;
  startup_headquarters: string;
  startup_stage: string;
  startup_stage_verified: boolean;
  startup_tech_stack: string[];
  startup_target_roles: string[];
}

export interface MatchBreakdown {
  total_score: number;
  skill_score: number;
  industry_score: number;
  role_score: number;
  experience_score: number;
  location_score: number;
  stage_score: number;
  matched_skills: string[];
  matched_roles: string[];
  reasons: string[];
}

function normalizeToken(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+#.]/g, ' ').trim();
}

function tokenOverlap(a: string[], b: string[]): string[] {
  const bNorm = b.map((item) => ({ raw: item, norm: normalizeToken(item) }));
  const matched: string[] = [];
  for (const itemA of a) {
    const normA = normalizeToken(itemA);
    if (!normA) continue;
    const hit = bNorm.find(
      (itemB) =>
        itemB.norm === normA ||
        itemB.norm.includes(normA) ||
        normA.includes(itemB.norm)
    );
    if (hit && !matched.includes(itemA)) {
      matched.push(itemA);
    }
  }
  return matched;
}

export function computeFounderMatch(
  user: UserMatchInput,
  target: FounderMatchTarget
): MatchBreakdown {
  // 1. Skill relevance (30%)
  const targetSkillPool = [
    ...target.startup_tech_stack,
    ...target.founder_focus_areas,
  ];
  const matchedSkills = tokenOverlap(user.skills, targetSkillPool);
  let skillScore = 20; // baseline when user has skills
  if (user.skills.length === 0) {
    skillScore = 40; // neutral baseline before onboarding
  } else if (target.startup_tech_stack.length > 0) {
    const ratio = matchedSkills.length / Math.min(user.skills.length, Math.max(target.startup_tech_stack.length, 3));
    skillScore = Math.min(100, Math.round(20 + ratio * 80));
  }

  // 2. Industry alignment (20%)
  let industryScore = 45;
  const industryMatch = user.preferred_industries.some(
    (ind) => normalizeToken(ind) === normalizeToken(target.startup_industry)
  );
  const interestText = user.interests.join(' ').toLowerCase();
  const focusMatch = target.founder_focus_areas.some((f) =>
    interestText.includes(f.toLowerCase())
  );
  if (user.preferred_industries.length === 0) {
    industryScore = 55;
  } else if (industryMatch) {
    industryScore = 100;
  } else if (focusMatch) {
    industryScore = 75;
  } else {
    industryScore = 25;
  }

  // 3. Role alignment (20%)
  const matchedRoles = tokenOverlap(user.preferred_roles, target.startup_target_roles);
  let roleScore = 50;
  if (user.preferred_roles.length === 0) {
    roleScore = 55;
  } else if (matchedRoles.length > 0) {
    roleScore = Math.min(100, 75 + matchedRoles.length * 15);
  } else {
    // Check partial engineering/product keyword overlap
    const userRoleWords = user.preferred_roles.join(' ').toLowerCase();
    const targetRoleWords = target.startup_target_roles.join(' ').toLowerCase();
    if (
      (userRoleWords.includes('engineer') && targetRoleWords.includes('engineer')) ||
      (userRoleWords.includes('developer') && targetRoleWords.includes('engineer'))
    ) {
      roleScore = 70;
    } else {
      roleScore = 30;
    }
  }

  // 4. Experience relevance (15%)
  let experienceScore = 55;
  const stage = target.startup_stage;
  if (user.years_experience <= 2) {
    // Early-stage startups & Seed/Series A often value hungry builders & grads
    experienceScore = stage === 'Seed' || stage === 'Pre-seed' ? 88 : stage === 'Series A' ? 80 : 65;
  } else if (user.years_experience <= 5) {
    experienceScore = stage === 'Series A' || stage === 'Series B+' ? 90 : 80;
  } else {
    experienceScore = stage === 'Series B+' ? 92 : 75;
  }
  if (user.projects.length > 0 || user.previous_companies.length > 0) {
    experienceScore = Math.min(100, experienceScore + 8);
  }

  // 5. Location / remote preference (10%)
  let locationScore = 50;
  const hqMatch = user.preferred_locations.some(
    (loc) =>
      normalizeToken(loc) === normalizeToken(target.startup_headquarters) ||
      normalizeToken(loc) === 'remote'
  );
  if (user.preferred_locations.length === 0) {
    locationScore = user.open_to_remote ? 80 : 60;
  } else if (hqMatch) {
    locationScore = 100;
  } else if (user.open_to_remote) {
    locationScore = 65;
  } else {
    locationScore = 25;
  }

  // 6. Startup stage preference (5%)
  let stageScore = 60;
  if (user.preferred_stages.length === 0) {
    stageScore = 70;
  } else if (!target.startup_stage_verified || target.startup_stage === 'Unknown') {
    stageScore = 50;
  } else if (
    user.preferred_stages.some(
      (st) => normalizeToken(st) === normalizeToken(target.startup_stage)
    )
  ) {
    stageScore = 100;
  } else {
    stageScore = 30;
  }

  const totalScore = Math.round(
    skillScore * 0.3 +
      industryScore * 0.2 +
      roleScore * 0.2 +
      experienceScore * 0.15 +
      locationScore * 0.1 +
      stageScore * 0.05
  );

  // Build 3 specific, truthful reasons
  const reasons: string[] = [];
  if (matchedSkills.length > 0) {
    reasons.push(
      `Your skills (${matchedSkills.slice(0, 3).join(', ')}) align directly with ${target.startup_name}'s stack.`
    );
  } else {
    reasons.push(
      `${target.startup_name} builds in ${target.startup_industry} using ${target.startup_tech_stack.slice(0, 3).join(', ')}.`
    );
  }

  if (industryMatch) {
    reasons.push(
      `Matches your preferred ${target.startup_industry} industry and ${target.founder_name}'s focus on ${target.founder_focus_areas.slice(0, 2).join(' & ')}.`
    );
  } else if (matchedRoles.length > 0) {
    reasons.push(
      `Targets your preferred role (${matchedRoles[0]}) at a ${target.startup_stage_verified ? target.startup_stage : 'growing'} Indian startup.`
    );
  } else {
    reasons.push(
      `${target.founder_name} (${target.founder_designation}) leads ${target.founder_focus_areas.slice(0, 2).join(' & ')} at ${target.startup_name}.`
    );
  }

  if (hqMatch) {
    reasons.push(
      `Headquartered in ${target.startup_headquarters}, matching your location preferences.`
    );
  } else if (matchedRoles.length > 0) {
    reasons.push(
      `Actively hires for ${matchedRoles.slice(0, 2).join(', ')} based in ${target.startup_headquarters}.`
    );
  } else {
    reasons.push(
      `Based in ${target.startup_headquarters}${target.startup_stage_verified ? ` (${target.startup_stage})` : ''}, relevant to your ${user.years_experience > 0 ? `${user.years_experience}y` : 'early-career'} profile.`
    );
  }

  return {
    total_score: Math.max(0, Math.min(100, totalScore)),
    skill_score: skillScore,
    industry_score: industryScore,
    role_score: roleScore,
    experience_score: experienceScore,
    location_score: locationScore,
    stage_score: stageScore,
    matched_skills: matchedSkills,
    matched_roles: matchedRoles,
    reasons: reasons.slice(0, 3),
  };
}
