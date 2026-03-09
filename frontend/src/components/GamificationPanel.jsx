import { useEffect, useMemo, useState } from 'react';
import TigerMascot from './TigerMascot';
import { gamificationService } from '../services/gamificationService';
import { streakService } from '../services/streakService';
import FEATURE_FLAGS from '../config/featureFlags';

const XP_LEVELS = [
  { name: 'Tigre Debutant', min: 0, max: 500 },
  { name: 'Tigre Confirme', min: 500, max: 2000 },
  { name: 'Tigre Expert', min: 2000, max: 5000 },
  { name: 'Tigre Legendaire', min: 5000, max: null },
];

const toTigerLevel = (scoreLevelName = 'Saver') => String(scoreLevelName).toLowerCase();

const getXpLevel = (xpTotal) => XP_LEVELS.find((level) => xpTotal >= level.min && (level.max == null || xpTotal < level.max)) || XP_LEVELS[0];

const getXpProgress = (xpTotal) => {
  const current = getXpLevel(xpTotal);
  if (current.max == null) return { current, next: null, percent: 100, remaining: 0 };
  const next = XP_LEVELS.find((level) => level.min === current.max) || null;
  const percent = Math.max(0, Math.min(100, ((xpTotal - current.min) / (current.max - current.min)) * 100));
  return {
    current,
    next,
    percent,
    remaining: Math.max(0, current.max - xpTotal),
  };
};

const rarityToClass = (rarity) => `badge-rarity-${rarity || 'common'}`;

const BadgeToast = ({ badges, onClose }) => {
  if (!badges?.length) return null;
  const top = badges[0];
  return (
    <div className="health-advice" style={{ borderLeft: '4px solid #f59e0b' }}>
      <TigerMascot level="saver" emotion={top.rarity === 'legendary' ? 'boss' : 'celebrate'} size="sm" />
      <strong>Badge debloque : {top.badge_title}</strong>
      <button className="btn-add-goal" onClick={onClose}>Fermer</button>
    </div>
  );
};

const StreakWidget = ({ streak, lastMilestone }) => {
  if (!streak) return null;
  const showRisk = streak.daily?.is_at_risk || streak.weekly?.is_at_risk;
  const emotion = lastMilestone ? 'boss' : (showRisk ? 'motivation' : 'proud');
  return (
    <div className="health-advice">
      {streak.daily?.current > 0 ? (
        <p>🔥 Jour de suivi: {streak.daily.current} jours - Meilleur: {streak.daily.best} jours</p>
      ) : (
        <p>Commencez votre premiere serie !</p>
      )}
      <p>📅 Semaine parfaite: {streak.weekly?.current || 0} - Meilleur: {streak.weekly?.best || 0} semaines</p>
      {!streak.daily?.is_marked_today && (
        <p>{showRisk ? 'Ajoutez une depense maintenant pour garder votre serie.' : 'Ajoutez une depense pour maintenir votre serie.'}</p>
      )}
      <TigerMascot level="saver" emotion={emotion} size="sm" />
    </div>
  );
};

const NextLevelWidget = ({ score }) => {
  const xpTotal = Number(score?.xp_total || 0);
  const progress = getXpProgress(xpTotal);
  const current = progress.current;
  const next = progress.next;
  const missing = progress.remaining;
  return (
    <div className="health-advice">
      <p>Niveau actuel: {current.name} - XP {xpTotal}</p>
      <div className="detail-bar">
        <div className="detail-fill" style={{ width: `${progress.percent}%`, background: '#f59e0b' }} />
      </div>
      {next ? (
        <p>Prochain palier: {next.name} a {next.min} XP. Il te manque {missing} XP.</p>
      ) : (
        <p>Tu es deja au niveau maximum.</p>
      )}
      <TigerMascot level="saver" emotion="motivation" size="sm" />
    </div>
  );
};

const GapSummaryWidget = ({ score, gap }) => (
  <div className="health-advice">
    <p>Vous pourriez economiser ~{gap?.potential_savings_per_month || 0} EUR/mois ({gap?.potential_savings_per_year || 0} EUR/an).</p>
    <p>Score potentiel : {gap?.potential_score || score?.score_total || 0}/100.</p>
    <TigerMascot level={toTigerLevel(score?.level_name || 'Saver')} emotion="coach" size="sm" />
  </div>
);

const BadgesGrid = ({ badges }) => {
  const [selected, setSelected] = useState(null);
  return (
    <div className="health-advice">
      <h4>Badges</h4>
      <div className="badges-grid">
        {badges.map((badge) => (
          <button
            type="button"
            key={badge.slug}
            className={`badge-item ${badge.earned ? 'earned' : 'locked'} ${rarityToClass(badge.rarity)}`}
            onClick={() => setSelected(badge)}
          >
            <span className="badge-name">{badge.title}</span>
            <span className="badge-desc">{badge.earned ? `Obtenu ${badge.earned_period || ''}` : badge.description}</span>
          </button>
        ))}
      </div>
      {selected && (
        <div className="health-advice">
          <TigerMascot level="saver" emotion={selected.earned ? 'celebrate' : 'focused'} size="md" />
          <p><strong>{selected.title}</strong></p>
          <p>{selected.description}</p>
          <button className="btn-add-goal" onClick={() => setSelected(null)}>Fermer</button>
        </div>
      )}
    </div>
  );
};

const MissionsWeek = ({ data, onMissionAction }) => {
  if (!data) return null;
  const weeklyCurrent = data.streak?.weekly?.current || 0;
  const weeklyRisk = data.streak?.weekly?.is_at_risk;
  const milestone = [4, 8, 12, 26, 52].includes(weeklyCurrent);
  return (
    <div className="health-advice">
      <h4>Missions de la semaine ({data.week})</h4>
      <p>
        🔥 Semaine {weeklyCurrent} d'affilee
        <TigerMascot level="saver" emotion={milestone ? 'boss' : (weeklyRisk ? 'motivation' : 'proud')} size="sm" />
      </p>
      {weeklyRisk && (
        <p>Votre serie est en jeu - une petite mission pour repartir ?</p>
      )}
      {data.missions?.length ? data.missions.map((mission) => (
        <div key={mission.id} className="badge-item">
          <span className="badge-name">{mission.title}</span>
          <span className="badge-desc">{mission.description || mission.slug}</span>
          <button
            className="btn-add-goal"
            disabled={mission.status !== 'active'}
            onClick={() => onMissionAction(mission)}
          >
            {mission.status === 'completed' ? 'Accomplie' : "J'ai fait"}
          </button>
        </div>
      )) : (
        <p>Aucune mission generee pour cette semaine.</p>
      )}
    </div>
  );
};

const GamificationPanel = ({ score, gap, initialNewBadges = [], view = 'all' }) => {
  const [badgesData, setBadgesData] = useState({ badges: [], stats: { total: 0, earned: 0, completion_percent: 0 }, gamification: { xp_total: 0, level: 'Tigre Debutant', streaks: {} } });
  const [missionsData, setMissionsData] = useState(null);
  const [newBadges, setNewBadges] = useState(initialNewBadges);
  const [streakData, setStreakData] = useState(null);
  const [streakMilestone, setStreakMilestone] = useState(null);

  const load = async () => {
    try {
      const [badgesRes, missionsRes, streakRes] = await Promise.all([
        gamificationService.getBadges(),
        gamificationService.getCurrentMissions(),
        streakService.markDaily(),
      ]);

      let missionsPayload = missionsRes.data;
      if (missionsPayload.suggestion === 'generate') {
        await gamificationService.generateMissions();
        const refreshed = await gamificationService.getCurrentMissions();
        missionsPayload = refreshed.data;
      }

      setBadgesData(badgesRes.data);
      setMissionsData(missionsPayload);
      setStreakData(streakRes.data?.streak || null);
    } catch {
      // silencieux en MVP
    }
  };

  useEffect(() => {
    if (!FEATURE_FLAGS.SCORE_MODULE_ENABLED) return;
    load();
  }, []);

  useEffect(() => {
    setNewBadges(initialNewBadges || []);
  }, [initialNewBadges]);

  const onMissionAction = async (mission) => {
    const action = mission.slug === 'track-3-days' ? 'increment' : 'confirm';
    const response = await gamificationService.progressMission(mission.id, action);
    if (response.data?.new_badges?.length) {
      setNewBadges(response.data.new_badges);
    }
    if (response.data?.streak?.weekly?.current) {
      const current = response.data.streak.weekly.current;
      if ([4, 8, 12, 26, 52].includes(current)) setStreakMilestone(current);
      setStreakData(response.data.streak);
    }
    await load();
  };

  const autoCheckScoreMissionId = useMemo(() => {
    const mission = missionsData?.missions?.find((item) => item.slug === 'check-score' && item.status === 'active');
    return mission?.id || null;
  }, [missionsData]);

  useEffect(() => {
    const run = async () => {
      if (!autoCheckScoreMissionId) return;
      await gamificationService.progressMission(autoCheckScoreMissionId, 'confirm');
      await load();
    };
    run();
  }, [autoCheckScoreMissionId]);

  if (!FEATURE_FLAGS.SCORE_MODULE_ENABLED) return null;

  const showAll = view === 'all';
  const showStreak = showAll || view === 'streak';
  const showProgress = showAll || view === 'badges';
  const showMissions = showAll || view === 'missions';
  const showScoreWidgets = showAll;

  return (
    <div className="financial-health">
      <BadgeToast badges={newBadges} onClose={() => setNewBadges([])} />
      {showStreak && <StreakWidget streak={streakData} lastMilestone={streakMilestone} />}
      {showScoreWidgets && <NextLevelWidget score={badgesData.gamification} />}
      {showScoreWidgets && <GapSummaryWidget score={score} gap={gap} />}
      {showProgress && <BadgesGrid badges={badgesData.badges || []} />}
      {showMissions && <MissionsWeek data={missionsData} onMissionAction={onMissionAction} />}
    </div>
  );
};

export default GamificationPanel;
