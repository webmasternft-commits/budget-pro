import { useEffect, useMemo, useState } from 'react';
import TigerMascot from './TigerMascot';
import { gamificationService } from '../services/gamificationService';
import { streakService } from '../services/streakService';
import FEATURE_FLAGS from '../config/featureFlags';

const LEVELS = [
  { number: 1, name: 'Survivor', threshold: 0 },
  { number: 2, name: 'Spender', threshold: 26 },
  { number: 3, name: 'Saver', threshold: 41 },
  { number: 4, name: 'Strategist', threshold: 61 },
  { number: 5, name: 'Sage', threshold: 76 },
  { number: 6, name: 'Master', threshold: 91 },
];

const toTigerLevel = (scoreLevelName = 'Saver') => String(scoreLevelName).toLowerCase();

const levelFromScore = (score) => {
  if (score <= 25) return LEVELS[0];
  if (score <= 40) return LEVELS[1];
  if (score <= 60) return LEVELS[2];
  if (score <= 75) return LEVELS[3];
  if (score <= 90) return LEVELS[4];
  return LEVELS[5];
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
        <p>🔥 {streak.daily.current} jours - Meilleur : {streak.daily.best} jours</p>
      ) : (
        <p>Commencez votre premiere serie !</p>
      )}
      <p>📅 Semaine {streak.weekly?.current || 0} - Meilleur : {streak.weekly?.best || 0} semaines</p>
      {!streak.daily?.is_marked_today && (
        <p>{showRisk ? 'Ajoutez une depense maintenant pour garder votre serie.' : 'Ajoutez une depense pour maintenir votre serie.'}</p>
      )}
      <TigerMascot level="saver" emotion={emotion} size="sm" />
    </div>
  );
};

const NextLevelWidget = ({ score }) => {
  const current = levelFromScore(score?.score_total || 0);
  const next = LEVELS.find((item) => item.number === current.number + 1) || null;
  const missing = next ? Math.max(0, next.threshold - (score?.score_total || 0)) : 0;
  return (
    <div className="health-advice">
      <p>Niveau actuel : {current.name} ({current.number}) - Score {score?.score_total || 0}/100</p>
      {next ? (
        <p>Prochain niveau : {next.name} ({next.number}) a {next.threshold} points. Il vous manque {missing} points.</p>
      ) : (
        <p>Vous etes deja au niveau maximum.</p>
      )}
      <TigerMascot level={toTigerLevel(current.name)} emotion="motivation" size="sm" />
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
  const [badgesData, setBadgesData] = useState({ badges: [], stats: { total: 0, earned: 0, completion_percent: 0 } });
  const [missionsData, setMissionsData] = useState(null);
  const [newBadges, setNewBadges] = useState(initialNewBadges);
  const [streakData, setStreakData] = useState(null);
  const [streakMilestone, setStreakMilestone] = useState(null);

  const load = async () => {
    try {
      const [badgesRes, missionsRes, streakRes] = await Promise.all([
        gamificationService.getBadges(),
        gamificationService.getCurrentMissions(),
        streakService.getCurrent(),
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
      {showScoreWidgets && <NextLevelWidget score={score} />}
      {showScoreWidgets && <GapSummaryWidget score={score} gap={gap} />}
      {showProgress && <BadgesGrid badges={badgesData.badges || []} />}
      {showMissions && <MissionsWeek data={missionsData} onMissionAction={onMissionAction} />}
    </div>
  );
};

export default GamificationPanel;
